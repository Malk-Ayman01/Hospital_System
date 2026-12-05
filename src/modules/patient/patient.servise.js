import { PatientModel } from '../../DB/model/patient.model.js'
import { NotFoundException } from '../../common/exceptions/index.js'
import { UserModel } from '../../DB/model/user.model.js'

const patientFields =
    'medicalFileNumber dateOfBirth gender address emergencyContact bloodType allergies chronicConditions';
const userFields = 'fullName email phone'

export const profile = async (userId) => {
    const patient = await PatientModel.findOne({ userId })
        .select(patientFields)
        .populate('userId', userFields)
    if (!patient) throw NotFoundException('Patient profile not found')
    return patient
}

export const updateProfile = async (userId, inputs) => {
    // Update nested emergency-contact fields independently so a partial update
    // (for example, changing only the phone) does not erase the saved name.
    const updates = { ...inputs }
    if (inputs.emergencyContact) {
        delete updates.emergencyContact
        for (const [key, value] of Object.entries(inputs.emergencyContact)) {
            updates[`emergencyContact.${key}`] = value
        }
    }
    const patient = await PatientModel.findOneAndUpdate(
        { userId },
        { $set: updates },
        { new: true, runValidators: true }
    ).select(patientFields).populate('userId', userFields)
    if (!patient) throw NotFoundException('Patient profile not found')
    return patient
}

// Reception booking lookup returns only the patient identifier and booking contact fields.
export const searchPatients = async (search, page = 1, limit = 20) => {
    const term = search.trim()
    if (!term) return { patients: [], page, limit, total: 0 }
    const safeTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const users = await UserModel.find({
        role: 'patient',
        isActive: true,
        $or: [
            { fullName: { $regex: safeTerm, $options: 'i' } },
            { phone: { $regex: safeTerm, $options: 'i' } }
        ]
    }).select('_id fullName phone').sort({ fullName: 1 }).lean()
    const userIds = users.map(user => user._id)
    const patientProfiles = await PatientModel.find({ userId: { $in: userIds } }).select('_id userId').lean()
    const patientByUser = new Map(patientProfiles.map(patient => [String(patient.userId), String(patient._id)]))
    const matchedPatients = users.filter(user => patientByUser.has(String(user._id))).map(user => ({
        id: patientByUser.get(String(user._id)),
        name: user.fullName,
        phone: user.phone
    }))
    return { patients: matchedPatients.slice((page - 1) * limit, page * limit), page, limit, total: matchedPatients.length }
}
