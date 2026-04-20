const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    patientId: { type: String, required: true },
    patientName: { type: String, required: true },
    doctorId: { type: String, required: true },
    doctorName: { type: String, required: true },
    specialty: { type: String },
    date: { type: String, required: true },
    time: { type: String, required: true },
    status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' },
    source: { type: String, default: 'web' },
    patientPhone: { type: String },
    notes: { type: String },
    dateCreated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Appointment', appointmentSchema);
