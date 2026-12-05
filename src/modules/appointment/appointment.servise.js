import mongoose from 'mongoose'
import { AppointmentModel } from '../../DB/model/appointment.model.js'
import { PatientModel } from '../../DB/model/patient.model.js'
import { DoctorModel } from '../../DB/model/doctor.model.js'
import { InvoiceModel } from '../../DB/model/invoice.model.js'
import { AppointmentStatus } from '../../common/enum/appointment.enum.js'
import { NotificationType } from '../../common/enum/notification.enum.js'
import { InvoiceStatus } from '../../common/enum/invoice.enum.js'
import { QueueCounterModel } from '../../DB/model/queueCounter.model.js'
import { RoleEnum } from '../../common/enum/user.enum.js'
import { canTransitionAppointment } from './appointment.transitions.js'
import { BadRequestException, ConflictException, NotFoundException, ForbiddenException } from '../../common/exceptions/index.js'
import { notify } from '../../common/utils/notifications.js'

const populate = (q) =>
    q.populate({
        path: 'patientId',
        select:
            'medicalFileNumber userId dateOfBirth gender allergies chronicConditions',
        populate: {
            path: 'userId',
            select: 'fullName phone',
        },
    }).populate({
        path: 'doctorId',
        populate: {
            path: 'userId',
            select: 'fullName',
        },
    });

export const bookAppointment = async (userId, { doctorId, startAt, reason, patientId }, role = RoleEnum.PATIENT) => {
    // Patient self-booking remains bound to the authenticated user's profile.
    if (role === RoleEnum.RECEPTIONIST && !mongoose.isValidObjectId(patientId)) throw BadRequestException('A valid patient ID is required for reception booking')
    const patient = role === RoleEnum.RECEPTIONIST
        ? await PatientModel.findById(patientId)
        : await PatientModel.findOne({ userId })
    if (!patient) throw NotFoundException(role === RoleEnum.RECEPTIONIST ? 'Patient not found' : 'Patient profile not found')
    if (!mongoose.isValidObjectId(doctorId)) throw BadRequestException('Invalid doctor ID')
    const doctor = await DoctorModel.findById(doctorId).populate('userId', 'fullName isActive'); if (!doctor || !doctor.userId?.isActive) throw NotFoundException('Doctor not found')
    const start = new Date(startAt); if (Number.isNaN(start.getTime()) || start <= new Date()) throw BadRequestException('Appointment must be in the future')
    const schedule = await (await import('../../DB/model/schedule.model.js')).ScheduleModel.findOne({ doctorId })
    if (!schedule) throw BadRequestException('Doctor has not configured a schedule')
    const available = await (await import('../doctor/schedule.servise.js')).getAvailableSlots(doctorId, start.toISOString().slice(0, 10))
    const slot = available.find(x => x.startAt.getTime() === start.getTime()); if (!slot) throw ConflictException('Selected time slot is not available')
    let appointment
    const dateScope = slot.startAt.toISOString().slice(0, 10)
    const counterScope = `${doctor._id}:${dateScope}`
    let counter
    try {
        counter = await QueueCounterModel.findOneAndUpdate(
            { _id: counterScope },
            { $inc: { value: 1 }, $setOnInsert: { _id: counterScope, scope: counterScope } },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        )
    } catch (error) {
        // Concurrent first bookings can race to create the scope document;
        // after the unique-key winner inserts it, increment that same counter.
        if (error.code !== 11000) throw error
        counter = await QueueCounterModel.findOneAndUpdate({ _id: counterScope }, { $inc: { value: 1 } }, { new: true })
    }
    const queueNumber = `Q-${dateScope.replaceAll('-', '')}-${String(counter.value).padStart(3, '0')}`
    try { appointment = await AppointmentModel.create({ patientId: patient._id, doctorId, startAt: slot.startAt, endAt: slot.endAt, reason, queueScope: counterScope, queueNumber }) } catch (e) { if (e.code === 11000) throw ConflictException('Selected time slot has already been booked'); throw e }

    const invoice = await InvoiceModel.create({
        appointmentId: appointment._id,
        patientId: patient._id,
        doctorId: doctor._id,
        amount: doctor.consultationFee ?? 0,
        currency: 'EGP',
        status: InvoiceStatus.UNPAID
    })

    await notify(
        patient.userId,
        NotificationType.INVOICE_CREATED,
        'Invoice created',
        'An invoice was created for your booked appointment.',
        invoice._id
    )

    await notify(patient.userId, NotificationType.APPOINTMENT_BOOKED, 'Appointment booked', 'Your appointment has been booked.', appointment._id)
    await notify(doctor.userId._id, NotificationType.APPOINTMENT_BOOKED, 'New appointment', 'A patient booked an appointment.', appointment._id)
    return populate(AppointmentModel.findById(appointment._id))
}
export const listMyAppointments = async userId => { const p = await PatientModel.findOne({ userId }); if (!p) throw NotFoundException('Patient profile not found'); return populate(AppointmentModel.find({ patientId: p._id }).sort({ startAt: -1 })) }
export const listDoctorAppointments = async userId => { const d = await DoctorModel.findOne({ userId }); if (!d) throw NotFoundException('Doctor profile not found'); return populate(AppointmentModel.find({ doctorId: d._id }).sort({ startAt: 1 })) }
export const listAllAppointments = async (date) => {
    const dateStart = date ? new Date(`${date}T00:00:00.000Z`) : undefined
    const dateEnd = date ? new Date(dateStart.getTime() + 86400000) : undefined
    const filter = date ? { startAt: { $gte: dateStart, $lt: dateEnd } } : {}
    return populate(AppointmentModel.find(filter).sort({ startAt: -1 }))
}
export const cancelAppointment = async (userId, id) => { const p = await PatientModel.findOne({ userId }); if (!p) throw NotFoundException('Patient profile not found'); const a = await AppointmentModel.findOne({ _id: id, patientId: p._id }); if (!a) throw NotFoundException('Appointment not found'); if (![AppointmentStatus.BOOKED, AppointmentStatus.CONFIRMED].includes(a.status)) throw BadRequestException('Only active appointments can be cancelled'); if (a.startAt <= new Date()) throw BadRequestException('Past appointments cannot be cancelled'); a.status = AppointmentStatus.CANCELLED; await a.save(); const d = await DoctorModel.findById(a.doctorId); if (d) await notify(d.userId, NotificationType.APPOINTMENT_CANCELLED, 'Appointment cancelled', 'A patient cancelled an appointment.', a._id); await notify(userId, NotificationType.APPOINTMENT_CANCELLED, 'Appointment cancelled', 'Your appointment was cancelled.', a._id); return a }
export const updateAppointmentStatus = async (userId, role, id, status) => {
    let a = await AppointmentModel.findById(id)
    if (!a) throw NotFoundException('Appointment not found')

    if (role === RoleEnum.DOCTOR) {
        const d = await DoctorModel.findOne({ userId })
        if (!d || !d._id.equals(a.doctorId)) {
            throw ForbiddenException('This appointment does not belong to you')
        }
    }

    if (!['confirmed', 'called', 'in_progress', 'completed', 'no_show', 'cancelled'].includes(status)) {
        throw new BadRequestException('Invalid appointment status');
    }

    if ([AppointmentStatus.CANCELLED, AppointmentStatus.COMPLETED, AppointmentStatus.NO_SHOW].includes(a.status)) {
        throw BadRequestException('This appointment is already in a final status')
    }

    if (!canTransitionAppointment(role, a.status, status)) throw ForbiddenException(`Role cannot change appointment from ${a.status} to ${status}`)

    if (status === 'confirmed' && a.status !== AppointmentStatus.BOOKED) {
        throw BadRequestException('Only booked appointments can be confirmed')
    }

    if (
        status === AppointmentStatus.IN_PROGRESS &&
        ![
            AppointmentStatus.BOOKED,
            AppointmentStatus.CONFIRMED,
            AppointmentStatus.CALLED
        ].includes(a.status)
    ) {
        throw BadRequestException(
            'Only booked, confirmed, or called appointments can be started'
        )
    }

    if (status === 'completed' && a.status !== AppointmentStatus.IN_PROGRESS) {
        throw BadRequestException('Only in-progress appointments can be completed')
    }

    // OLD IMPLEMENTATION - PRESERVED: in-memory save could overwrite a concurrent status change.
    // a.status = status
    // await a.save()
    // NEW IMPLEMENTATION - compare-and-set prevents stale updates and duplicate status notifications.
    a = await AppointmentModel.findOneAndUpdate(
        { _id: a._id, status: a.status },
        { $set: { status } },
        { new: true, runValidators: true }
    )
    if (!a) throw ConflictException('Appointment status changed; refresh and try again')

    // if (status === AppointmentStatus.COMPLETED) {
    //     const d = await DoctorModel.findById(a.doctorId)
    //     const fee = d?.consultationFee ?? 0

    //     const invoice = await InvoiceModel.findOneAndUpdate(
    //         { appointmentId: a._id },
    //         {
    //             $setOnInsert: {
    //                 appointmentId: a._id,
    //                 patientId: a.patientId,
    //                 doctorId: a.doctorId,
    //                 amount: fee,
    //                 status: InvoiceStatus.UNPAID,
    //                 currency: 'EGP'
    //             }
    //         },
    //         { upsert: true, new: true }
    //     )

    //     const p = await PatientModel.findById(a.patientId)
    //     if (p) {
    //         await notify(
    //             p.userId,
    //             NotificationType.INVOICE_CREATED,
    //             'Invoice created',
    //             'An invoice was created for your completed appointment.',
    //             invoice._id
    //         )
    //     }
    // }

    const p = await PatientModel.findById(a.patientId)
    if (p) {
        if ([AppointmentStatus.CALLED, AppointmentStatus.IN_PROGRESS].includes(status)) {
            const { NotificationModel } = await import('../../DB/model/notification.model.js')
            const messages = {
                [AppointmentStatus.CALLED]: ['Patient called', 'الدكتور طلبك، تفضل بالدخول.'],
                [AppointmentStatus.IN_PROGRESS]: ['Consultation started', 'بدأ الكشف الخاص بك.']
            }
            const [title, message] = messages[status]
            await NotificationModel.updateOne(
                { userId: p.userId, relatedId: a._id, appointmentStatus: status },
                { $setOnInsert: { type: NotificationType.APPOINTMENT_UPDATED, title, message, isRead: false } },
                { upsert: true }
            )
        } else await notify(
            p.userId,
            NotificationType.APPOINTMENT_UPDATED,
            'Appointment updated',
            `Your appointment status is now ${status}.`,
            a._id
        )
    }

    return a
}

