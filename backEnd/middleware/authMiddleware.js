const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: 'غير مصرح' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        req.user = decoded; // { id, role }
        next();
    } catch (error) {
        return res.status(401).json({ success: false, message: 'جلسة منتهية أو غير صالحة' });
    }
};

const adminMiddleware = async (req, res, next) => {
    // Must be preceded by authMiddleware
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        return res.status(403).json({ success: false, message: 'غير مصرح - خاص بالمسؤولين فقط' });
    }
}

module.exports = { authMiddleware, adminMiddleware };
