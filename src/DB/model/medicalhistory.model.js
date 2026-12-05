import mongoose from 'mongoose'
const medicalHistorySchema = new mongoose.Schema({
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
    diagnosis: { type: String, trim: true, maxlength: 500 },
    medicalHistory: { type: String, trim: true, maxlength: 2000 },
    symptoms: { type: String, trim: true, maxlength: 2000 },
    notes: { type: String, trim: true, maxlength: 5000, required: true },

    vitals: {
        bloodPressure: { type: String, trim: true },
        heartRate: { type: String, trim: true },
        temperature: { type: String, trim: true },
    },
    prescriptions: [{ type: String, trim: true, maxlength: 500 }]
}, { timestamps: true })

export const MedicalHistoryModel = mongoose.models.MedicalHistory || mongoose.model('MedicalHistory', medicalHistorySchema)

