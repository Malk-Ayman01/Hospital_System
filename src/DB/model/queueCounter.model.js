import mongoose from 'mongoose'

// One counter per doctor and UTC appointment date. The unique scope key makes
// concurrent bookings share an atomic sequence.
const queueCounterSchema = new mongoose.Schema({
    _id: { type: String, required: true },
    scope: { type: String, required: true },
    value: { type: Number, required: true, default: 0 }
}, { timestamps: true })

export const QueueCounterModel = mongoose.models.QueueCounter || mongoose.model('QueueCounter', queueCounterSchema)
