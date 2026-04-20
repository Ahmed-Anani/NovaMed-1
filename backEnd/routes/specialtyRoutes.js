const express = require('express');
const Specialty = require('../models/Specialty');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const specialties = await Specialty.find({});
        res.json({ success: true, specialties });
    } catch (error) {
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { name, description } = req.body;

        const exists = await Specialty.findOne({ name });
        if (exists) return res.status(400).json({ success: false, message: 'التخصص موجود بالفعل' });

        const newSpec = new Specialty({
            id: Date.now().toString(36) + Math.random().toString(36).substr(2),
            name,
            description
        });

        await newSpec.save();
        res.status(201).json({ success: true, specialty: newSpec });
    } catch (error) {
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        await Specialty.findOneAndDelete({ id: req.params.id });
        res.json({ success: true, message: 'تم الحذف بنجاح' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { name, icon, description } = req.body;
        const specialty = await Specialty.findOneAndUpdate(
            { id: req.params.id },
            { name, icon, description },
            { new: true }
        );
        if (!specialty) return res.status(404).json({ success: false, message: 'التخصص غير موجود' });
        res.json({ success: true, specialty });
    } catch (error) {
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

module.exports = router;
