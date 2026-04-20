const express = require('express');
const User = require('../models/User');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const doctors = await User.find({ role: 'doctor' }).select('-password');
        res.json({ success: true, doctors });
    } catch (error) {
        res.status(500).json({ success: false, message: 'حدث خطأ أثناء جلب الأطباء' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const doctor = await User.findOne({ id: req.params.id, role: 'doctor' }).select('-password');
        if (!doctor) return res.status(404).json({ success: false, message: 'الطبيب غير موجود' });
        res.json({ success: true, doctor });
    } catch (error) {
        res.status(500).json({ success: false, message: 'حدث خطأ أثناء جلب بينات الطبيب' });
    }
});

router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { name, email, password, phone, specialty, degree, experience, bio, price, availableDays, workStartTime, workEndTime, image } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'البريد الإلكتروني مسجل بالفعل' });
        }

        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash(password || '123456', 10);

        const newDoctor = new User({
            id: Date.now().toString(36) + Math.random().toString(36).substr(2),
            name,
            email,
            password: hashedPassword,
            phone,
            role: 'doctor',
            specialty, degree, experience, bio, price, availableDays, workStartTime, workEndTime, image
        });

        await newDoctor.save();
        const docObj = newDoctor.toObject();
        delete docObj.password;

        res.status(201).json({ success: true, doctor: docObj });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        await User.findOneAndDelete({ id: req.params.id, role: 'doctor' });
        res.json({ success: true, message: 'تم حذف الطبيب' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

router.put('/:id', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'admin' && req.user.id !== req.params.id) {
            return res.status(403).json({ success: false, message: 'غير مصرح بتعديل بيانات هذا الطبيب' });
        }
        
        const updates = req.body;
        delete updates.role;
        delete updates.id;

        if (updates.password) {
            const bcrypt = require('bcryptjs');
            updates.password = await bcrypt.hash(updates.password, 10);
        }

        const doctor = await User.findOneAndUpdate(
            { id: req.params.id, role: 'doctor' },
            { $set: updates },
            { new: true }
        ).select('-password');

        if (!doctor) return res.status(404).json({ success: false, message: 'الطبيب غير موجود' });

        res.json({ success: true, doctor });
    } catch (error) {
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

router.post('/:id/rate', authMiddleware, async (req, res) => {
    try {
        const doctor = await User.findOne({ id: req.params.id, role: 'doctor' });
        if (!doctor) return res.status(404).json({ success: false, message: 'الطبيب غير موجود' });
        
        const newRating = Number(req.body.rating);
        const comment = req.body.comment || '';
        
        if (isNaN(newRating) || newRating < 1 || newRating > 5) {
            return res.status(400).json({ success: false, message: 'تقييم غير صالح' });
        }

        const count = doctor.ratingCount || 0;
        const currentRating = doctor.rating || 0;
        doctor.rating = ((currentRating * count) + newRating) / (count + 1);
        doctor.ratingCount = count + 1;
        
        if (comment.trim() !== '') {
            if (!doctor.reviews) doctor.reviews = [];
            doctor.reviews.push({
                patientName: req.user.name,
                rating: newRating,
                comment: comment.trim()
            });
        }
        
        await doctor.save();
        res.json({ success: true, rating: doctor.rating, count: doctor.ratingCount });
    } catch (error) {
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

module.exports = router;
