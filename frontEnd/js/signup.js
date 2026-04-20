document.getElementById('signupForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const fullName = document.getElementById('fullName').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // التحقق من صحة البيانات
    if (!fullName || !email || !phone || !password) {
        alert('❌ يرجى ملء جميع الحقول');
        return;
    }

    if (password !== confirmPassword) {
        alert('❌ كلمة المرور غير متطابقة');
        return;
    }

    if (password.length < 6) {
        alert('❌ كلمة المرور يجب أن تكون 6 أحرف على الأقل');
        return;
    }

    // إنشاء الحساب عبر db.js المتصل بالسيرفر
    const result = await clinicDB.createUser({
        name: fullName,
        email: email,
        phone: phone,
        password: password
    });

    if (result.success) {
        alert('✅ تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول.');
        window.location.href = 'login.html';
    } else {
        alert('❌ ' + result.message);
    }
});
