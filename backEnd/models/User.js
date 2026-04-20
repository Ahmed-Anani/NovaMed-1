const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient' },
    phone: { type: String },
    
    // Doctor specific fields
    image: { type: String },
    specialty: { type: String },
    degree: { type: String },
    experience: { type: String },
    bio: { type: String },
    price: { type: Number },
    availableDays: [{ type: String }],
    workStartTime: { type: String },
    workEndTime: { type: String },
    rating: { type: Number, default: 4.5 },
    ratingCount: { type: Number, default: 12 },
    reviews: [{
        patientName: String,
        rating: Number,
        comment: String,
        date: { type: Date, default: Date.now }
    }],
    
    // Admin specific
    isSuperAdmin: { type: Boolean, default: false },

    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },

    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
