// frontEnd/js/db.js
// Database connect to the new Backend

const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
    ? 'http://localhost:5000/api' 
    : window.location.protocol + '//' + window.location.hostname + ':5000/api';

const clinicDB = {
    // Keys for LocalStorage
    keys: {
        TOKEN: 'clinic_token',
        CURRENT_USER: 'clinic_current_user' 
    },
};

// Expose to global window
window.clinicDB = clinicDB;

Object.assign(clinicDB, {

    // --- Core Operations ---
    async fetchAPI(endpoint, options = {}) {
        const token = localStorage.getItem(this.keys.TOKEN) || sessionStorage.getItem(this.keys.TOKEN);
        const headers = { 'Content-Type': 'application/json', ...options.headers };
        if (token) headers['Authorization'] = `Bearer ${token}`;
        
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });
            return await response.json();
        } catch (error) {
            console.error('API Fetch Error:', error);
            return { success: false, message: 'تعذر الاتصال بالخادم. تأكد من تشغيل الباك اند.' };
        }
    },

    // --- Authentication ---

    async login(email, password, remember = true) {
        const result = await this.fetchAPI('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        
        if (result.success) {
            const storage = remember ? localStorage : sessionStorage;
            storage.setItem(this.keys.TOKEN, result.token);
            storage.setItem(this.keys.CURRENT_USER, JSON.stringify(result.user));
        }
        return result;
    },

    async googleLogin(token, remember = true) {
        const result = await this.fetchAPI('/auth/google-login', {
            method: 'POST',
            body: JSON.stringify({ token })
        });
        
        if (result.success) {
            const storage = remember ? localStorage : sessionStorage;
            storage.setItem(this.keys.TOKEN, result.token);
            storage.setItem(this.keys.CURRENT_USER, JSON.stringify(result.user));
        }
        return result;
    },

    logout() {
        localStorage.removeItem(this.keys.TOKEN);
        localStorage.removeItem(this.keys.CURRENT_USER);
        sessionStorage.removeItem(this.keys.TOKEN);
        sessionStorage.removeItem(this.keys.CURRENT_USER);
        const path = window.location.pathname;
        if (path.includes('/admin/') || path.includes('/doctor/') || path.includes('/patient/')) {
            window.location.href = '../login.html';
        } else {
            window.location.href = 'login.html';
        }
    },

    async forgotPassword(email) {
        const result = await this.fetchAPI('/auth/forgot-password', {
            method: 'POST',
            body: JSON.stringify({ email })
        });
        return result;
    },

    async resetPassword(email, token, newPassword) {
        const result = await this.fetchAPI('/auth/reset-password', {
            method: 'POST',
            body: JSON.stringify({ email, token, newPassword })
        });
        return result;
    },

    async getCurrentUser() {
        const localUser = localStorage.getItem(this.keys.CURRENT_USER) || sessionStorage.getItem(this.keys.CURRENT_USER);
        if (!localUser) return null;
        
        const result = await this.fetchAPI('/auth/me');
        if (result.success) {
            if (sessionStorage.getItem(this.keys.CURRENT_USER)) {
                sessionStorage.setItem(this.keys.CURRENT_USER, JSON.stringify(result.user));
            } else {
                localStorage.setItem(this.keys.CURRENT_USER, JSON.stringify(result.user));
            }
            return result.user;
        } else {
            this.logout();
        }
        return null;
    },

    async checkAuth(requiredRole = null) {
        const user = await this.getCurrentUser();
        if (!user) {
            this.logout();
            return false;
        }

        if (requiredRole && user.role !== requiredRole) {
            if (user.role === 'admin') window.location.href = '../admin/dashboard.html';
            else if (user.role === 'doctor') window.location.href = '../doctor/dashboard.html';
            else window.location.href = '../patient/dashboard.html';
            return false;
        }

        return user;
    },

    // --- User Management ---

    async getUsers(role = null) {
        if (role === 'doctor') {
             const res = await this.fetchAPI('/doctors');
             return res.doctors || [];
        }
        if (role === 'patient') {
             const res = await this.fetchAPI('/auth/patients');
             return res.patients || [];
        }
        return [];
    },

    async getUserById(id) {
        const res = await this.fetchAPI(`/doctors/${id}`);
        if(res.success) return res.doctor;
        return null; // For simplicity, only docs are fetched individually right now
    },

    async createUser(userData) {
        const result = await this.fetchAPI('/auth/signup', {
             method: 'POST',
             body: JSON.stringify(userData)
        });
        return result;
    },
    
    async createDoctor(userData) {
        const result = await this.fetchAPI('/doctors', {
             method: 'POST',
             body: JSON.stringify(userData)
        });
        return result;
    },

    async updateUser(id, updates, role = 'doctor') {
        const route = role === 'patient' ? `/auth/patients/${id}` : `/doctors/${id}`;
        const result = await this.fetchAPI(route, {
             method: 'PUT',
             body: JSON.stringify(updates)
        });
        return result;
    },

    async deleteUser(id, role = 'doctor') {
         const route = role === 'patient' ? `/auth/patients/${id}` : `/doctors/${id}`;
         const result = await this.fetchAPI(route, {
             method: 'DELETE'
         });
         return result;
    },

    async rateDoctor(doctorId, rating, comment = '') {
        const result = await this.fetchAPI(`/doctors/${doctorId}/rate`, {
             method: 'POST',
             body: JSON.stringify({ rating, comment })
        });
        return result;
    },

    // --- Appointments Management ---

    async getAppointments(filterType = null, filterId = null) {
        let qs = '';
        if (filterType === 'patient') qs = `?patientId=${filterId}`;
        else if (filterType === 'doctor') qs = `?doctorId=${filterId}`;
        
        const res = await this.fetchAPI(`/appointments${qs}`);
        return res.appointments || [];
    },

    async bookAppointment(appointmentData) {
        const result = await this.fetchAPI('/appointments', {
             method: 'POST',
             body: JSON.stringify(appointmentData)
        });
        return result;
    },

    async updateAppointmentStatus(id, newStatus) {
        const result = await this.fetchAPI(`/appointments/${id}/status`, {
             method: 'PATCH',
             body: JSON.stringify({ status: newStatus })
        });
        return result;
    },

    // --- System General ---
    async getSpecialties() {
        const res = await this.fetchAPI('/specialties');
        return res.specialties || [];
    },

    async addSpecialty(specialtyData) {
        const result = await this.fetchAPI('/specialties', {
             method: 'POST',
             body: JSON.stringify(specialtyData)
        });
        return result;
    },

    async deleteSpecialty(id) {
        const result = await this.fetchAPI(`/specialties/${id}`, {
             method: 'DELETE'
        });
        return result;
    },

    // --- Notifications ---
    async getNotifications() {
        const res = await this.fetchAPI('/notifications');
        return res.notifications || [];
    },

    async markNotificationRead(id) {
        if (id === 'all') {
            return await this.fetchAPI('/notifications/read-all', { method: 'PATCH' });
        }
        return await this.fetchAPI(`/notifications/${id}/read`, { method: 'PATCH' });
    }
});
