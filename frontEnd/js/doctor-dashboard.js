let currentUser = null;
let appointments = [];

// Initialize data
async function initDashboard() {
    currentUser = await clinicDB.checkAuth('doctor');

    if (currentUser) {
        document.getElementById('doctorName').textContent = currentUser.name.split(' ')[0] || currentUser.name;

        appointments = await clinicDB.getAppointments('doctor', currentUser.id);
        updateStats();
        renderSchedule();
    }
}

function updateStats() {
    // Current date in YYYY-MM-DD format
    const today = new Date().toISOString().split('T')[0];

    // Appointments for today
    const todayAppointments = appointments.filter(app => app.date === today && app.status !== 'cancelled').length;

    // In a real app we'd calculate week properly. For now let's just count all active ones.
    const allActive = appointments.filter(app => app.status !== 'cancelled').length;

    // Pending patients
    const pendingAppointments = appointments.filter(app => app.status === 'pending').length;

    // Update DOM
    // The classes and structures from the original HTML:
    const statValues = document.querySelectorAll('.stat-value');
    if (statValues.length >= 3) {
        statValues[0].textContent = todayAppointments;
        statValues[1].textContent = allActive; // treating this as total active/weekly
        statValues[2].textContent = pendingAppointments;
    }
}

function renderSchedule() {
    const scheduleList = document.getElementById('scheduleList');
    if (!scheduleList) return;

    if (appointments.length === 0) {
        scheduleList.innerHTML = `<div style="text-align: center; padding: 2rem; background: var(--panel-bg); border-radius: 12px;">${t('no_appointments_found')}</div>`;
        return;
    }

    // Sort by date and time
    appointments.sort((a, b) => new Date(`${a.date} ${a.time.replace(/[^0-9:]/g, '')}`) - new Date(`${b.date} ${b.time.replace(/[^0-9:]/g, '')}`));

    let html = '';
    appointments.forEach(app => {
        let badgeHtml = '';
        let actionsHtml = '';

        if (app.status === 'pending') {
            badgeHtml = `<span class="status-badge status-pending" id="status-${app.id}"><i class="fa-solid fa-clock-rotate-left"></i> ${t('status_pending')}</span>`;
            actionsHtml = `
                <div class="actions" id="actions-${app.id}">
                    <button class="btn btn-primary btn-sm" onclick="acceptAppointment('${app.id}')"><i class="fa-solid fa-check"></i> ${t('accept')}</button>
                    <button class="btn btn-danger-outline btn-sm" onclick="rejectAppointment('${app.id}')"><i class="fa-solid fa-xmark"></i> ${t('cancel')}</button>
                </div>
            `;
        } else if (app.status === 'confirmed') {
            badgeHtml = `<span class="status-badge status-confirmed"><i class="fa-solid fa-check-circle"></i> ${t('status_confirmed')}</span>`;
            actionsHtml = `
                <div class="actions" id="actions-${app.id}">
                    <button class="btn btn-primary btn-sm" onclick="startExam('${app.id}', '${app.patientName}')"><i class="fa-solid fa-stethoscope"></i> ${t('start_exam')}</button>
                </div>
            `;
        } else if (app.status === 'completed') {
            badgeHtml = `<span class="status-badge status-completed"><i class="fa-solid fa-check-double"></i> ${t('status_completed')}</span>`;
            actionsHtml = `
                <div class="actions" id="actions-${app.id}">
                    <button class="btn btn-outline btn-sm" disabled>${t('exam_completed')}</button>
                </div>
            `;
        } else if (app.status === 'cancelled') {
            badgeHtml = `<span class="status-badge status-cancelled" style="background: #fff5f5; color: #e53e3e;"><i class="fa-solid fa-ban"></i> ${t('status_cancelled')}</span>`;
            actionsHtml = `
                <div class="actions" id="actions-${app.id}">
                    <span class="text-muted" style="color: var(--light-text); font-size: 0.9rem;">${t('status_cancelled')}</span>
                </div>
            `;
        }

        html += `
            <div class="time-slot" id="slot-${app.id}">
                <div style="flex: 1; display: flex; align-items: center; gap: 15px;">
                    <span class="time" style="min-width: 100px;"><i class="fa-regular fa-clock"></i> ${app.time}</span>
                    <span class="date" style="color: var(--light-text); font-size: 0.9em; margin-right: 10px;"><i class="fa-regular fa-calendar"></i> ${app.date}</span>
                </div>
                <span class="patient-name"><i class="fa-solid fa-user-injured"></i> ${app.patientName}</span>
                ${badgeHtml}
                ${actionsHtml}
            </div>
        `;
    });

    scheduleList.innerHTML = html;
}

// تفاعلات الأزرار
async function startExam(slotId, patientName) {
    if (confirm(t('start_exam_confirm').replace('{name}', patientName))) {
        const result = await clinicDB.updateAppointmentStatus(slotId, 'completed');
        if (result.success || result) {
            alert(t('exam_started_msg').replace('{name}', patientName));
            appointments = await clinicDB.getAppointments('doctor', currentUser.id);
            renderSchedule();
            updateStats();
        } else {
            alert(t('status_updated_error'));
        }
    }
}

async function acceptAppointment(slotId) {
    const result = await clinicDB.updateAppointmentStatus(slotId, 'confirmed');
    if (result.success || result) {
        alert(t('confirm_success'));
        appointments = await clinicDB.getAppointments('doctor', currentUser.id);
        renderSchedule();
        updateStats();
    } else {
        alert(t('confirm_error'));
    }
}

async function rejectAppointment(slotId) {
    if (confirm(t('reject_confirm'))) {
        const result = await clinicDB.updateAppointmentStatus(slotId, 'cancelled');
        if (result.success || result) {
            alert(t('reject_success'));
            appointments = await clinicDB.getAppointments('doctor', currentUser.id);
            renderSchedule();
            updateStats();
        } else {
            alert(t('reject_error'));
        }
    }
}

// Ensure old logout works here too
function logout() {
    clinicDB.logout();
}

// Start
window.onload = initDashboard;
