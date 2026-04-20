let currentUser = null;
let doctors = [];
let filteredDoctors = [];

// Initialize Page Data
async function initDoctorsPage() {
    // Get Current User without forcing redirect
    currentUser = await clinicDB.getCurrentUser();
    if (currentUser && currentUser.name) {
        const nameElement = document.getElementById('patientName');
        if (nameElement) nameElement.textContent = currentUser.name;
    }

    // Fetch Doctors from DB
    doctors = await clinicDB.getUsers('doctor');

    // Fallback Mock Data if no doctors are in DB (just in case init failed)
    if (doctors.length === 0) {
        console.warn("No doctors found in DB. Did seed data run?");
    }

    filteredDoctors = [...doctors];
}

// Will be called in window.onload instead of directly to allow `await`

// عرض الأطباء
function displayDoctors() {
    const grid = document.getElementById('doctorsGrid');
    const countSpan = document.getElementById('doctorsCount');

    countSpan.textContent = filteredDoctors.length;

    if (filteredDoctors.length === 0) {
        grid.innerHTML = `
            <div class="no-results">
                <i>🔍</i>
                <h3>${t('no_results')}</h3>
                <p>${t('no_results_subtitle')}</p>
                <button class="btn btn-primary" onclick="clearFilters()">${t('clear_all')}</button>
            </div>
        `;
        return;
    }

    let html = '';

    filteredDoctors.forEach(doctor => {
        html += `
            <div class="doctor-card" onclick="viewDoctor('${doctor.id}')">
                <div class="doctor-image">
                    ${doctor.image ? `<img src="${doctor.image}" alt="Dr. ${doctor.name}" style="width:100%; height:100%; object-fit:cover; border-radius:50%; margin: 0;">` : `<i class="fa-solid fa-user-doctor"></i>`}
                </div>
                <div class="doctor-info">
                    <h3 class="doctor-name">${t('doctor_prefix')} ${doctor.name}</h3>
                    <p class="doctor-specialty">${t(doctor.specialty)}</p>
                    <p class="doctor-bio">${doctor.bio || t('no_description')}</p>
                    
                    <div class="doctor-details">
                        <div class="detail-item">
                            <div class="detail-label">${t('experience')}</div>
                            <div class="detail-value">${doctor.experience || 0}+ ${t('experience_years')}</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">${t('price')}</div>
                            <div class="detail-value price">${doctor.price || 200} ${t('currency')}</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">${t('rating')}</div>
                            <div class="doctor-rating">
                                <i class="fa-solid fa-star"></i> ${doctor.rating ? doctor.rating.toFixed(1) : '4.5'}
                                <span class="rating-count">(${doctor.ratingCount || 12})</span>
                            </div>
                        </div>
                    </div>
                    
                    <button class="btn-book" onclick="event.stopPropagation(); bookDoctor('${doctor.id}')">
                        <i class="fa-solid fa-calendar-plus"></i> ${t('book_appointment')}
                    </button>
                </div>
            </div>
        `;
    });

    grid.innerHTML = html;
}

// فلترة الأطباء
function filterDoctors() {
    const searchName = document.getElementById('searchName').value.toLowerCase();
    const specialty = document.getElementById('specialtyFilter').value;
    const minPrice = document.getElementById('minPrice').value;
    const maxPrice = document.getElementById('maxPrice').value;
    const rating = document.querySelector('input[name="rating"]:checked')?.value;

    filteredDoctors = doctors.filter(doctor => {
        // فلترة بالاسم
        if (searchName && !doctor.name.toLowerCase().includes(searchName)) {
            return false;
        }

        // فلترة بالتخصص
        if (specialty && doctor.specialty !== specialty) {
            return false;
        }

        // فلترة بالسعر
        if (minPrice && doctor.price < parseInt(minPrice)) {
            return false;
        }
        if (maxPrice && doctor.price > parseInt(maxPrice)) {
            return false;
        }

        // فلترة بالتقييم
        if (rating && doctor.rating < parseInt(rating)) {
            return false;
        }

        return true;
    });

    // تطبيق الترتيب
    const sortBy = document.getElementById('sortBy').value;

    if (sortBy === 'priceAsc') {
        filteredDoctors.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'priceDesc') {
        filteredDoctors.sort((a, b) => b.price - a.price);
    } else {
        filteredDoctors.sort((a, b) => a.name.localeCompare(b.name));
    }

    displayDoctors();
}

// قاموس المرادفات للتخصصات الطبية للبحث المتقدم
const specialtySynonyms = {
    'طب العظام': ['عظم', 'عظام', 'مفاصل', 'غضروف', 'كسر', 'كسور', 'عمود فقري', 'روماتيزم', 'عظمة', 'عظمه', 'ركبة', 'ركبه'],
    'الجلدية': ['جلد', 'بشرة', 'بشره', 'شعر', 'ليزر', 'تجميل', 'حب شباب', 'تصبغات', 'حساسية', 'حساسيه', 'جلدية', 'جلدي', 'جلدیه'],
    'طب الأطفال': ['طفل', 'أطفال', 'اطفال', 'رضيع', 'رضع', 'حديثي الولادة', 'تطعيم', 'نمو', 'ولادة', 'ولاده'],
    'النساء': ['نساء', 'نسائية', 'نسائيه', 'توليد', 'حمل', 'ولادة', 'ولاده', 'عقم', 'دورة', 'دوره', 'تكيس'],
    'طب الأسنان': ['سن', 'أسنان', 'اسنان', 'ضرس', 'اضراس', 'عصب', 'حشو', 'تقويم', 'لثة', 'لثه', 'زراعة', 'زراعه', 'سنة', 'سنه'],
    'الباطنة': ['باطنة', 'باطنه', 'باطني', 'معدة', 'معده', 'قولون', 'كبد', 'سكر', 'ضغط', 'غدد', 'هضمي', 'هضمية', 'هضميه']
};

// البحث السريع المتقدم
function quickSearch() {
    const searchTerm = document.getElementById('quickSearch').value.toLowerCase().trim();

    if (!searchTerm) {
        // إعادة الفلاتر لوضعها الطبيعي
        document.getElementById('searchName').value = '';
        document.getElementById('specialtyFilter').value = '';
        filterDoctors();
        return;
    }

    // البحث عن مرادفات للتخصص
    let matchedSpecialty = '';
    for (const [specialty, synonyms] of Object.entries(specialtySynonyms)) {
        if (specialty.includes(searchTerm) || synonyms.some(synonym => synonym.includes(searchTerm) || searchTerm.includes(synonym))) {
            matchedSpecialty = specialty;
            break;
        }
    }

    // تطبيق البحث الشامل
    filteredDoctors = doctors.filter(doctor => {
        const nameMatch = doctor.name.toLowerCase().includes(searchTerm);
        const specialtyMatch = doctor.specialty === matchedSpecialty || doctor.specialty.includes(searchTerm);
        const bioMatch = doctor.bio && typeof doctor.bio === 'string' ? doctor.bio.toLowerCase().includes(searchTerm) : false;

        return nameMatch || specialtyMatch || bioMatch;
    });

    // تطبيق فلاتر السعر والتقييم الحالية (إن وجدت)
    const minPrice = document.getElementById('minPrice').value;
    const maxPrice = document.getElementById('maxPrice').value;
    const rating = document.querySelector('input[name="rating"]:checked')?.value;

    filteredDoctors = filteredDoctors.filter(doctor => {
        if (minPrice && doctor.price < parseInt(minPrice)) return false;
        if (maxPrice && doctor.price > parseInt(maxPrice)) return false;
        if (rating && doctor.rating < parseInt(rating)) return false;
        return true;
    });

    // تطبيق الترتيب
    const sortBy = document.getElementById('sortBy').value;
    if (sortBy === 'priceAsc') {
        filteredDoctors.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'priceDesc') {
        filteredDoctors.sort((a, b) => b.price - a.price);
    } else {
        filteredDoctors.sort((a, b) => a.name.localeCompare(b.name));
    }

    displayDoctors();
}

// إضافة مستمع لزر Enter في حقل البحث السريع
document.getElementById('quickSearch').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        quickSearch();
    }
});

// مسح الفلاتر
function clearFilters() {
    document.getElementById('searchName').value = '';
    document.getElementById('specialtyFilter').value = '';
    document.getElementById('minPrice').value = '';
    document.getElementById('maxPrice').value = '';
    document.getElementById('quickSearch').value = '';
    document.querySelector('input[name="rating"][value=""]').checked = true;

    filterDoctors();
}

// عرض ملف الطبيب
function viewDoctor(doctorId) {
    window.location.href = `doctor-profile.html?id=${doctorId}`;
}

// حجز موعد - توجيه لصفحة الطبيب بدلاً من النافذة المنبثقة
function bookDoctor(doctorId) {
    window.location.href = `doctor-profile.html?id=${doctorId}#profileBookingForm`;
}

// إضافة مستمعي الأحداث
document.getElementById('searchName').addEventListener('input', filterDoctors);
document.getElementById('specialtyFilter').addEventListener('change', filterDoctors);
document.getElementById('minPrice').addEventListener('input', filterDoctors);
document.getElementById('maxPrice').addEventListener('input', filterDoctors);
document.querySelectorAll('input[name="rating"]').forEach(radio => {
    radio.addEventListener('change', filterDoctors);
});
document.getElementById('sortBy').addEventListener('change', filterDoctors);

// تحميل خيارات التخصصات ديناميكياً من قاعدة البيانات
async function loadSpecialtyOptions(selectedValue = '') {
    const select = document.getElementById('specialtyFilter');
    if (!select) return;

    // الحفاظ على الخيار الأول (كل التخصصات)
    select.innerHTML = `<option value="">${t('all_specialties')}</option>`;

    // جمع التخصصات الفريدة من الأطباء
    const specialtiesFromDoctors = [...new Set(doctors.map(d => d.specialty).filter(Boolean))];

    // إضافة التخصصات من الـ DB إن وجدت
    let dbSpecialties = [];
    if (typeof clinicDB !== 'undefined' && clinicDB.getSpecialties) {
        const specs = await clinicDB.getSpecialties();
        dbSpecialties = specs.map(s => typeof s === 'string' ? s : s.name).filter(Boolean);
    }

    // دمج القائمتين وإزالة المكرر
    const allSpecialties = [...new Set([...dbSpecialties, ...specialtiesFromDoctors])];

    allSpecialties.forEach(spec => {
        const option = document.createElement('option');
        option.value = spec;
        option.textContent = spec;
        if (spec === selectedValue) option.selected = true;
        select.appendChild(option);
    });
}

// عرض الأطباء ومعالجة معلمات الرابط عند تحميل الصفحة
window.onload = async () => {
    await initDoctorsPage();
    
    const urlParams = new URLSearchParams(window.location.search);
    const searchParam = urlParams.get('search');
    const specialtyParam = urlParams.get('specialty');

    if (searchParam) {
        // تحميل خيارات التخصص أولاً
        await loadSpecialtyOptions();
        // فك تشفير النص وتعيينه حقل البحث السريع لتشغيل بحث المرادفات
        const decodedSearch = decodeURIComponent(searchParam);
        document.getElementById('quickSearch').value = decodedSearch;
        quickSearch();
    } else if (specialtyParam) {
        const decodedSpecialty = decodeURIComponent(specialtyParam);
        // تحميل الخيارات مع تحديد التخصص المطلوب مسبقاً
        await loadSpecialtyOptions(decodedSpecialty);
        filterDoctors();

        // تمييز التخصص المفلتر بشكل واضح مع Scroll للأعلى
        document.getElementById('specialtyFilter').focus();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
        await loadSpecialtyOptions();
        displayDoctors();
    }
};
