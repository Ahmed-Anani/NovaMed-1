let currentUser = null;

// Initialize Dashboard
window.onload = async function () {
    // Ensure user is logged in as patient
    currentUser = await clinicDB.checkAuth('patient');
    if (currentUser) {
        await renderDashboard();
    }
};

async function renderDashboard() {
    // Render Patient Name
    document.getElementById('patientName').textContent = currentUser.name;

    // Fetch patient appointments
    const allAppointments = await clinicDB.getAppointments('patient', currentUser.id);

    // Sort appointments: pending/confirmed first (upcoming), then completed/cancelled
    const upcoming = allAppointments.filter(app => app.status === 'pending' || app.status === 'confirmed');
    const past = allAppointments.filter(app => app.status === 'completed' || app.status === 'cancelled');

    // Sort upcoming by date ascending
    upcoming.sort((a, b) => new Date(a.date) - new Date(b.date));

    // Render Stats
    document.getElementById('upcomingCount').textContent = upcoming.length;
    document.getElementById('pastCount').textContent = past.length;
    document.getElementById('totalCount').textContent = allAppointments.length;

    // Render Appointments
    renderUpcomingAppointments(upcoming);
}

function getStatusInfo(status) {
    switch (status) {
        case 'pending': return { text: 'قيد الانتظار', class: 'status-pending', icon: 'fa-clock' };
        case 'confirmed': return { text: 'مؤكد', class: 'status-confirmed', icon: 'fa-circle-check' };
        case 'completed': return { text: 'مكتمل', class: 'status-completed', icon: 'fa-check-double' };
        case 'cancelled': return { text: 'ملغي', class: 'status-cancelled', icon: 'fa-xmark' };
        default: return { text: status, class: 'status-pending', icon: 'fa-info-circle' };
    }
}

function renderUpcomingAppointments(appointments) {
    const tableBody = document.getElementById('upcomingAppointmentsTable');
    if (!tableBody) return;

    tableBody.innerHTML = ''; // Clear previous content

    if (appointments.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 2rem;">لا توجد مواعيد قادمة.</td></tr>`;
        return;
    }

    appointments.forEach(app => {
        const row = document.createElement('tr');
        const statusInfo = getStatusInfo(app.status);

        let actionsHtml = '';
        if (app.status === 'pending') {
            actionsHtml = `
                <button class="btn btn-danger-outline btn-sm" onclick="cancelAppointment('${app.id}')">
                    <i class="fa-solid fa-xmark"></i> إلغاء
                </button>
            `;
        } else {
            actionsHtml = `<span style="color:var(--light-text); font-size: 0.9em;">لا يمكن الإلغاء</span>`;
        }

        row.innerHTML = `
            <td data-label="${t('doctor')}">
                <div class="doctor-cell">
                    <div class="doctor-avatar"><i class="fa-solid fa-user-doctor"></i></div>
                    <span>${app.doctorName}</span>
                </div>
            </td>
            <td data-label="${t('specialty')}">${app.specialty}</td>
            <td data-label="${t('date')}">${app.date}</td>
            <td data-label="${t('time')}">${app.time}</td>
            <td data-label="${t('status')}"><span class="status-badge ${statusInfo.class}"><i class="fa-solid ${statusInfo.icon}"></i> ${statusInfo.text}</span></td>
            <td data-label="${t('actions')}">${actionsHtml}</td>
        `;
        tableBody.appendChild(row);
    });
}

async function cancelAppointment(id) {
    if (confirm('هل أنت متأكد من إلغاء هذا الموعد؟')) {
        const success = await clinicDB.updateAppointmentStatus(id, 'cancelled');
        if (success.success || success) {
            alert('✅ تم إلغاء الموعد بنجاح');
            await renderDashboard(); // Re-render to update stats and table
        } else {
            alert('❌ حدث خطأ أثناء إلغاء الموعد');
        }
    }
}

function logout() {
    if (confirm('هل أنت متأكد من تسجيل الخروج؟')) {
        clinicDB.logout();
    }
}
