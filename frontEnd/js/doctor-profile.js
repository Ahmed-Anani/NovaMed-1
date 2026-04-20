let currentDoctor = null;
let currentUser = null;

async function loadDoctorData() {
    // Allow public view without forcing redirect
    currentUser = await clinicDB.getCurrentUser();
    if (currentUser && currentUser.name) {
        // You might want to pre-fill user data if possible, but the layout requires name/phone/address anyway.
        // We can pre-fill name and phone.
        setTimeout(() => {
            const nameInput = document.getElementById('patientName');
            const phoneInput = document.getElementById('patientPhone');
            if (nameInput) nameInput.value = currentUser.name;
            if (phoneInput) phoneInput.value = currentUser.phone || '';
        }, 100);
    }

    const urlParams = new URLSearchParams(window.location.search);
    const doctorId = urlParams.get('id');

    if (doctorId) {
        currentDoctor = await clinicDB.getUserById(doctorId);
    }

    const container = document.getElementById('profileContainer');

    if (!currentDoctor || currentDoctor.role !== 'doctor') {
        container.innerHTML = `
            <div style="text-align:center; padding: 4rem;">
                <i class="fa-solid fa-user-xmark" style="font-size: 6rem; color: #cbd5e1; margin-bottom: 2rem;"></i>
                <h2 style="color: var(--primary-color);">${t('doctor_not_found')}</h2>
                <br>
                <a href="find-doctors.html" class="btn btn-primary">${t('back_to_list')}</a>
            </div>
        `;
        return;
    }

    const reviewersCount = currentDoctor.ratingCount || 12;

    // Since seed data might not have availableDays, bio, etc., add fallbacks
    const bio = currentDoctor.bio || t('no_description');
    const experience = currentDoctor.experience || 10;
    const availableDays = currentDoctor.availableDays || [t('sun'), t('tue'), t('thu')];
    const price = currentDoctor.price || 200;
    const rating = currentDoctor.rating ? currentDoctor.rating.toFixed(1) : '4.5';

    // Attach availableDays to currentDoctor so the time slot generator works
    currentDoctor.availableDays = availableDays;

    container.innerHTML = `
        <div class="profile-header">
            <div class="profile-avatar" style="overflow: hidden;">
                ${currentDoctor.image ? `<img src="${currentDoctor.image}" style="width:100%; height:100%; object-fit:cover;">` : `<i class="fa-solid fa-user-doctor"></i>`}
            </div>
            <div class="profile-title">
                <h1>${t('doctor_prefix')} ${currentDoctor.name}</h1>
                <p><i class="fa-solid fa-stethoscope" style="color: var(--secondary-color);"></i> ${t(currentDoctor.specialty)}</p>
                <div class="rating-badge">
                    <i class="fa-solid fa-star"></i> ${rating} 
                    <span style="font-size: 0.9rem; font-weight: normal; margin-right: 5px;">(${reviewersCount} ${t('rating')})</span>
                </div>
            </div>
        </div>

        <div class="profile-grid">
            <div class="main-info">
                <div class="stats-row">
                    <div class="stat-item">
                        <i class="fa-solid fa-award"></i>
                        <div class="value">+${experience} ${t('experience_years')}</div>
                        <div class="label">${t('practical_experience')}</div>
                    </div>
                    <div class="stat-item">
                        <i class="fa-solid fa-users"></i>
                        <div class="value">+${Math.floor(Math.random() * 5000) + 1000}</div>
                        <div class="label">${t('treated_patients')}</div>
                    </div>
                </div>

                <div class="info-card">
                    <h3><i class="fa-solid fa-circle-info"></i> ${t('about_doctor')}</h3>
                    <p style="line-height: 1.8; color: var(--light-text); font-size: 1.1rem;">
                        ${bio}
                    </p>
                </div>

                <div class="info-card">
                    <h3><i class="fa-solid fa-calendar-days"></i> ${t('working_days')}</h3>
                    <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                        ${availableDays.map(day => `
                            <span style="background: var(--light-bg); padding: 8px 20px; border-radius: 50px; font-weight:bold; color: var(--primary-color); border: 1px solid #e2e8f0;">${day}</span>
                        `).join('')}
                    </div>
                </div>
            </div>

            <div class="booking-sidebar">
                <div class="info-card booking-widget">
                    <div class="price-tag">
                        ${price} <span style="font-size: 1.2rem; color: var(--light-text);">${t('currency')}</span>
                        <div style="font-size: 1rem; color: var(--light-text); font-weight: normal; margin-top: 5px;">${t('base_price_label')}</div>
                    </div>
                    
                    <h3><i class="fa-solid fa-calendar-check"></i> ${t("book_now")}</h3>
                    
                    <form id="profileBookingForm" onsubmit="submitProfileBooking(event)">
                        <div style="display: grid; grid-template-columns: 1fr; gap: 1rem; margin-bottom: 1.5rem;">
                            <div class="form-group">
                                <label><i class="fa-solid fa-user" style="color: var(--secondary-color); margin-left: 5px;"></i>${t('full_name_label')} <span class="required" style="color:red">*</span></label>
                                <input type="text" class="form-control" id="patientName" placeholder="${t('full_name_placeholder')}" required style="border-radius: 8px; border: 1px solid #e2e8f0; padding: 10px;">
                            </div>
                            <div class="form-group">
                                <label><i class="fa-solid fa-phone" style="color: var(--secondary-color); margin-left: 5px;"></i>${t('phone')} <span class="required" style="color:red">*</span></label>
                                <input type="tel" class="form-control" id="patientPhone" placeholder="${t('phone_placeholder')}" required style="border-radius: 8px; border: 1px solid #e2e8f0; padding: 10px; direction: ltr; text-align: right;">
                            </div>
                            <div class="form-group">
                                <label><i class="fa-solid fa-location-dot" style="color: var(--secondary-color); margin-left: 5px;"></i>${t('patient_address')} <span class="required" style="color:red">*</span></label>
                                <input type="text" class="form-control" id="patientAddress" placeholder="${t('address_placeholder')}" required style="border-radius: 8px; border: 1px solid #e2e8f0; padding: 10px;">
                            </div>
                        </div>
                        
                        <div class="form-group" style="margin-bottom: 1.5rem;">
                            <label><i class="fa-solid fa-calendar-days" style="color: var(--secondary-color); margin-left: 5px;"></i>تاريخ الحجز <span class="required" style="color:red">*</span></label>
                            <input type="date" class="form-control" id="bookDate" required style="border-radius: 8px; border: 1px solid #e2e8f0; padding: 10px;" onchange="generateTimeSlots(this.value)">
                        </div>
                        <div class="form-group" style="margin-bottom: 1.5rem;">
                            <label><i class="fa-solid fa-clock" style="color: var(--secondary-color); margin-left: 5px;"></i>الوقت المفضل <span class="required" style="color:red">*</span></label>
                            <input type="hidden" id="bookTime">
                            <div id="timeSlotsContainer" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 10px; margin-top: 10px;">
                                <div style="grid-column: 1 / -1; text-align: center; color: var(--light-text); padding: 10px;">الرجاء اختيار تاريخ أولاً لعرض المواعيد المتاحة</div>
                            </div>
                        </div>
                        
                        <div class="form-group" style="margin-bottom: 1.5rem;">
                            <label><i class="fa-solid fa-notes-medical" style="color: var(--secondary-color); margin-left: 5px;"></i>ملاحظات للطبيب (اختياري)</label>
                            <textarea class="form-control" id="bookNotes" rows="3" placeholder="إذا كنت تعاني من أعراض معينة يرجى كتابتها هنا" style="border-radius: 8px; border: 1px solid #e2e8f0; padding: 10px; resize: vertical;"></textarea>
                        </div>
                        
                        <button type="submit" class="btn btn-primary btn-block" style="font-size: 1.1rem; padding: 14px; border-radius: 12px; display: flex; align-items: center; justify-content: center; gap: 10px; transition: all 0.3s ease; box-shadow: 0 4px 6px rgba(43, 108, 176, 0.2);">
                            <i class="fa-solid fa-check-circle"></i> ${t('confirm_booking')}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    `;

    // Set min date to today
    setTimeout(() => {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('bookDate').min = today;
    }, 100);
}

// removed static bookedSlotsData
async function generateTimeSlots(dateString) {
    const container = document.getElementById('timeSlotsContainer');
    const hiddenTimeInput = document.getElementById('bookTime');

    if (!dateString) {
        container.innerHTML = `<div style="grid-column: 1 / -1; text-align: center; color: var(--light-text); padding: 10px;">${t('select_date_first')}</div>`;
        hiddenTimeInput.value = '';
        return;
    }

    // التحقق من توافر الطبيب في هذا اليوم
    const selectedDate = new Date(dateString);
    const daysInArabic = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const dayName = daysInArabic[selectedDate.getDay()];

    if (currentDoctor && currentDoctor.availableDays && !currentDoctor.availableDays.includes(dayName)) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 15px; background: #fff1f2; color: #e11d48; border: 1px solid #fecdd3; border-radius: 8px;">
                <i class="fa-solid fa-circle-exclamation" style="margin-left: 5px;"></i>
                ${t('doctor_not_available_on')} ${dayName}. ${t('working_days')} ${currentDoctor.availableDays.join(', ')}
            </div>`;
        hiddenTimeInput.value = '';
        return;
    }

    // عرض المواعيد المتاحة بناءً على أوقات عمل الطبيب
    const workStart = currentDoctor.workStartTime || "10:00";
    const workEnd = currentDoctor.workEndTime || "18:00";
    
    const allTimes = [];
    let [startH, startM] = workStart.split(':').map(Number);
    let [endH, endM] = workEnd.split(':').map(Number);
    
    let currentMins = startH * 60 + startM;
    let endMins = endH * 60 + endM;
    
    while (currentMins < endMins) {
        let h = Math.floor(currentMins / 60).toString().padStart(2, '0');
        let m = (currentMins % 60).toString().padStart(2, '0');
        allTimes.push(`${h}:${m}`);
        currentMins += 30; // مدة الكشف 30 دقيقة
    }

    // Get actually booked slots for THIS doctor on THIS date from our DB
    const allAppointments = await clinicDB.getAppointments('doctor', currentDoctor.id);
    const bookedForDate = allAppointments.filter(app => app.date === dateString && app.status !== 'cancelled' && app.status !== 'completed');

    let bookedTimes = [];
    bookedForDate.forEach(app => {
        bookedTimes.push(app.time);
    });

    container.innerHTML = '';

    allTimes.forEach(time => {
        // تحويل الوقت من نظام 24 إلى نظام 12 ساعة للعرض
        let [hours, minutes] = time.split(':');
        hours = parseInt(hours);
        const amPm = hours >= 12 ? t('pm') : t('am');
        const displayHours = hours % 12 || 12;
        const displayTime = `${displayHours}:${minutes} ${Math.floor(hours) === 12 && minutes === '00' ? t('noon') : amPm}`;

        const isBooked = bookedTimes.includes(displayTime);
        const slot = document.createElement('div');
        slot.textContent = displayTime;

        if (isBooked) {
            slot.className = 'time-slot booked';
            slot.style.cssText = 'background: #f1f5f9; color: #94a3b8; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; text-align: center; cursor: not-allowed; text-decoration: line-through; opacity: 0.7;';
            slot.title = t('booked_slot_title');
        } else {
            slot.className = 'time-slot available';
            slot.style.cssText = 'background: white; color: var(--primary-color); border: 1px solid var(--primary-color); border-radius: 8px; padding: 10px; text-align: center; cursor: pointer; transition: all 0.2s ease;';
            slot.onclick = () => selectTimeSlot(time, slot, displayTime);
            slot.onmouseover = () => { if (hiddenTimeInput.value !== displayTime) slot.style.background = '#f0f9ff'; };
            slot.onmouseout = () => { if (hiddenTimeInput.value !== displayTime) slot.style.background = 'white'; };
        }

        container.appendChild(slot);
    });

    // تفريغ الحقل المخفي عند تغيير التاريخ
    hiddenTimeInput.value = '';
}

function selectTimeSlot(timeValue, element, displayTime) {
    const allAvailable = document.querySelectorAll('.time-slot.available');
    allAvailable.forEach(el => {
        el.style.background = 'white';
        el.style.color = 'var(--primary-color)';
    });

    element.style.background = 'var(--primary-color)';
    element.style.color = 'white';

    // حفظ القيمة المنسقة
    document.getElementById('bookTime').value = displayTime;
}

async function submitProfileBooking(event) {
    event.preventDefault();

    if (!currentUser) {
        alert(t('login_required_booking'));
        window.location.href = '../login.html';
        return;
    }

    if (currentUser.role !== 'patient') {
        alert(t('patients_only_booking'));
        return;
    }

    const name = document.getElementById('patientName').value;
    const phone = document.getElementById('patientPhone').value;
    const address = document.getElementById('patientAddress').value;
    const date = document.getElementById('bookDate').value;
    const time = document.getElementById('bookTime').value;
    const notes = document.getElementById('bookNotes').value;

    if (!time) {
        alert(t('select_time_first'));
        return;
    }

    if (name && phone && address && date && time) {
        // Create appointment in DB
        const appointmentData = {
            patientId: currentUser.id,
            patientName: name,
            patientPhone: phone,
            doctorId: currentDoctor.id,
            doctorName: currentDoctor.name,
            specialty: currentDoctor.specialty,
            date: date,
            time: time,
            notes: notes
        };

        const result = await clinicDB.bookAppointment(appointmentData);

        if (result.success || result) {
            const successMsg = t('booking_confirmed_msg')
                .replace('{name}', name)
                .replace('{doctor}', currentDoctor.name)
                .replace('{date}', date)
                .replace('{time}', time)
                .replace('{phone}', phone);
            alert(successMsg);
            window.location.href = 'my-appointments.html';
        } else {
            alert('❌ ' + t('error_generic'));
        }
    }
}

window.onload = loadDoctorData;
