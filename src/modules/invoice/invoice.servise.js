import {InvoiceModel} from '../../DB/model/invoice.model.js'
import {PatientModel} from '../../DB/model/patient.model.js'
import {NotFoundException,BadRequestException} from '../../common/exceptions/index.js'
import {InvoiceStatus} from '../../common/enum/invoice.enum.js'
import {notify} from '../../common/utils/notifications.js'
import {NotificationType} from '../../common/enum/notification.enum.js'
import { AppointmentModel } from '../../DB/model/appointment.model.js'
export const myInvoices=async userId=>{const p=await PatientModel.findOne({userId});if(!p)throw NotFoundException('Patient profile not found');return InvoiceModel.find({patientId:p._id}).populate('appointmentId').sort({createdAt:-1})}
export const allInvoices=async()=>InvoiceModel.find().populate('patientId').populate('doctorId').populate('appointmentId').sort({createdAt:-1})
export const markPaid=async id=>{const i=await InvoiceModel.findById(id);if(!i)throw NotFoundException('Invoice not found');if(i.status!==InvoiceStatus.UNPAID)throw BadRequestException('Only unpaid invoices can be marked as paid');i.status=InvoiceStatus.PAID;i.paidAt=new Date();await i.save();const p=await PatientModel.findById(i.patientId);if(p)await notify(p.userId,NotificationType.INVOICE_PAID,'Invoice paid','Your invoice has been marked as paid.',i._id);return i}


export const createInvoice = async ({ appointmentId, amount }) => {
    if (!Number.isFinite(amount) || amount < 0) {
        throw BadRequestException('Invalid invoice amount')
    }

    const appointment = await AppointmentModel.findById(appointmentId)
    if (!appointment) {
        throw NotFoundException('Appointment not found')
    }

    const existingInvoice = await InvoiceModel.findOne({ appointmentId })
    if (existingInvoice) {
        throw BadRequestException('An invoice already exists for this appointment')
    }

    return InvoiceModel.create({
        appointmentId: appointment._id,
        patientId: appointment.patientId,
        doctorId: appointment.doctorId,
        amount,
        currency: 'EGP',
        status: InvoiceStatus.UNPAID
    })
}



export const updateInvoiceAmount = async (id, amount) => {
    if (!Number.isFinite(amount) || amount < 0) {
        throw BadRequestException('Invalid invoice amount')
    }

    const invoice = await InvoiceModel.findById(id)

    if (!invoice) {
        throw NotFoundException('Invoice not found')
    }

    if (invoice.status === InvoiceStatus.PAID) {
        throw BadRequestException('Paid invoices cannot be modified')
    }

    invoice.amount = amount
    await invoice.save()

    return invoice
}
