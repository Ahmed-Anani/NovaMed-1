function searchDoctors() {
    const searchTerm = document.getElementById('searchInput').value;
    window.location.href = 'patient/find-doctors.html?search=' + encodeURIComponent(searchTerm);
}

// إضافة مستمع لزر Enter في حقل البحث
document.addEventListener('DOMContentLoaded', async function () {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                searchDoctors();
            }
        });
    }
    
    // Add dynamic rendering
    await renderFeaturedSpecialties();
    await renderFeaturedDoctors();
});

async function renderFeaturedSpecialties() {
    const grid = document.getElementById('featuredSpecialtiesGrid');
    if (!grid || typeof clinicDB === 'undefined') return;
    
    let specialties = await clinicDB.getSpecialties();
    if (!specialties || specialties.length === 0) {
        grid.innerHTML = `<div style="grid-column: 1 / -1; text-align: center; color: var(--light-text); padding: 2rem;">${t('no_specialties_available')}</div>`;
        return;
    }
    
    let html = '';
    // Show only first 6 if many
    specialties.slice(0, 6).forEach(spec => {
        // Handle both old string format and new obj format
        const name = typeof spec === 'string' ? spec : spec.name;
        const icon = typeof spec === 'string' || !spec.icon ? 'fa-user-md' : spec.icon;
        
        html += `
            <div class="specialty-card" onclick="filterBySpecialty('${name}')">
                <div class="specialty-icon"><i class="fa-solid ${icon}"></i></div>
                <h3>${t(name)}</h3>
            </div>
        `;
    });
    grid.innerHTML = html;
}

async function renderFeaturedDoctors() {
    const grid = document.getElementById('featuredDoctorsGrid');
    if (!grid || typeof clinicDB === 'undefined') return;
    
    const allDoctors = await clinicDB.getUsers('doctor');
    if (!allDoctors || allDoctors.length === 0) {
        grid.innerHTML = `<div style="grid-column: 1 / -1; text-align: center; color: var(--light-text); padding: 2rem;">${t('no_doctors_available')}</div>`;
        return;
    }
    
    let html = '';
    // Show top 4
    allDoctors.slice(0, 4).forEach(doc => {
        const rating = doc.rating || 5;
        const count = doc.ratingCount || 0;
        let starsHtml = '';
        for(let i=1; i<=5; i++) {
            if(i <= Math.round(rating)) starsHtml += '<i class="fa-solid fa-star"></i>';
            else starsHtml += '<i class="fa-regular fa-star"></i>';
        }

        html += `
            <div class="doctor-card" onclick="viewDoctor('${doc.id}')">
                <div class="doctor-image">
                    ${doc.image ? `<img src="${doc.image}" alt="${t('doctor_prefix')} ${doc.name}" style="width:100%; height:100%; object-fit:cover; border-radius:50%; margin: 0;">` : `<i class="fa-solid fa-user-doctor"></i>`}
                </div>
                <div class="doctor-info">
                    <h3 class="doctor-name">${t('doctor_prefix')} ${doc.name}</h3>
                    <p class="doctor-specialty">${t(doc.specialty) || t('general_practice')}</p>
                    <div class="doctor-rating">
                        ${starsHtml}
                        <span>(${count})</span>
                    </div>
                    <p class="doctor-price">${doc.price || 200} ${t('currency')}</p>
                    <button class="btn btn-primary btn-block" onclick="event.stopPropagation(); window.location.href='patient/doctor-profile.html?id=${doc.id}#profileBookingForm'">
                        <i class="fa-solid fa-calendar-check"></i> ${t('book_appointment')}
                    </button>
                </div>
            </div>
        `;
    });
    grid.innerHTML = html;
}

function filterBySpecialty(specialty) {
    window.location.href = 'patient/find-doctors.html?specialty=' + encodeURIComponent(specialty);
}

function viewDoctor(doctorId) {
    window.location.href = 'patient/doctor-profile.html?id=' + doctorId;
}
