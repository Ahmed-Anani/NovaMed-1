document.addEventListener('DOMContentLoaded', async () => {
    // 1. التحقق إذا كان المستخدم مسجل الدخول بالفعل
    const user = await clinicDB.getCurrentUser();
    if (user) {
        if (user.role === 'admin') window.location.href = 'admin/dashboard.html';
        else if (user.role === 'doctor') window.location.href = 'doctor/dashboard.html';
        else window.location.href = 'patient/dashboard.html';
        return;
    }
});

document.getElementById('loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const rememberCheckbox = document.getElementById('rememberMe');
    const submitBtn = this.querySelector('button[type="submit"]');

    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const rememberMe = rememberCheckbox ? rememberCheckbox.checked : true;

    if (!email || !password) {
        alert('❌ يرجى إدخال البريد الإلكتروني وكلمة المرور');
        return;
    }

    // إضافة حالة التحميل لزر الدخول لتجنب الضغط المزدوج
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري تسجيل الدخول...';

    // الاتصال بالباك اند الحقيقي لتسجيل الدخول
    const result = await clinicDB.login(email, password, rememberMe);

    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;

    if (result.success) {
        const role = result.user.role;
        if (role === 'admin') {
            window.location.href = 'admin/dashboard.html';
        } else if (role === 'doctor') {
            window.location.href = 'doctor/dashboard.html';
        } else {
            window.location.href = 'patient/dashboard.html';
        }
    } else {
        alert('❌ ' + result.message);
    }
});

async function handleCredentialResponse(response) {
    if (!response.credential) return;
    
    const rememberCheckbox = document.getElementById('rememberMe');
    const rememberMe = rememberCheckbox ? rememberCheckbox.checked : true;
    
    const authCard = document.querySelector('.auth-card');
    const originalContent = authCard.style.opacity;
    authCard.style.opacity = '0.7';
    authCard.style.pointerEvents = 'none';

    try {
        const result = await clinicDB.googleLogin(response.credential, rememberMe);
        
        if (result.success) {
            const role = result.user.role;
            if (role === 'admin') {
                window.location.href = 'admin/dashboard.html';
            } else if (role === 'doctor') {
                window.location.href = 'doctor/dashboard.html';
            } else {
                window.location.href = 'patient/dashboard.html';
            }
        } else {
            alert('❌ ' + result.message);
        }
    } catch (error) {
        alert('❌ حدث خطأ غير متوقع أثناء تسجيل الدخول بواسطة جوجل.');
    } finally {
        authCard.style.opacity = originalContent;
        authCard.style.pointerEvents = 'auto';
    }
}

window.openForgotModal = function(e) {
    if(e) e.preventDefault();
    document.getElementById('forgotPasswordModal').style.display = 'flex';
    document.getElementById('forgotStep1').style.display = 'block';
    document.getElementById('forgotStep2').style.display = 'none';
    document.getElementById('forgotModalDesc').textContent = 'أدخل بريدك الإلكتروني وسنقوم بإنشاء كود استرجاع لك.';
    const mainEmail = document.getElementById('email').value;
    if (mainEmail) document.getElementById('forgotEmail').value = mainEmail;
}

window.closeForgotModal = function() {
    document.getElementById('forgotPasswordModal').style.display = 'none';
}

window.submitForgotEmail = async function() {
    const email = document.getElementById('forgotEmail').value.trim();
    if(!email) return alert('يرجى إدخال البريد الإلكتروني');
    
    const btn = document.querySelector('#forgotStep1 button');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الإرسال...';
    btn.disabled = true;

    try {
        const result = await clinicDB.forgotPassword(email);
        if(result.success) {
            alert(result.message);
            document.getElementById('forgotStep1').style.display = 'none';
            document.getElementById('forgotStep2').style.display = 'block';
            document.getElementById('forgotModalDesc').textContent = 'تم إرسال الكود بنجاح. يرجى مراجعة بريدك الإلكتروني وإدخال الكود مع كلمة المرور الجديدة.';
            document.getElementById('resetToken').value = ''; 
        } else {
            alert('❌ ' + result.message);
        }
    } catch (error) {
        alert('❌ حدث خطأ غير متوقع');
    } finally {
        btn.innerHTML = originalText;
        btn.disabled = false;
    }
}

window.submitResetPassword = async function() {
    const email = document.getElementById('forgotEmail').value.trim();
    const token = document.getElementById('resetToken').value.trim();
    const newPassword = document.getElementById('newPassword').value;
    
    if(!token || !newPassword) return alert('يرجى تعبئة كافة الحقول');
    
    const btn = document.querySelector('#forgotStep2 button');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري التغيير...';
    btn.disabled = true;

    try {
        const result = await clinicDB.resetPassword(email, token, newPassword);
        if(result.success) {
            alert('✅ ' + result.message);
            window.closeForgotModal();
            document.getElementById('password').value = newPassword;
            document.getElementById('email').value = email;
        } else {
            alert('❌ ' + result.message);
        }
    } catch (error) {
        alert('❌ حدث خطأ غير متوقع');
    } finally {
        btn.innerHTML = originalText;
        btn.disabled = false;
    }
}
