const express = require('express');
const Appointment = require('../models/Appointment');
const Notification = require('../models/Notification');
const { authMiddleware } = require('../middleware/authMiddleware');
const { sendWhatsAppMessage } = require('../utils/whatsapp');

const router = express.Router();

// Helper function to create notification and optionally send WhatsApp
async function createNotification(userId, title, message, type = 'info', phone = null) {
    try {
        const notif = new Notification({
            id: Date.now().toString(36) + Math.random().toString(36).substr(2),
            userId,
            title,
            message,
            type
        });
        await notif.save();

        // Send WhatsApp if phone is provided
        if (phone) {
            await sendWhatsAppMessage(phone, `${title}: ${message}`);
        }
    } catch (err) {
        console.error('Failed to create notification:', err);
    }
}

router.get('/', authMiddleware, async (req, res) => {
    try {
        const { patientId, doctorId } = req.query;
        let filter = {};
        if (patientId) filter.patientId = patientId;
        if (doctorId) filter.doctorId = doctorId;

        const appointments = await Appointment.find(filter).sort({ dateCreated: -1 });
        res.json({ success: true, appointments });
    } catch (error) {
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

router.post('/', authMiddleware, async (req, res) => {
    try {
        const data = req.body;
        const newAppt = new Appointment({
            id: Date.now().toString(36) + Math.random().toString(36).substr(2),
            ...data
        });

        await newAppt.save();
        
        // Trigger notification for the doctor
        await createNotification(data.doctorId, 'موعد جديد', `لديك طلب حجز جديد من ${data.patientName} (${data.date})`, 'info');

        // Trigger notification for the patient (also via WhatsApp)
        const patientWelcomeMsg = `شكراً لثقتك في نوفاميد. تم استلام طلب حجز موعد مع د. ${data.doctorName} بتاريخ ${data.date} الساعة ${data.time}. سنقوم بتأكيد الموعد قريباً.`;
        await createNotification(data.patientId, 'تم استلام طلب الحجز', patientWelcomeMsg, 'info', data.patientPhone);

        res.status(201).json({ success: true, appointment: newAppt });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const appointment = await Appointment.findOne({ id });
        
        if (!appointment) return res.status(404).json({ success: false, message: 'الموعد غير موجود' });
        
        if (req.user.role !== 'admin' && req.user.id !== appointment.doctorId && req.user.id !== appointment.patientId) {
            return res.status(403).json({ success: false, message: 'غير مصرح' });
        }

        res.json({ success: true, appointment });
    } catch (error) {
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const appointment = await Appointment.findOne({ id });
        
        if (!appointment) return res.status(404).json({ success: false, message: 'الموعد غير موجود' });
        
        if (req.user.role !== 'admin' && req.user.id !== appointment.patientId) {
            return res.status(403).json({ success: false, message: 'غير مصرح بالمسح' });
        }

        await Appointment.findOneAndDelete({ id });
        res.json({ success: true, message: 'تم حذف الموعد' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

router.patch('/:id/status', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const appointment = await Appointment.findOne({ id });
        if (!appointment) return res.status(404).json({ success: false, message: 'الموعد غير موجود' });

        if (req.user.role !== 'admin' && req.user.id !== appointment.doctorId && req.user.id !== appointment.patientId) {
            return res.status(403).json({ success: false, message: 'غير مصرح لك بتعديل هذا الموعد' });
        }

        const oldStatus = appointment.status;
        appointment.status = status;
        await appointment.save();

        // Create Notification for the patient
        if (status === 'confirmed') {
            await createNotification(appointment.patientId, 'تم تأكيد الموعد', `تم تأكيد موعدك مع د. ${appointment.doctorName} بتاريخ ${appointment.date} الساعة ${appointment.time}`, 'success', appointment.patientPhone);
        } else if (status === 'cancelled') {
            await createNotification(appointment.patientId, 'تم إلغاء الموعد', `نعتذر، تم إلغاء موعدك مع د. ${appointment.doctorName} بتاريخ ${appointment.date}`, 'danger', appointment.patientPhone);
        }

        res.json({ success: true, appointment });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

router.patch('/:id/complete', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const appointment = await Appointment.findOneAndUpdate(
            { id },
            { status: 'completed' },
            { new: true }
        );
        if (!appointment) return res.status(404).json({ success: false, message: 'الموعد غير موجود' });
        
        await createNotification(appointment.patientId, 'اكتمل الكشف', `نتمنى لك الشفاء العاجل. تم تدوين الكشف مع د. ${appointment.doctorName} كمكتمل.`, 'info', appointment.patientPhone);

        res.json({ success: true, appointment });
    } catch (error) {
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

module.exports = router;
