let currentUser = null;
let allDoctors = [];
let allPatients = [];
let allAppointments = [];
let allSpecialties = [];

// Initialize dashboard data
async function initAdminDashboard() {
    currentUser = await clinicDB.checkAuth('admin');

    if (currentUser) {
        document.getElementById('adminName').textContent = currentUser.name.split(' ')[0] || currentUser.name;

        await loadAllData();
        updateDashboardStats();
        renderRecentAppointments();

        renderDoctorsTable();
        renderPatientsTable();
        renderAppointmentsTable();
        renderSpecialtiesTable();

        // تحميل قائمة فلتر التخصصات ديناميكياً (إدارة الأطباء)
        await populateFilterSpecialtySelect();
    }
}

async function loadAllData() {
    allDoctors = await clinicDB.getUsers('doctor');
    allPatients = await clinicDB.getUsers('patient');
    allAppointments = await clinicDB.getAppointments();
    allSpecialties = await clinicDB.getSpecialties();
}

function updateDashboardStats() {
    document.getElementById('totalDoctors').textContent = allDoctors.length;
    document.getElementById('totalPatients').textContent = allPatients.length;

    const today = new Date().toISOString().split('T')[0];
    const todayApps = allAppointments.filter(app => app.date === today && app.status !== 'cancelled');
    document.getElementById('todayAppointments').textContent = todayApps.length;

    // Calculate dummy revenue based on completed appointments
    let revenue = 0;
    allAppointments.forEach(app => {
        if (app.status === 'completed') {
            const doc = allDoctors.find(d => d.id === app.doctorId);
            // using fallback price 200
            revenue += (doc && doc.price) ? parseInt(doc.price) : 200;
        }
    });
    document.getElementById('monthlyRevenue').textContent = `${revenue.toLocaleString()} ${t('currency')}`;
}

// Render dynamic tables
function renderRecentAppointments() {
    const tbody = document.getElementById('recentAppointments');
    if (!tbody) return;

    // Sort descending
    const sorted = [...allAppointments].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

    let html = '';
    sorted.forEach(app => {
        let badge = '';
        if (app.status === 'confirmed') badge = `<span class="status-badge status-confirmed"><i class="fa-solid fa-check-circle"></i> ${t('status_confirmed')}</span>`;
        else if (app.status === 'pending') badge = `<span class="status-badge status-pending"><i class="fa-solid fa-clock-rotate-left"></i> ${t('status_pending')}</span>`;
        else if (app.status === 'completed') badge = `<span class="status-badge status-completed"><i class="fa-solid fa-check-double"></i> ${t('status_completed')}</span>`;
        else badge = `<span class="status-badge status-cancelled"><i class="fa-solid fa-ban"></i> ${t('status_cancelled')}</span>`;

        html += `
            <tr>
                <td data-label="${t('name')}">${app.patientName}</td>
                <td data-label="${t('specialty')}">د. ${app.doctorName} (${app.specialty})</td>
                <td data-label="${t('date')}">${app.date}</td>
                <td data-label="${t('time')}">${app.time}</td>
                <td data-label="${t('status')}">${badge}</td>
            </tr>
        `;
    });

    tbody.innerHTML = html || `<tr><td colspan="5" class="text-center">${t('no_recent_appointments')}</td></tr>`;
}

function renderDoctorsTable() {
    const tbody = document.getElementById('doctorsTable');
    if (!tbody) return;

    let html = '';
    allDoctors.forEach((doc, idx) => {
        const rating = doc.rating || 5;
        const count = doc.ratingCount || 0;
        let starsHtml = '';
        for(let i=1; i<=5; i++) {
            if(i <= Math.round(rating)) starsHtml += '<i class="fa-solid fa-star" style="color:#f59e0b; font-size:0.8rem;"></i>';
            else starsHtml += '<i class="fa-regular fa-star" style="color:#f59e0b; font-size:0.8rem;"></i>';
        }

        const statusBadge = `<span class="status-badge status-confirmed">${t('active')}</span>`;
        // In real app, we check if doc is blocked etc.
        html += `
            <tr>
                <td data-label="#">${idx + 1}</td>
                <td data-label="${t('name')}">${t('doctor_prefix')} ${doc.name}</td>
                <td data-label="${t('rating')}">
                    <div class="doctor-rating" style="justify-content: flex-end; margin:0;">
                        ${starsHtml}
                        <span style="font-size:0.75rem;">(${count})</span>
                    </div>
                </td>
                <td data-label="${t('specialty')}">${t(doc.specialty) || '-'}</td>
                <td data-label="${t('email')}">${doc.email}</td>
                <td data-label="${t('phone')}">${doc.phone || '-'}</td>
                <td data-label="${t('price')}">${doc.price || 200} ${t('currency')}</td>
                <td data-label="${t('status')}">${statusBadge}</td>
                <td data-label="${t('actions')}">
                    <div style="display:flex; gap:0.5rem; justify-content: flex-end;">
                        <button class="btn btn-primary btn-sm" onclick="viewDoctor('${doc.id}')"><i class="fa-solid fa-eye"></i></button>
                        <button class="btn btn-outline btn-sm" onclick="editDoctor('${doc.id}')"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn btn-danger-outline btn-sm" onclick="deleteUser('${doc.id}', 'doctor')"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `;
    });
    tbody.innerHTML = html || `<tr><td colspan="8" class="text-center">${t('no_doctors_registered')}</td></tr>`;
}

function renderPatientsTable() {
    const tbody = document.getElementById('patientsTable');
    if (!tbody) return;

    let html = '';
    allPatients.forEach((patient, idx) => {
        const patientApps = allAppointments.filter(app => app.patientId === patient.id).length;
        html += `
            <tr>
                <td data-label="#">${idx + 1}</td>
                <td data-label="${t('name')}">${patient.name}</td>
                <td data-label="${t('email')}">${patient.email}</td>
                <td data-label="${t('phone')}">${patient.phone || '-'}</td>
                <td data-label="${t('date')}">-</td>
                <td data-label="${t('monthly_revenue')}">${patientApps}</td>
                <td data-label="${t('actions')}">
                    <div style="display:flex; gap:0.5rem; justify-content: flex-end;">
                        <button class="btn btn-primary btn-sm" onclick="viewPatient('${patient.id}')"><i class="fa-solid fa-eye"></i></button>
                        <button class="btn btn-danger-outline btn-sm" onclick="deleteUser('${patient.id}', 'patient')"><i class="fa-solid fa-ban"></i> ${t('action_reject')}</button>
                    </div>
                </td>
            </tr>
        `;
    });
    tbody.innerHTML = html || `<tr><td colspan="7" class="text-center">${t('no_patients_registered')}</td></tr>`;
}

function renderAppointmentsTable() {
    const tbody = document.getElementById('appointmentsTable');
    if (!tbody) return;

    let html = '';
    const sorted = [...allAppointments].sort((a, b) => new Date(b.date) - new Date(a.date));

    sorted.forEach((app, idx) => {
        let badge = '';
        if (app.status === 'confirmed') badge = `<span class="status-badge status-confirmed"><i class="fa-solid fa-check-circle"></i> ${t('status_confirmed')}</span>`;
        else if (app.status === 'pending') badge = `<span class="status-badge status-pending"><i class="fa-solid fa-clock-rotate-left"></i> ${t('status_pending')}</span>`;
        else if (app.status === 'completed') badge = `<span class="status-badge status-completed"><i class="fa-solid fa-check-double"></i> ${t('status_completed')}</span>`;
        else badge = `<span class="status-badge status-cancelled"><i class="fa-solid fa-ban"></i> ${t('status_cancelled')}</span>`;

        html += `
            <tr>
                <td data-label="#">${idx + 1}</td>
                <td data-label="${t('name')}">${app.patientName}</td>
                <td data-label="${t('specialty')}">${t('doctor_prefix')} ${app.doctorName} (${t(app.specialty)})</td>
                <td data-label="${t('date')}">${app.date}</td>
                <td data-label="${t('time')}">${app.time}</td>
                <td data-label="${t('status')}">${badge}</td>
                <td data-label="${t('date')}">-</td>
                <td data-label="${t('actions')}">
                    <div style="display:flex; gap:0.5rem; justify-content: flex-end;">
                        <button class="btn btn-primary btn-sm" onclick="viewAppointment('${app.id}')"><i class="fa-solid fa-eye"></i> ${t('action_view')}</button>
                        ${app.status === 'pending' ? `<button class="btn btn-outline btn-sm" onclick="adminConfirmAppointment('${app.id}')"><i class="fa-solid fa-check"></i> ${t('action_confirm')}</button>` : ''}
                        ${app.status !== 'cancelled' ? `<button class="btn btn-danger-outline btn-sm" onclick="adminCancelAppointment('${app.id}')"><i class="fa-solid fa-xmark"></i> ${t('action_reject')}</button>` : ''}
                    </div>
                </td>
            </tr>
        `;
    });
    tbody.innerHTML = html || `<tr><td colspan="8" class="text-center">${t('no_appointments')}</td></tr>`;
}

function renderSpecialtiesTable() {
    const tbody = document.getElementById('specialtiesTable');
    if (!tbody) return;

    let html = '';
    allSpecialties.forEach((spec, idx) => {
        const count = allDoctors.filter(d => d.specialty === spec.name).length;
        html += `
            <tr>
                <td data-label="#">${idx + 1}</td>
                <td data-label="${t('specialty')}">${t(spec.name)}</td>
                <td data-label="${t('reports')}"><i class="fa-solid ${spec.icon}" style="font-size: 1.5rem; color: var(--secondary-color);"></i></td>
                <td data-label="${t('total_doctors')}">${count}</td>
                <td data-label="${t('actions')}">
                    <div style="display:flex; gap:0.5rem; justify-content: flex-end;">
                        <button class="btn btn-danger-outline btn-sm" onclick="deleteSpecialty('${spec.id}')"><i class="fa-solid fa-trash"></i> ${t('action_delete')}</button>
                    </div>
                </td>
            </tr>
        `;
    });
    tbody.innerHTML = html || `<tr><td colspan="5" class="text-center">${t('no_specialties_registered')}</td></tr>`;
}

// Action functions updated for dynamic
async function deleteUser(id, type) {
    if (confirm(type === 'doctor' ? t('delete_doctor_confirm') : t('block_patient_confirm'))) {
        const result = await clinicDB.deleteUser(id, type);
        if (result.success || result) {
            alert(`✅ ${t('delete_success')}`);
            await loadAllData();
            if (type === 'doctor') renderDoctorsTable();
            else renderPatientsTable();
            updateDashboardStats();
        } else {
            alert(`❌ ${t('delete_error')}`);
        }
    }
}

async function adminConfirmAppointment(id) {
    if (confirm(t('confirm_appointment_simple'))) {
        await clinicDB.updateAppointmentStatus(id, 'confirmed');
        await loadAllData();
        renderAppointmentsTable();
        renderRecentAppointments();
    }
}

async function adminCancelAppointment(id) {
    if (confirm(t('reject_appointment_simple'))) {
        await clinicDB.updateAppointmentStatus(id, 'cancelled');
        await loadAllData();
        renderAppointmentsTable();
        renderRecentAppointments();
    }
}

function viewDoctor(id) {
    const doctor = allDoctors.find(d => d.id === id);
    if (doctor) {
        document.getElementById('viewDoctorName').textContent = doctor.name;
        document.getElementById('viewDoctorSpecialty').textContent = doctor.specialty;
        document.getElementById('viewDoctorDegree').textContent = doctor.degree || '-';
        document.getElementById('viewDoctorEmail').textContent = doctor.email;
        document.getElementById('viewDoctorPhone').textContent = doctor.phone || '-';
        document.getElementById('viewDoctorExperience').textContent = doctor.experience || '0';
        document.getElementById('viewDoctorPrice').textContent = doctor.price || 200;
        document.getElementById('viewDoctorDays').textContent = (doctor.availableDays && doctor.availableDays.length) ? doctor.availableDays.join(' ، ') : '-';
        document.getElementById('viewDoctorHours').textContent = (doctor.workStartTime && doctor.workEndTime) ? `${doctor.workStartTime} - ${doctor.workEndTime}` : '-';
        document.getElementById('viewDoctorBio').textContent = doctor.bio || '-';
        document.getElementById('viewDoctorStatus').textContent = t('active');
        document.getElementById('viewDoctorModal').classList.add('active');
    }
}

function viewPatient(id) {
    const patient = allPatients.find(p => p.id === id);
    if (patient) {
        document.getElementById('viewPatientName').textContent = patient.name;
        document.getElementById('viewPatientEmail').textContent = patient.email;
        document.getElementById('viewPatientPhone').textContent = patient.phone || '-';
        document.getElementById('viewPatientDate').textContent = patient.createdAt ? new Date(patient.createdAt).toLocaleDateString('ar-EG') : '-';
        document.getElementById('viewPatientCount').textContent = allAppointments.filter(app => app.patientId === patient.id).length;
        document.getElementById('viewPatientModal').classList.add('active');
    }
}

function viewAppointment(id) {
    const appointment = allAppointments.find(a => a.id == id);
    if (appointment) {
        document.getElementById('viewAppName').textContent = appointment.patientName;
        document.getElementById('viewAppDoctor').textContent = `${t('doctor_prefix')} ${appointment.doctorName} (${t(appointment.specialty)})`;
        document.getElementById('viewAppDate').textContent = appointment.date;
        document.getElementById('viewAppTime').textContent = appointment.time;
        document.getElementById('viewAppCreate').textContent = '-';
        document.getElementById('viewAppStatus').textContent = appointment.status;
        document.getElementById('viewAppointmentModal').classList.add('active');
    }
}


// Maintain UI functionalities
function switchSection(section) {
    document.querySelectorAll('.admin-section').forEach(el => el.style.display = 'none');
    document.getElementById(section + '-section').style.display = 'block';

    const titles = {
        'dashboard': t('admin_dashboard'),
        'doctors': t('doctors_management'),
        'patients': t('patients_management'),
        'appointments': t('appointments_management'),
        'specialties': t('specialties'),
        'reports': t('reports')
    };
    document.getElementById('pageTitle').textContent = titles[section];

    document.querySelectorAll('.sidebar-menu li').forEach(li => li.classList.remove('active'));
    // Only if event exists
    if (window.event && window.event.currentTarget && window.event.currentTarget.classList) {
        window.event.currentTarget.classList.add('active');
    }

    if (section === 'dashboard') drawCharts();
    else if (section === 'reports') {
        // تحديد الشهر الحالي تلقائياً
        const monthSel = document.getElementById('reportMonth');
        if (monthSel) monthSel.value = new Date().getMonth() + 1;
        drawMonthlyChart();
    }

    // Close sidebar on mobile
    const sidebar = document.querySelector('.sidebar');
    if (window.innerWidth <= 992 && sidebar && sidebar.classList.contains('active')) {
        toggleSidebar();
    }
}

function closeModal(modalId) { document.getElementById(modalId).classList.remove('active'); }
function logout() { clinicDB.logout(); }
function updateLastUpdate() { }

window.onload = function () {
    initAdminDashboard();
    initSearchListeners();
};

// --- تحميل التخصصات ديناميكياً في select ---
async function populateSpecialtySelect(selectId, selectedValue = '') {
    const sel = document.getElementById(selectId);
    if (!sel) return;
    const specialties = await clinicDB.getSpecialties();
    sel.innerHTML = `<option value="">${t('select_specialty_prompt')}</option>`;
    specialties.forEach(spec => {
        const opt = document.createElement('option');
        opt.value = spec.name;
        opt.textContent = t(spec.name);
        if (spec.name === selectedValue) opt.selected = true;
        sel.appendChild(opt);
    });
}

// تحميل قائمة فلتر التخصصات في قسم إدارة الأطباء
async function populateFilterSpecialtySelect() {
    const sel = document.getElementById('filterDoctorSpecialty');
    if (!sel) return;
    const specialties = await clinicDB.getSpecialties();
    sel.innerHTML = `<option value="">${t('all_specialties')}</option>`;
    specialties.forEach(spec => {
        const opt = document.createElement('option');
        opt.value = spec.name;
        opt.textContent = t(spec.name);
        sel.appendChild(opt);
    });
}

// دالة onchange للـ select (للمستقبل)
function updateSpecialtyOption(selectId) { /* no-op */ }

async function saveDoctor() {
    const form = document.getElementById('addDoctorForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const name = document.getElementById('doc_name').value;
    const specialty = document.getElementById('doc_specialty').value;
    const degree = document.getElementById('doc_degree').value;
    const email = document.getElementById('doc_email').value;
    const phone = document.getElementById('doc_phone').value;
    const price = document.getElementById('doc_price').value;
    const experience = document.getElementById('doc_experience').value;
    const password = document.getElementById('doc_password').value;
    const bio = document.getElementById('doc_bio').value;
    const startTime = document.getElementById('doc_start_time').value;
    const endTime = document.getElementById('doc_end_time').value;
    const image = document.getElementById('doc_image_b64').value;

    // قراءة أيام العمل المختارة
    const availableDays = Array.from(document.querySelectorAll('input[name="doc_days"]:checked')).map(cb => cb.value);

    if (availableDays.length === 0) {
        alert(`⚠️ ${t('select_work_day_error')}`);
        return;
    }

    const newUser = await clinicDB.createDoctor({
        name: name,
        email: email,
        password: password,
        phone: phone,
        specialty: specialty,
        degree: degree,
        price: price,
        experience: experience,
        bio: bio || `طبيب متخصص في ${specialty}`,
        availableDays: availableDays,
        workStartTime: startTime,
        workEndTime: endTime,
        image: image || ''
    });

    if (newUser.success || newUser) {
        alert(`✅ ${t('add_doctor_success')}`);
        closeModal('addDoctorModal');
        form.reset();
        await loadAllData();
        renderDoctorsTable();
        updateDashboardStats();
    } else {
        alert('❌ ' + (newUser.message || t('error_generic')));
    }
}

function openAddDoctorModal() {
    document.getElementById('addDoctorForm').reset();
    // تحميل التخصصات الحقيقية في القائمة المنسدلة
    populateSpecialtySelect('doc_specialty');
    document.getElementById('addDoctorModal').classList.add('active');
}

function editDoctor(id) {
    const doctor = allDoctors.find(d => d.id === id);
    if (doctor) {
        document.getElementById('edit_doc_id').value = doctor.id;
        document.getElementById('edit_doc_name').value = doctor.name;
        document.getElementById('edit_doc_email').value = doctor.email;
        document.getElementById('edit_doc_phone').value = doctor.phone || '';
        document.getElementById('edit_doc_price').value = doctor.price || 200;
        document.getElementById('edit_doc_experience').value = doctor.experience || 0;
        document.getElementById('edit_doc_bio').value = doctor.bio || '';
        document.getElementById('edit_doc_start_time').value = doctor.workStartTime || '10:00';
        document.getElementById('edit_doc_end_time').value = doctor.workEndTime || '18:00';

        // تحميل التخصصات
        populateSpecialtySelect('edit_doc_specialty', doctor.specialty);

        // الدرجة العلمية
        const degreeEl = document.getElementById('edit_doc_degree');
        if (degreeEl) degreeEl.value = doctor.degree || '';

        // تحديد أيام العمل
        const savedDays = doctor.availableDays || [];
        document.querySelectorAll('input[name="edit_doc_days"]').forEach(cb => {
            cb.checked = savedDays.includes(cb.value);
        });

        document.getElementById('editDoctorModal').classList.add('active');
    }
}

async function updateDoctor() {
    const id = document.getElementById('edit_doc_id').value;
    const name = document.getElementById('edit_doc_name').value;
    const specialty = document.getElementById('edit_doc_specialty').value;
    const degree = document.getElementById('edit_doc_degree').value;
    const email = document.getElementById('edit_doc_email').value;
    const phone = document.getElementById('edit_doc_phone').value;
    const price = document.getElementById('edit_doc_price').value;
    const experience = document.getElementById('edit_doc_experience').value;
    const bio = document.getElementById('edit_doc_bio').value;
    const startTime = document.getElementById('edit_doc_start_time').value;
    const endTime = document.getElementById('edit_doc_end_time').value;
    const image = document.getElementById('edit_doc_image_b64').value;
    const availableDays = Array.from(document.querySelectorAll('input[name="edit_doc_days"]:checked')).map(cb => cb.value);

    const result = await clinicDB.updateUser(id, {
        name, specialty, degree, email, phone, price, experience, bio,
        workStartTime: startTime,
        workEndTime: endTime,
        availableDays,
        ...(image ? { image } : {})
    });

    if (result.success || result) {
        alert(`✅ ${t('update_doctor_success')}`);
        closeModal('editDoctorModal');
        await loadAllData();
        renderDoctorsTable();
    } else {
        alert(`❌ ${t('update_doctor_error')}`);
    }
}

async function saveSpecialty() {
    const form = document.getElementById('addSpecialtyForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const name = document.getElementById('spec_name').value;
    const icon = document.getElementById('spec_icon').value;
    
    const result = await clinicDB.addSpecialty({ name, icon });
    if (result.success || result) {
        alert(`✅ ${t('add_specialty_success')}`);
        closeModal('addSpecialtyModal');
        form.reset();
        await loadAllData();
        renderSpecialtiesTable();
    }
}

async function deleteSpecialty(id) {
    if (confirm(t('delete_specialty_confirm'))) {
        const result = await clinicDB.deleteSpecialty(id);
        if (result.success || result) {
            alert(`✅ ${t('delete_success')}`);
            await loadAllData();
            renderSpecialtiesTable();
            await populateFilterSpecialtySelect();
        } else {
            alert(`❌ ${t('delete_error')}`);
        }
    }
}

function openAddSpecialtyModal() {
    document.getElementById('addSpecialtyForm').reset();
    document.getElementById('addSpecialtyModal').classList.add('active');
}

function filterAdminDoctorsTable() {
    const searchTerm = (document.getElementById('searchDoctors').value || '').toLowerCase().trim();
    const specialty = (document.getElementById('filterDoctorSpecialty').value || '').trim();

    const filtered = allDoctors.filter(doc => {
        const nameMatch = doc.name.toLowerCase().includes(searchTerm);
        const emailMatch = doc.email.toLowerCase().includes(searchTerm);
        const specMatch = !specialty || doc.specialty === specialty;
        return (nameMatch || emailMatch) && specMatch;
    });

    const tbody = document.getElementById('doctorsTable');
    if (!tbody) return;
    let html = '';
    filtered.forEach((doc, idx) => {
        html += `
            <tr>
                <td data-label="#">${idx + 1}</td>
                <td data-label="${t('name')}">${t('doctor_prefix')} ${doc.name}</td>
                <td data-label="${t('specialty')}">${t(doc.specialty) || '-'}</td>
                <td data-label="${t('email')}">${doc.email}</td>
                <td data-label="${t('phone')}">${doc.phone || '-'}</td>
                <td data-label="${t('price')}">${doc.price || 200} ${t('currency')}</td>
                <td data-label="${t('status')}"><span class="status-badge status-confirmed">${t('active')}</span></td>
                <td data-label="${t('actions')}">
                    <div style="display:flex; gap:0.5rem; justify-content: flex-end;">
                        <button class="btn btn-primary btn-sm" onclick="viewDoctor('${doc.id}')"><i class="fa-solid fa-eye"></i></button>
                        <button class="btn btn-outline btn-sm" onclick="editDoctor('${doc.id}')"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn btn-danger-outline btn-sm" onclick="deleteUser('${doc.id}', 'doctor')"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            </tr>`;
    });
    tbody.innerHTML = html || `<tr><td colspan="8" class="text-center">${t('no_matching_results')}</td></tr>`;
}

function filterAdminPatientsTable() {
    const searchTerm = (document.getElementById('searchPatients').value || '').toLowerCase().trim();

    const filtered = allPatients.filter(p => {
        return p.name.toLowerCase().includes(searchTerm) ||
               p.email.toLowerCase().includes(searchTerm);
    });

    const tbody = document.getElementById('patientsTable');
    if (!tbody) return;
    let html = '';
    filtered.forEach((patient, idx) => {
        const patientApps = allAppointments.filter(app => app.patientId === patient.id).length;
        html += `
            <tr>
                <td data-label="#">${idx + 1}</td>
                <td data-label="${t('name')}">${patient.name}</td>
                <td data-label="${t('email')}">${patient.email}</td>
                <td data-label="${t('phone')}">${patient.phone || '-'}</td>
                <td data-label="${t('date')}">-</td>
                <td data-label="${t('monthly_revenue')}">${patientApps}</td>
                <td data-label="${t('actions')}">
                    <div style="display:flex; gap:0.5rem; justify-content: flex-end;">
                        <button class="btn btn-primary btn-sm" onclick="viewPatient('${patient.id}')"><i class="fa-solid fa-eye"></i></button>
                        <button class="btn btn-danger-outline btn-sm" onclick="deleteUser('${patient.id}', 'patient')"><i class="fa-solid fa-ban"></i> ${t('action_reject')}</button>
                    </div>
                </td>
            </tr>`;
    });
    tbody.innerHTML = html || `<tr><td colspan="7" class="text-center">${t('no_matching_results')}</td></tr>`;
}

let currentAppointmentFilter = 'all';

function filterAppointments(status) {
    currentAppointmentFilter = status;
    filterAdminAppointmentsTable();
}

function filterAdminAppointmentsTable() {
    const searchTerm = (document.getElementById('searchAppointments').value || '').toLowerCase().trim();
    const today = new Date().toISOString().split('T')[0];

    let filtered = [...allAppointments];

    // Status filter
    if (currentAppointmentFilter === 'today') {
        filtered = filtered.filter(a => a.date === today);
    } else if (currentAppointmentFilter !== 'all') {
        filtered = filtered.filter(a => a.status === currentAppointmentFilter);
    }

    // Text search
    if (searchTerm) {
        filtered = filtered.filter(a =>
            (a.patientName || '').toLowerCase().includes(searchTerm) ||
            (a.doctorName || '').toLowerCase().includes(searchTerm)
        );
    }

    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    const tbody = document.getElementById('appointmentsTable');
    if (!tbody) return;
    let html = '';
    filtered.forEach((app, idx) => {
        let badge = '';
        if (app.status === 'confirmed') badge = `<span class="status-badge status-confirmed"><i class="fa-solid fa-check-circle"></i> ${t('status_confirmed')}</span>`;
        else if (app.status === 'pending') badge = `<span class="status-badge status-pending"><i class="fa-solid fa-clock-rotate-left"></i> ${t('status_pending')}</span>`;
        else if (app.status === 'completed') badge = `<span class="status-badge status-completed"><i class="fa-solid fa-check-double"></i> ${t('status_completed')}</span>`;
        else badge = `<span class="status-badge status-cancelled"><i class="fa-solid fa-ban"></i> ${t('status_cancelled')}</span>`;

        html += `
            <tr>
                <td data-label="#">${idx + 1}</td>
                <td data-label="${t('name')}">${app.patientName}</td>
                <td data-label="${t('specialty')}">${t('doctor_prefix')} ${app.doctorName} (${t(app.specialty)})</td>
                <td data-label="${t('date')}">${app.date}</td>
                <td data-label="${t('time')}">${app.time}</td>
                <td data-label="${t('status')}">${badge}</td>
                <td data-label="${t('date')}">${app.dateCreated ? app.dateCreated.split('T')[0] : '-'}</td>
                <td data-label="${t('actions')}">
                    <div style="display:flex; gap:0.5rem; justify-content: flex-end;">
                        <button class="btn btn-primary btn-sm" onclick="viewAppointment('${app.id}')"><i class="fa-solid fa-eye"></i> ${t('action_view')}</button>
                        ${app.status === 'pending' ? `<button class="btn btn-outline btn-sm" onclick="adminConfirmAppointment('${app.id}')"><i class="fa-solid fa-check"></i> ${t('action_confirm')}</button>` : ''}
                        ${app.status !== 'cancelled' ? `<button class="btn btn-danger-outline btn-sm" onclick="adminCancelAppointment('${app.id}')"><i class="fa-solid fa-xmark"></i> ${t('action_reject')}</button>` : ''}
                    </div>
                </td>
            </tr>`;
    });
    tbody.innerHTML = html || `<tr><td colspan="8" class="text-center">${t('no_matching_results')}</td></tr>`;
}

function filterAdminSpecialtiesTable() {
    const searchTerm = (document.getElementById('searchSpecialties').value || '').toLowerCase().trim();

    const filtered = allSpecialties.filter(s => s.name.toLowerCase().includes(searchTerm));

    const tbody = document.getElementById('specialtiesTable');
    if (!tbody) return;
    let html = '';
    filtered.forEach((spec, idx) => {
        const count = allDoctors.filter(d => d.specialty === spec.name).length;
        html += `
            <tr>
                <td data-label="#">${idx + 1}</td>
                <td data-label="${t('specialty')}">${t(spec.name)}</td>
                <td data-label="${t('reports')}"><i class="fa-solid ${spec.icon}" style="font-size: 1.5rem; color: var(--secondary-color);"></i></td>
                <td data-label="${t('total_doctors')}">${count}</td>
                <td data-label="${t('actions')}">
                    <div style="display:flex; gap:0.5rem; justify-content: flex-end;">
                        <button class="btn btn-danger-outline btn-sm" onclick="deleteSpecialty('${spec.id}')"><i class="fa-solid fa-trash"></i> ${t('action_delete')}</button>
                    </div>
                </td>
            </tr>`;
    });
    tbody.innerHTML = html || `<tr><td colspan="5" class="text-center">${t('no_matching_results')}</td></tr>`;
}

function initSearchListeners() {
    const searchDoctors = document.getElementById('searchDoctors');
    const filterSpec = document.getElementById('filterDoctorSpecialty');
    const searchPatients = document.getElementById('searchPatients');
    const searchApps = document.getElementById('searchAppointments');
    const searchSpecs = document.getElementById('searchSpecialties');

    if (searchDoctors) searchDoctors.addEventListener('input', filterAdminDoctorsTable);
    if (filterSpec) filterSpec.addEventListener('change', filterAdminDoctorsTable);
    if (searchPatients) searchPatients.addEventListener('input', filterAdminPatientsTable);
    if (searchApps) searchApps.addEventListener('input', filterAdminAppointmentsTable);
    if (searchSpecs) searchSpecs.addEventListener('input', filterAdminSpecialtiesTable);
}

function drawCharts() {
    const chartContainer = document.getElementById('appointmentsChart');
    if (!chartContainer) return;

    // آخر 7 أيام
    const days = [];
    const values = [];
    const dayNames = [t('sun'), t('mon'), t('tue'), t('wed'), t('thu'), t('fri'), t('sat')];

    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const dayLabel = dayNames[d.getDay()];
        const count = allAppointments.filter(a => a.date === dateStr && a.status !== 'cancelled').length;
        days.push(dayLabel);
        values.push(count);
    }

    const maxValue = Math.max(...values, 1);
    let html = '';
    values.forEach((value, index) => {
        const height = Math.max((value / maxValue) * 250, 4);
        const isToday = index === 6;
        const barColor = isToday
            ? 'linear-gradient(180deg, var(--accent-color) 0%, rgba(237, 137, 54, 0.4) 100%)'
            : 'linear-gradient(180deg, var(--secondary-color) 0%, rgba(56, 189, 248, 0.4) 100%)';
        html += `
            <div style="flex: 1; text-align: center;">
                <div style="height: ${height}px; background: ${barColor}; border-radius: 8px 8px 0 0; position: relative; transition: height 0.5s ease;">
                    <span style="position: absolute; top: -28px; left: 50%; transform: translateX(-50%); background: var(--primary-color); color: white; padding: 3px 8px; border-radius: 6px; font-weight: bold; font-size: 0.85rem;">${value}</span>
                </div>
                <div style="margin-top: 8px; font-size: 0.8rem; color: var(--light-text); font-weight: ${isToday ? '700' : '500'};">${days[index]}</div>
            </div>`;
    });
    chartContainer.innerHTML = html;
}

function drawMonthlyChart() {
    const chartContainer = document.getElementById('monthlyChart');
    if (!chartContainer) return;

    const monthSelect = document.getElementById('reportMonth');
    const selectedMonth = monthSelect ? parseInt(monthSelect.value) : (new Date().getMonth() + 1);
    const selectedYear = new Date().getFullYear();

    // تحديد عدد أسابيع الشهر
    const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
    const weeks = [[], [], [], []];

    allAppointments.forEach(app => {
        if (!app.date || app.status === 'cancelled') return;
        const d = new Date(app.date);
        if (d.getFullYear() === selectedYear && (d.getMonth() + 1) === selectedMonth) {
            const weekIdx = Math.min(Math.floor((d.getDate() - 1) / 7), 3);
            weeks[weekIdx].push(app);
        }
    });

    const values = weeks.map(w => w.length);
    const labels = [t('week_1'), t('week_2'), t('week_3'), t('week_4')];
    const maxValue = Math.max(...values, 1);

    let html = '';
    values.forEach((value, index) => {
        const height = Math.max((value / maxValue) * 200, 4);
        html += `
            <div style="flex: 1; text-align: center;">
                <div style="height: ${height}px; background: linear-gradient(180deg, var(--primary-color) 0%, rgba(15, 23, 42, 0.4) 100%); border-radius: 8px 8px 0 0; position: relative; transition: height 0.5s ease;">
                    <span style="position: absolute; top: -28px; left: 50%; transform: translateX(-50%); background: var(--secondary-color); color: white; padding: 3px 8px; border-radius: 6px; font-weight: bold; font-size: 0.85rem;">${value}</span>
                </div>
                <div style="margin-top: 8px; font-size: 0.85rem; color: var(--light-text); font-weight: 600;">${labels[index]}</div>
            </div>`;
    });
    chartContainer.innerHTML = html;

    // تحديث إحصائيات التقارير
    updateReportStats(selectedMonth, selectedYear);
}

function updateReportStats(month, year) {
    const monthApps = allAppointments.filter(app => {
        if (!app.date) return false;
        const d = new Date(app.date);
        return d.getFullYear() === year && (d.getMonth() + 1) === month;
    });

    const total = monthApps.length;
    const completed = monthApps.filter(a => a.status === 'completed').length;
    const confirmed = monthApps.filter(a => a.status === 'confirmed').length;
    const cancelled = monthApps.filter(a => a.status === 'cancelled').length;
    const attended = completed + confirmed;

    const occupancy = total > 0 ? Math.round((attended / total) * 100) : 0;
    const attendance = total > 0 ? Math.round(((total - cancelled) / total) * 100) : 0;
    const absence = 100 - attendance;

    // حساب متوسط الإيرادات اليومية
    let revenue = 0;
    monthApps.filter(a => a.status === 'completed' || a.status === 'confirmed').forEach(app => {
        const doc = allDoctors.find(d => d.id === app.doctorId);
        revenue += (doc && doc.price) ? parseInt(doc.price) : 200;
    });
    const daysInMonth = new Date(year, month, 0).getDate();
    const dailyAvg = daysInMonth > 0 ? Math.round(revenue / daysInMonth) : 0;

    // تحديث الكروت
    const cards = document.querySelectorAll('#reports-section .stat-value');
    if (cards[0]) cards[0].textContent = occupancy + '%';
    if (cards[1]) cards[1].textContent = attendance + '%';
    if (cards[2]) cards[2].textContent = absence + '%';
    if (cards[3]) cards[3].textContent = dailyAvg.toLocaleString() + ' ج.م/يوم';
}

// ======= تصدير التقارير =======

function getSelectedMonthData() {
    const monthSel = document.getElementById('reportMonth');
    const month = monthSel ? parseInt(monthSel.value) : (new Date().getMonth() + 1);
    const year = new Date().getFullYear();
    const monthNames = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

    const monthApps = allAppointments.filter(app => {
        if (!app.date) return false;
        const d = new Date(app.date);
        return d.getFullYear() === year && (d.getMonth() + 1) === month;
    });

    return { month, year, monthName: monthNames[month - 1], apps: monthApps };
}

// تصدير PDF عبر نافذة طباعة
function exportReport() {
    const { month, year, monthName, apps } = getSelectedMonthData();

    const total = apps.length;
    const completed = apps.filter(a => a.status === 'completed').length;
    const confirmed = apps.filter(a => a.status === 'confirmed').length;
    const cancelled = apps.filter(a => a.status === 'cancelled').length;
    const pending = apps.filter(a => a.status === 'pending').length;

    let revenue = 0;
    apps.filter(a => a.status === 'completed' || a.status === 'confirmed').forEach(app => {
        const doc = allDoctors.find(d => d.id === app.doctorId);
        revenue += (doc && doc.price) ? parseInt(doc.price) : 200;
    });

    const statusMap = { confirmed: 'مؤكد', pending: 'قيد الانتظار', completed: 'مكتمل', cancelled: 'ملغى' };

    let rows = '';
    apps.forEach((app, i) => {
        rows += `<tr>
            <td>${i + 1}</td>
            <td>${app.patientName || '-'}</td>
            <td>د. ${app.doctorName || '-'}</td>
            <td>${app.specialty || '-'}</td>
            <td>${app.date || '-'}</td>
            <td>${app.time || '-'}</td>
            <td>${statusMap[app.status] || app.status}</td>
        </tr>`;
    });

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <title>تقرير ${monthName} ${year} - Nova Med</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { font-family: 'Segoe UI', Tahoma, sans-serif; color: #1a202c; padding: 2rem; direction: rtl; }
                .header { text-align: center; margin-bottom: 2rem; border-bottom: 3px solid #2b6cb0; padding-bottom: 1rem; }
                .header h1 { font-size: 2rem; color: #1a365d; }
                .header h1 span { color: #319795; }
                .header p { color: #718096; margin-top: 0.5rem; }
                .stats { display: flex; gap: 1rem; margin-bottom: 2rem; flex-wrap: wrap; }
                .stat-box { flex: 1; min-width: 120px; border: 2px solid #e2e8f0; border-radius: 10px; padding: 1rem; text-align: center; }
                .stat-box .num { font-size: 1.8rem; font-weight: bold; color: #2b6cb0; }
                .stat-box .lbl { font-size: 0.85rem; color: #718096; margin-top: 0.3rem; }
                table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
                th { background: #1a365d; color: white; padding: 0.8rem; text-align: right; }
                td { padding: 0.7rem; border-bottom: 1px solid #e2e8f0; }
                tr:nth-child(even) td { background: #f8fafc; }
                .footer { margin-top: 2rem; text-align: center; color: #a0aec0; font-size: 0.8rem; }
                @media print { body { padding: 1rem; } }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Nova<span>Med</span> - مركز نوفا الطبي</h1>
                <p>تقرير الحجوزات الشهري - ${monthName} ${year}</p>
                <p>تاريخ الطباعة: ${new Date().toLocaleDateString('ar-EG')}</p>
            </div>
            <div class="stats">
                <div class="stat-box"><div class="num">${total}</div><div class="lbl">إجمالي الحجوزات</div></div>
                <div class="stat-box"><div class="num">${confirmed}</div><div class="lbl">مؤكدة</div></div>
                <div class="stat-box"><div class="num">${completed}</div><div class="lbl">مكتملة</div></div>
                <div class="stat-box"><div class="num">${pending}</div><div class="lbl">قيد الانتظار</div></div>
                <div class="stat-box"><div class="num">${cancelled}</div><div class="lbl">ملغاة</div></div>
                <div class="stat-box"><div class="num">${revenue.toLocaleString()}</div><div class="lbl">الإيرادات (ج.م)</div></div>
            </div>
            <table>
                <thead>
                    <tr><th>#</th><th>المريض</th><th>الطبيب</th><th>التخصص</th><th>التاريخ</th><th>الوقت</th><th>الحالة</th></tr>
                </thead>
                <tbody>${rows || '<tr><td colspan="7" style="text-align:center; padding:2rem; color:#a0aec0;">لا توجد حجوزات في هذا الشهر</td></tr>'}</tbody>
            </table>
            <div class="footer">Nova Med - مركز نوفا الطبي &copy; ${year}</div>
            <script>window.onload = function() { window.print(); }<\/script>
        </body>
        </html>
    `);
    printWindow.document.close();
}

// تصدير Excel (CSV)
function exportExcel() {
    const { month, year, monthName, apps } = getSelectedMonthData();
    const statusMap = { confirmed: 'مؤكد', pending: 'قيد الانتظار', completed: 'مكتمل', cancelled: 'ملغى' };

    // BOM لدعم العربية في Excel
    let csv = '\uFEFF';
    csv += `تقرير حجوزات ${monthName} ${year} - Nova Med\n`;
    csv += `تاريخ التصدير:,${new Date().toLocaleDateString('ar-EG')}\n\n`;
    csv += '#,اسم المريض,الطبيب,التخصص,تاريخ الموعد,وقت الموعد,الحالة\n';

    apps.forEach((app, i) => {
        const row = [
            i + 1,
            app.patientName || '-',
            `د. ${app.doctorName || '-'}`,
            app.specialty || '-',
            app.date || '-',
            app.time || '-',
            statusMap[app.status] || app.status
        ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',');
        csv += row + '\n';
    });

    // إضافة ملخص
    const total = apps.length;
    const revenue = apps.filter(a => a.status === 'completed' || a.status === 'confirmed')
        .reduce((sum, app) => {
            const doc = allDoctors.find(d => d.id === app.doctorId);
            return sum + ((doc && doc.price) ? parseInt(doc.price) : 200);
        }, 0);

    csv += `\nإجمالي الحجوزات:,${total}\n`;
    csv += `إجمالي الإيرادات:,"${revenue.toLocaleString()} ج.م"\n`;

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `تقرير_${monthName}_${year}_NovaMed.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function convertImageToBase64(event, targetId) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById(targetId).value = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}
