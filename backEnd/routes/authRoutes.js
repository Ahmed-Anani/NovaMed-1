const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/patients', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const patients = await User.find({ role: 'patient' }).select('-password');
        res.json({ success: true, patients });
    } catch (error) {
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

router.get('/admins', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const admins = await User.find({ role: 'admin' }).select('-password');
        res.json({ success: true, admins });
    } catch (error) {
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

router.delete('/patients/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        await User.findOneAndDelete({ id: req.params.id, role: 'patient' });
        res.json({ success: true, message: 'تم حذف المريض' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

router.put('/patients/:id', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'admin' && req.user.id !== req.params.id) {
            return res.status(403).json({ success: false, message: 'غير مصرح' });
        }
        const updates = req.body;
        delete updates.role;
        delete updates.id;

        if (updates.password) {
            const bcrypt = require('bcryptjs');
            updates.password = await bcrypt.hash(updates.password, 10);
        }

        const patient = await User.findOneAndUpdate(
            { id: req.params.id, role: 'patient' },
            { $set: updates },
            { new: true }
        ).select('-password');

        if (!patient) return res.status(404).json({ success: false, message: 'المريض غير موجود' });

        res.json({ success: true, patient });
    } catch (error) {
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

router.post('/signup', async (req, res) => {
    try {
        const { name, email, password, phone, role } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'البريد الإلكتروني مسجل بالفعل' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({
            id: Date.now().toString(36) + Math.random().toString(36).substr(2),
            name,
            email,
            password: hashedPassword,
            phone,
            role: role || 'patient'
        });

        await newUser.save();
        
        const userObj = newUser.toObject();
        delete userObj.password;

        res.status(201).json({ success: true, message: 'تم إنشاء الحساب بنجاح', user: userObj });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ success: false, message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        const userObj = user.toObject();
        delete userObj.password;

        res.json({ success: true, message: 'تم تسجيل الدخول بنجاح', token, user: userObj });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

router.get('/me', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: 'غير مصرح' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findOne({ id: decoded.id }).select('-password');
        if (!user) {
            return res.status(401).json({ success: false, message: 'المستخدم غير موجود' });
        }

        res.json({ success: true, user });
    } catch (error) {
        res.status(401).json({ success: false, message: 'جلسة منتهية أو غير صالحة' });
    }
});

router.post('/forgot-password', async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ success: false, message: 'البريد الإلكتروني غير مسجل في النظام' });

        const resetToken = Math.random().toString(36).substr(2, 6).toUpperCase(); // رمز من 6 حروف/أرقام (OTP)
        user.resetPasswordToken = resetToken;
        user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
        await user.save();

        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
            const nodemailer = require('nodemailer');
            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS
                }
            });

            const mailOptions = {
                from: `"عيادة نوفا ميد" <${process.env.EMAIL_USER}>`,
                to: user.email,
                subject: 'كود استعادة كلمة المرور - Nova Med',
                html: `<div style="text-align: right; direction: rtl; font-family: Arial, sans-serif;">
                            <h2 style="color: #2b6cb0;">نوڤا ميد - استعادة كلمة المرور</h2>
                            <p style="font-size: 16px;">مرحباً <b>${user.name}</b>،</p>
                            <p style="font-size: 16px;">لقد طلبت إعادة تعيين كلمة المرور الخاصة بك. كود الاستعادة الخاص بك هو:</p>
                            <div style="background-color: #f1f5f9; padding: 15px; border-radius: 8px; text-align: center; margin: 20px 0;">
                                <h1 style="color: #1e293b; letter-spacing: 5px; margin: 0;">${resetToken}</h1>
                            </div>
                            <p style="font-size: 14px; color: #64748b;">هذا الكود صالح لمدة ساعة واحدة فقط.</p>
                            <p style="font-size: 14px; color: #64748b;">إذا لم تقم بطلب هذا الرمز، يمكنك تجاهل هذه الرسالة ولن يتم تغيير شيء بخصوص حسابك.</p>
                       </div>`
            };

            await transporter.sendMail(mailOptions);
            res.json({ success: true, message: 'تم إرسال كود الاستعادة إلى بريدك الإلكتروني بنجاح.' });
        } else {
            console.log('Mock Email Sent, Token:', resetToken);
            res.status(500).json({ success: false, message: 'يرجى إعداد متغيرات الايميل (EMAIL_USER و EMAIL_PASS) في ملف .env' });
        }

    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ success: false, message: 'حدث خطأ أثناء محاولة إرسال البريد الإلكتروني.' });
    }
});

router.post('/reset-password', async (req, res) => {
    try {
        const { email, token, newPassword } = req.body;
        const user = await User.findOne({ 
            email, 
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) return res.status(400).json({ success: false, message: 'الرمز غير صحيح أو منتهي الصلاحية' });

        const bcrypt = require('bcryptjs');
        user.password = await bcrypt.hash(newPassword, 10);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        res.json({ success: true, message: 'تم إعادة تعيين كلمة المرور بنجاح' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

router.post('/google-login', async (req, res) => {
    try {
        const { token } = req.body;
        
        // التحقق من التوكن عبر جوجل بدون مكتبة إضافية (Node.js 18+ يدعم fetch)
        const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args)).catch(() => globalThis.fetch(...args));
        // Using global fetch (available in newer node versions)
        const verifyResponse = await globalThis.fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${token}`);
        const payload = await verifyResponse.json();

        if (!verifyResponse.ok || !payload.email) {
            return res.status(401).json({ success: false, message: 'فشل التحقق من حساب جوجل' });
        }

        const email = payload.email;
        const name = payload.name;
        
        let user = await User.findOne({ email });
        
        if (!user) {
            const bcrypt = require('bcryptjs');
            const randomPassword = Math.random().toString(36).slice(-10);
            const hashedPassword = await bcrypt.hash(randomPassword, 10);
            
            user = new User({
                id: Date.now().toString(36) + Math.random().toString(36).substr(2),
                name: name,
                email: email,
                password: hashedPassword,
                role: 'patient',
                image: payload.picture
            });
            await user.save();
        }

        const jwtToken = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        const userObj = user.toObject();
        delete userObj.password;

        res.json({ success: true, message: 'تم تسجيل الدخول بنجاح', token: jwtToken, user: userObj });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
    }
});

module.exports = router;
