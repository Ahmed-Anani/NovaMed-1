let currentUser = null;
let appointments = [];

// Initialize data
async function initAppointments() {
    currentUser = await clinicDB.checkAuth('patient');
    if (currentUser) {
        // Update name in navbar
        const navName = document.getElementById('navPatientName');
        if (navName) navName.textContent = currentUser.name;
    }

    if (currentUser) {
        appointments = await clinicDB.getAppointments('patient', currentUser.id);
        renderAppointments();
    }
}

function renderAppointments() {
    const tbody = document.getElementById('appointmentsTable');
    if (!tbody) return;

    if (appointments.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 2rem;">${t('no_appointments_found')}</td>
            </tr>
        `;
        return;
    }

    let html = '';

    // Sort slightly so newest are first
    appointments.sort((a, b) => new Date(b.date) - new Date(a.date));

    appointments.forEach(app => {
        let badgeHtml = '';
        let tabClass = '';
        let actionsHtml = '';

        if (app.status === 'confirmed') {
            tabClass = 'tab-upcoming';
            badgeHtml = `<span class="status-badge status-confirmed"><i class="fa-solid fa-check-circle"></i> ${t('status_confirmed')}</span>`;
            actionsHtml = `
                <div class="action-btns">
                    <button class="btn btn-primary btn-sm" onclick="reschedule('${app.id}')"><i class="fa-solid fa-calendar-plus"></i> ${t('reschedule')}</button>
                    <button class="btn btn-danger-outline btn-sm" onclick="cancelAppointment('${app.id}')"><i class="fa-solid fa-xmark"></i> ${t('action_delete')}</button>
                </div>
            `;
        } else if (app.status === 'pending') {
            tabClass = 'tab-upcoming';
            badgeHtml = `<span class="status-badge status-pending"><i class="fa-solid fa-clock-rotate-left"></i> ${t('status_pending')}</span>`;
            actionsHtml = `
                <div class="action-btns">
                    <button class="btn btn-primary btn-sm" onclick="reschedule('${app.id}')"><i class="fa-solid fa-calendar-plus"></i> ${t('reschedule')}</button>
                    <button class="btn btn-danger-outline btn-sm" onclick="cancelAppointment('${app.id}')"><i class="fa-solid fa-xmark"></i> ${t('action_delete')}</button>
                </div>
            `;
        } else if (app.status === 'completed') {
            tabClass = 'tab-past';
            badgeHtml = `<span class="status-badge status-completed"><i class="fa-solid fa-check-double"></i> ${t('status_completed')}</span>`;
            actionsHtml = `
                <div class="action-btns">
                    <button class="btn btn-outline btn-sm" onclick="rateDoctor('${app.id}')"><i class="fa-solid fa-star"></i> ${t('action_rate')}</button>
                </div>
            `;
        } else if (app.status === 'cancelled') {
            tabClass = 'tab-cancelled';
            badgeHtml = `<span class="status-badge status-cancelled" style="background: #fff5f5; color: #e53e3e;"><i class="fa-solid fa-ban"></i> ${t('status_cancelled')}</span>`;
            actionsHtml = `<span class="text-muted" style="color: var(--light-text); font-size: 0.9rem;">${t('status_cancelled')}</span>`;
        }

        html += `
            <tr class="appointment-row ${tabClass}" id="row-${app.id}">
                <td data-label="${t('name')}">
                    <div style="display: flex; align-items: center; gap: 10px; font-weight: 700;">
                        <div style="width: 40px; height: 40px; border-radius: 50%; background: #ebf8ff; color: var(--secondary-color); display: flex; align-items: center; justify-content: center; font-size: 1.2rem;">
                            <i class="fa-solid fa-user-doctor"></i>
                        </div>
                        ${t('welcome_doctor').replace('مرحباً ', '')} ${app.doctorName}
                    </div>
                </td>
                <td data-label="${t('specialty')}">${app.specialty || '-'}</td>
                <td data-label="${t('date')}"><i class="fa-regular fa-calendar"></i> ${app.date}</td>
                <td data-label="${t('time')}"><i class="fa-regular fa-clock"></i> ${app.time}</td>
                <td data-label="${t('status')}">${badgeHtml}</td>
                <td data-label="${t('actions')}">${actionsHtml}</td>
            </tr>
        `;
    });

    tbody.innerHTML = html;

    // Switch to upcoming tab by default to hide others
    showTab('upcoming');
}

function showTab(tabName) {
    // Update Tab Button Styles
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    const targetBtn = document.getElementById('tab-' + tabName);
    if (targetBtn) targetBtn.classList.add('active');

    // Toggle Rows
    document.querySelectorAll('.appointment-row').forEach(row => {
        if (row.classList.contains('tab-' + tabName)) {
            row.classList.remove('hidden');
            row.style.opacity = '1';
            row.style.transform = 'translateY(0)';
        } else {
            row.style.opacity = '0';
            row.style.transform = 'translateY(10px)';
            row.classList.add('hidden');
        }
    });

    // Handle empty state for tabs
    const visibleRows = document.querySelectorAll('.appointment-row:not(.hidden)');
    const tbody = document.getElementById('appointmentsTable');

    // Remove old empty message if any
    const oldMsg = tbody.querySelector('.empty-tab-msg');
    if (oldMsg) oldMsg.remove();

    if (visibleRows.length === 0 && appointments.length > 0) {
        const tr = document.createElement('tr');
        tr.className = 'empty-tab-msg';
        tr.innerHTML = `<td colspan="6" style="text-align: center; padding: 2rem; color: var(--light-text);">${t('no_appointments_found')}</td>`;
        tbody.appendChild(tr);
    }
}

async function reschedule(id) {
    const app = appointments.find(a => a.id == id);
    if (app) {
        if(confirm(t('reschedule_confirm'))) {
            await clinicDB.updateAppointmentStatus(id, 'cancelled');
            window.location.href = `doctor-profile.html?id=${app.doctorId}#profileBookingForm`;
        }
    }
}

let currentRatingAppId = null;
let selectedRating = 0;

window.rateDoctor = function(appointmentId) {
    const app = appointments.find(a => a.id == appointmentId);
    if (!app) return;
    
    currentRatingAppId = appointmentId;
    selectedRating = 0;
    
    const doctorNameEl = document.getElementById('ratingDoctorName');
    if(doctorNameEl) {
        doctorNameEl.textContent = `د. ${app.doctorName}`;
    }
    
    // reset stars and comment
    document.querySelectorAll('.star-rate').forEach(star => {
        star.style.color = '#cbd5e1';
    });
    const commentEl = document.getElementById('ratingComment');
    if(commentEl) {
        commentEl.value = '';
    }
    
    const submitBtn = document.getElementById('submitRatingBtn');
    if(submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = t('submit_rating');
    }
    
    // Show modal
    const modal = document.getElementById('ratingModal');
    if(modal) {
        modal.style.display = 'flex';
        // Add a small animation effect
        const modalContent = modal.querySelector('.modal-content');
        if(modalContent) {
            modalContent.style.animation = 'fadeInUp 0.3s ease-out';
        }
    }
}

window.closeRatingModal = function() {
    const modal = document.getElementById('ratingModal');
    if(modal) {
        const modalContent = modal.querySelector('.modal-content');
        if(modalContent) {
            modalContent.style.animation = 'fadeOutDown 0.3s ease-in';
            setTimeout(() => {
                modal.style.display = 'none';
                modalContent.style.animation = ''; // reset
            }, 280);
        } else {
            modal.style.display = 'none';
        }
    }
}

window.selectRating = function(rating) {
    selectedRating = rating;
    const submitBtn = document.getElementById('submitRatingBtn');
    if(submitBtn) submitBtn.disabled = false;
    
    document.querySelectorAll('.star-rate').forEach(star => {
        const val = parseInt(star.getAttribute('data-value'));
        if (val <= rating) {
            star.style.color = '#f59e0b';
        } else {
            star.style.color = '#cbd5e1';
        }
    });
}

// Add hover effects for stars
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.star-rate').forEach(star => {
        star.addEventListener('mouseenter', function() {
            const rating = parseInt(this.getAttribute('data-value'));
            document.querySelectorAll('.star-rate').forEach(s => {
                if (parseInt(s.getAttribute('data-value')) <= rating) {
                    s.style.color = '#fbbf24';
                } else {
                    s.style.color = '#cbd5e1';
                }
            });
        });
        
        star.addEventListener('mouseleave', function() {
            // restore selected rating
            document.querySelectorAll('.star-rate').forEach(s => {
                if (parseInt(s.getAttribute('data-value')) <= selectedRating) {
                    s.style.color = '#f59e0b';
                } else {
                    s.style.color = '#cbd5e1';
                }
            });
        });
    });

    const submitBtn = document.getElementById('submitRatingBtn');
    if (submitBtn) {
        submitBtn.addEventListener('click', async () => {
            if (selectedRating === 0 || !currentRatingAppId) return;
            
            const app = appointments.find(a => a.id == currentRatingAppId);
            if (!app) return;
            
            const commentVal = document.getElementById('ratingComment') ? document.getElementById('ratingComment').value : '';
            
            submitBtn.disabled = true;
            submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> ${t('sending')}`;
            
            try {
                const result = await clinicDB.rateDoctor(app.doctorId, selectedRating, commentVal);
                if (result && (result.success || result.message)) {
                    // Update successful! Add simple fade effect or toast
                    alert(t('rating_success'));
                    closeRatingModal();
                } else {
                    alert('حدث خطأ أثناء إرسال التقييم, حاول مرة أخرى.');
                }
            } catch (err) {
                console.error(err);
                alert(t('error_generic'));
            } finally {
                submitBtn.innerHTML = t('submit_rating');
                submitBtn.disabled = false; // in case of failure
            }
        });
    }
});

async function cancelAppointment(id) {
    if (confirm('هل أنت متأكد من إلغاء هذا الموعد؟ لا يمكن التراجع عن هذا الإجراء.')) {
        const result = await clinicDB.updateAppointmentStatus(id, 'cancelled');
        if (result.success || result) {
            alert('تم إلغاء الموعد بنجاح.');
            // Reload appointments
            appointments = await clinicDB.getAppointments('patient', currentUser.id);
            renderAppointments();
            // Go to cancelled tab to show it
            showTab('cancelled');
        } else {
            alert('حدث خطأ أثناء إلغاء الموعد.');
        }
    }
}

window.onload = initAppointments;
