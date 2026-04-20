// theme.js - Global Theme & Translation Engine

const dictionary = {
    // English Translations
    "en": {
        // General
        "toggle_theme": "Toggle Dark Mode",
        "switch_lang": "En",
        "logout": "Logout",
        "home": "Home",
        "home_title": "Home - Nova Med | Nova Medical Center",
        "login_title": "Login - Nova Med | Nova Medical Center",
        "signup_title": "Sign Up - Nova Med | Nova Medical Center",
        "copyright": "All Rights Reserved © 2025 - Nova Med | Nova Medical Center",
        // Admin Dashboard
        "admin_dashboard": "Admin Dashboard",
        "doctors_management": "Doctors Management",
        "patients_management": "Patients Management",
        "appointments_management": "Appointments Management",
        "specialties": "Specialties",
        "reports": "Reports & Stats",
        "total_doctors": "Total Doctors",
        "total_patients": "Total Patients",
        "today_appointments": "Today's Appointments",
        "monthly_revenue": "Monthly Revenue",
        "recent_appointments": "Recent Appointments",
        "view_all": "View All",
        // System Actions
        "add_doctor": "Add New Doctor",
        "add_specialty": "Add Specialty",
        "search_placeholder": "Search...",
        "status_confirmed": "Confirmed",
        "status_pending": "Pending",
        "status_cancelled": "Cancelled",
        "status_completed": "Completed",
        "status_active": "Active",
        "action_view": "View",
        "action_edit": "Edit",
        "action_delete": "Delete",
        "action_confirm": "Confirm",
        "action_reject": "Reject",
        "save": "Save",
        "cancel": "Cancel",
        "accept": "Accept",
        // Tables & Data
        "name": "Name",
        "full_name": "Full Name",
        "specialty": "Specialty",
        "date": "Date",
        "time": "Time",
        "status": "Status",
        "actions": "Actions",
        "email": "Email",
        "phone": "Phone",
        "price": "Price",
        "degree": "Degree",
        "experience": "Experience",
        "rating": "Rating",
        "bio": "Bio / Description",
        "working_days": "Working Days",
        "working_hours": "Working Hours",
        // Index Page
        "find_doctors": "Find Doctors",
        "my_appointments": "My Appointments",
        "login": "Login",
        "signup": "Sign Up",
        "hero_title": "Your True Health Care Start Here",
        "hero_subtitle": "Book your appointment with the best doctors easily using our seamless platform.",
        "book_now": "Book Appointment Now",
        "our_services": "Our Services & Specialties",
        "featured_doctors": "Top Doctors",
        "learn_more": "Learn More",
        // Auth Pages
        "welcome_back": "Welcome Back!",
        "auth_welcome_text": "Welcome to Nova Medical Center - advanced health care with the highest standards. Sign in for a seamless experience.",
        "auth_signup_welcome": "Join the largest advanced medical network. Book appointments, consult doctors, and track your health easily.",
        "new_account_title": "Create New Account",
        "signup_subtitle": "Welcome! Please fill in the following details to create your account.",
        "login_subtitle": "Glad to see you again!",
        "social_divider": "Or via Email",
        "email_placeholder": "Enter your email",
        "password": "Password",
        "confirm_password": "Confirm Password",
        "password_placeholder": "Enter password",
        "remember_me": "Remember Me",
        "forgot_password": "Forgot Password?",
        "no_account": "Don't have an account?",
        "already_have_account": "Already have an account?",
        "create_account_now": "Create New Account",
        "login_now": "Login Now",
        "google_login": "Google",
        "reset_password_title": "Reset Password",
        "reset_password_desc": "Enter your email and we'll send you a recovery code.",
        "send_code": "Send Code",
        "enter_code_placeholder": "Enter 6-digit code",
        "new_password_placeholder": "New Password",
        "change_password": "Change Password",
        // Patient Dashboard
        "patient_dashboard": "Patient Dashboard",
        "upcoming_appointments": "Upcoming",
        "completed_appointments": "Completed",
        "cancelled_appointments": "Cancelled",
        "book_new_appointment": "Book New",
        "profile_settings": "Profile Settings",
        "medical_history": "Medical History",
        "notes": "Notes",
        "doctor_profile": "Doctor Profile",
        "book_consultation": "Book Consultation",
        "available_slots": "Available Slots",
        "booking_details": "Booking Details",
        "patient_address": "Address",
        "confirm_booking": "Confirm Booking",
        "notes_to_doctor": "Notes to Doctor (Optional)",
        "no_appointments_found": "No appointments found at the moment",
        "exam_completed": "Examination Completed",
        // Filters & Search
        "search_by_name": "Search by doctor name...",
        "filter": "Advanced Search",
        "all_specialties": "All Specialties",
        "clear_all": "Clear All",
        "min_price": "From",
        "max_price": "To",
        "sort_by": "Sort By",
        "sort_name": "Name",
        "sort_price_asc": "Price: Low to High",
        "sort_price_desc": "Price: High to Low",
        "results_count": "Doctors Available",
        // Doctor Dashboard
        "doctor_dashboard": "Doctor Dashboard",
        "start_exam": "Start Exam",
        "today_schedule": "Today's Schedule",
        "total_consultations": "Total Consultations",
        "new_patients": "Waiting Patients",
        "welcome_doctor": "Welcome Dr.",
        "doctor_prefix": "Dr.",
        "no_results": "No results found",
        "no_results_subtitle": "No doctors found matching your research criteria",
        "no_description": "No description available",
        "currency": "EGP",
        "experience_years": "years",
        "book_appointment": "Book Appointment",
        "reschedule": "Reschedule",
        "action_rate": "Rate & Review",
        "reschedule_confirm": "Your current appointment will be cancelled and you will be redirected to choose a new time. Do you agree?",
        "submit_rating": "Submit Rating",
        "sending": "Sending...",
        "rating_success": "Thank you! Your rating has been submitted successfully.",
        "error_generic": "An error occurred, please try again.",
        "loading_doctor_data": "Loading doctor data...",
        "doctor_not_found": "Sorry, we couldn't find the requested doctor.",
        "back_to_list": "Back to Doctors List",
        "practical_experience": "Practical Experience",
        "treated_patients": "Treated Patients",
        "about_doctor": "About Doctor",
        "base_price_label": "Base Consultation Fee",
        "select_date_first": "Please select a date first to see available slots",
        "doctor_not_available_on": "Sorry, the doctor is not available on",
        "booked_slot_title": "This slot is already booked",
        "am": "AM",
        "pm": "PM",
        "noon": "Noon",
        "login_required_booking": "You must login as a patient first to complete booking.",
        "patients_only_booking": "Sorry, booking is available for patients only.",
        "select_time_first": "Please choose a time slot first.",
        "booking_confirmed_header": "Appointment Confirmed!",
        "booking_confirmed_msg": "Welcome {name}, your booking with Dr. {doctor} on {date} at {time} is confirmed. We will reach out on {phone} shortly.",
        "full_name_label": "Full Name",
        "full_name_placeholder": "Enter your full name",
        "phone_placeholder": "01xxxxxxxxx",
        "address_placeholder": "City - Area - Street",
        "sun": "Sunday",
        "mon": "Monday",
        "tue": "Tuesday",
        "wed": "Wednesday",
        "thu": "Thursday",
        "fri": "Friday",
        "sat": "Saturday",
        "orthopedic": "Orthopedic",
        "pediatrics": "Pediatrics",
        "dermatology": "Dermatology",
        "dentistry": "Dentistry",
        "internal_medicine": "Internal Medicine",
        "cardiology": "Cardiology",
        "ophthalmology": "Ophthalmology",
        "ent": "ENT",
        "gynecology": "Gynecology",
        "general_practice": "General Practice",
        "عظام": "Orthopedic",
        "أطفال": "Pediatrics",
        "الجلدية": "Dermatology",
        "أسنان": "Dentistry",
        "باطنة": "Internal Medicine",
        "قلب": "Cardiology",
        "عيون": "Ophthalmology",
        "أنف وأذن وحنجرة": "ENT",
        "نسا وتوليد": "Gynecology",
        "تخصص عام": "General Practice",
        "no_specialties_available": "No specialties available at the moment",
        "no_doctors_available": "No doctors available at the moment",
        "start_exam_confirm": "Are you sure you want to start the examination for patient: {name} and complete the appointment?",
        "exam_started_msg": "Examination started and completed for patient: {name}",
        "status_updated_error": "An error occurred while updating appointment status.",
        "confirm_success": "Appointment confirmed successfully.",
        "confirm_error": "An error occurred while confirming the appointment.",
        "reject_confirm": "Are you sure you want to cancel/reject this appointment?",
        "reject_success": "Appointment cancelled and removed from active list.",
        "reject_error": "An error occurred while cancelling the appointment.",
        "active": "Active",
        "blocked": "Blocked",
        "completed": "Completed",
        "cancelled": "Cancelled",
        "week_1": "Week 1",
        "week_2": "Week 2",
        "week_3": "Week 3",
        "week_4": "Week 4",
        "last_7_days": "Last 7 Days",
        "no_recent_appointments": "No recent appointments",
        "no_doctors_registered": "No doctors registered",
        "no_patients_registered": "No patients registered",
        "no_appointments": "No appointments",
        "no_specialties_registered": "No specialties registered",
        "no_matching_results": "No matching results",
        "delete_doctor_confirm": "Are you sure you want to delete this doctor?",
        "block_patient_confirm": "Are you sure you want to block this patient?",
        "delete_specialty_confirm": "Are you sure you want to delete this specialty?",
        "delete_success": "Deleted successfully",
        "delete_error": "Deletion failed",
        "confirm_appointment_simple": "Confirm appointment?",
        "reject_appointment_simple": "Reject/Cancel appointment?",
        "add_doctor_success": "Doctor added successfully",
        "update_doctor_success": "Doctor data updated successfully",
        "update_doctor_error": "Failed to update doctor data",
        "add_specialty_success": "Specialty added successfully",
        "select_specialty_prompt": "Select specialty...",
        "select_work_day_error": "Please select at least one work day.",
        "notifications": "Notifications",
        "mark_all_read": "Mark all as read",
        "no_notifications": "No notifications",
        "now": "Now",
        "minutes_ago": " {n}m ago",
        "hours_ago": " {n}h ago"
    },
    // Arabic Translations (Default)
    "ar": {
        // General
        "toggle_theme": "تبديل المظهر",
        "switch_lang": "En",
        "logout": "تسجيل الخروج",
        "home": "الرئيسية",
        "home_title": "الرئيسية - Nova Med | مركز نوفا الطبي",
        "login_title": "تسجيل الدخول - Nova Med | مركز نوفا الطبي",
        "signup_title": "إنشاء حساب - Nova Med | مركز نوفا الطبي",
        "copyright": "جميع الحقوق محفوظة © 2025 - Nova Med | مركز نوفا الطبي",
        // Admin Dashboard
        "admin_dashboard": "لوحة التحكم",
        "doctors_management": "إدارة الأطباء",
        "patients_management": "إدارة المرضى",
        "appointments_management": "إدارة الحجوزات",
        "specialties": "التخصصات",
        "reports": "التقارير والإحصائيات",
        "total_doctors": "إجمالي الأطباء",
        "total_patients": "إجمالي المرضى",
        "today_appointments": "حجوزات اليوم",
        "monthly_revenue": "إيرادات الشهر",
        "recent_appointments": "آخر الحجوزات",
        "view_all": "عرض الكل",
        // System Actions
        "add_doctor": "إضافة طبيب جديد",
        "add_specialty": "إضافة تخصص",
        "search_placeholder": "البحث...",
        "status_confirmed": "مؤكد",
        "status_pending": "قيد الانتظار",
        "status_cancelled": "ملغي",
        "status_completed": "مكتمل",
        "status_active": "نشط",
        "action_view": "عرض",
        "action_edit": "تعديل",
        "action_delete": "حذف",
        "action_confirm": "تأكيد",
        "action_reject": "رفض",
        "save": "حفظ",
        "cancel": "إلغاء",
        "accept": "قبول",
        // Tables & Data
        "name": "الاسم",
        "full_name": "الاسم الكامل",
        "specialty": "التخصص",
        "date": "التاريخ",
        "time": "الوقت",
        "status": "الحالة",
        "actions": "الإجراءات",
        "email": "البريد الإلكتروني",
        "phone": "رقم الهاتف",
        "price": "سعر الكشف",
        "degree": "الدرجة العلمية",
        "experience": "الخبرة",
        "rating": "التقييم",
        "bio": "الوصف / السيرة الذاتية",
        "working_days": "أيام العمل",
        "working_hours": "ساعات العمل",
        // Index Page
        "find_doctors": "البحث عن طبيب",
        "my_appointments": "حجوزاتي",
        "login": "دخول",
        "signup": "إنشاء حساب",
        "hero_title": "رعايتك الصحية الحقيقية تبدأ من هنا",
        "hero_subtitle": "احجز موعدك مع أفضل الأطباء بسهولة وسرعة من خلال منصتنا المتكاملة.",
        "book_now": "احجز موعدك الآن",
        "our_services": "خدماتنا وتخصصاتنا",
        "featured_doctors": "نخبة الأطباء",
        "learn_more": "اعرف المزيد",
        // Auth Pages
        "welcome_back": "مرحباً بعودتك!",
        "auth_welcome_text": "مرحباً بك في مركز نوفا الطبي - رعاية صحية متكاملة بأعلى المعايير. سجّل دخولك لتجربة رعاية صحية سلسة ومميزة.",
        "auth_signup_welcome": "انضم إلى أكبر شبكة طبية متطورة. احجز مواعيدك، استشر الأطباء، وتابع حالتك الصحية بكل سهولة وموثوقية.",
        "new_account_title": "إنشاء حساب جديد",
        "signup_subtitle": "أهلاً بك! يرجى ملء البيانات التالية لإنشاء حسابك",
        "login_subtitle": "سعداء برؤيتك مجدداً!",
        "social_divider": "أو عبر البريد الإلكتروني",
        "email_placeholder": "أدخل بريدك الإلكتروني",
        "password": "كلمة المرور",
        "confirm_password": "تأكيد المرور",
        "password_placeholder": "أدخل كلمة المرور",
        "remember_me": "تذكرني",
        "forgot_password": "نسيت كلمة المرور؟",
        "no_account": "ليس لديك حساب؟",
        "already_have_account": "لديك حساب بالفعل؟",
        "create_account_now": "إنشاء حساب جديد",
        "login_now": "تسجيل الدخول",
        "google_login": "جوجل",
        "reset_password_title": "استعادة كلمة المرور",
        "reset_password_desc": "أدخل بريدك الإلكتروني وسنقوم بإنشاء كود استرجاع لك.",
        "send_code": "إرسال الكود",
        "enter_code_placeholder": "رمز التأكيد (6 أرقام)",
        "new_password_placeholder": "كلمة المرور الجديدة",
        "change_password": "تغيير كلمة المرور",
        // Patient Dashboard
        "patient_dashboard": "لوحة تحكم المريض",
        "upcoming_appointments": "المواعيد القادمة",
        "completed_appointments": "المواعيد السابقة",
        "cancelled_appointments": "المواعيد الملغاة",
        "book_new_appointment": "حجز موعد",
        "profile_settings": "إعدادات الحساب",
        "medical_history": "التاريخ الطبي",
        "notes": "ملاحظات",
        "doctor_profile": "الملف الشخصي للطبيب",
        "book_consultation": "حجز استشارة",
        "available_slots": "المواعيد المتاحة",
        "booking_details": "تفاصيل الحجز",
        "patient_address": "العنوان",
        "confirm_booking": "تأكيد الحجز",
        "notes_to_doctor": "ملاحظات للطبيب (اختياري)",
        "no_appointments_found": "لا توجد مواعيد حالياً",
        "exam_completed": "اكتمل الكشف",
        // Filters & Search
        "search_by_name": "بحث بالاسم",
        "filter": "بحث متقدم",
        "all_specialties": "كل التخصصات",
        "clear_all": "مسح الكل",
        "min_price": "من",
        "max_price": "إلى",
        "sort_by": "ترتيب حسب",
        "sort_name": "الاسم",
        "sort_price_asc": "السعر: من الأقل للأعلى",
        "sort_price_desc": "السعر: من الأعلى للأقل",
        "results_count": "عدد الأطباء المتاحين",
        // Doctor Dashboard
        "doctor_dashboard": "لوحة تحكم الطبيب",
        "start_exam": "بدء الكشف",
        "today_schedule": "جدول اليوم",
        "total_consultations": "إجمالي الكشوفات",
        "new_patients": "مرضى منتظرون",
        "welcome_doctor": "مرحباً د.",
        "doctor_prefix": "د.",
        "no_results": "لا توجد نتائج",
        "no_results_subtitle": "لم نجد أطباء مطابقين لمعايير البحث",
        "no_description": "لا يوجد وصف متاح",
        "currency": "ج.م",
        "experience_years": "سنة",
        "book_appointment": "احجز موعد",
        "reschedule": "جدولة",
        "action_rate": "تقييم",
        "reschedule_confirm": "سيتم إلغاء موعدك الحالي وتوجيهك لاختيار موعد جديد. هل توافق؟",
        "submit_rating": "إرسال التقييم",
        "sending": "جاري الإرسال...",
        "rating_success": "شكراً لك! تم إرسال تقييمك بنجاح.",
        "error_generic": "حدث خطأ ما، يرجى المحاولة مرة أخرى.",
        "loading_doctor_data": "جاري تحميل بيانات الطبيب...",
        "doctor_not_found": "عذراً، لم نتمكن من العثور على الطبيب المطلوب.",
        "back_to_list": "العودة لقائمة الأطباء",
        "practical_experience": "خبرة عملية",
        "treated_patients": "مرضى معالجين",
        "about_doctor": "نبذة عن الطبيب",
        "base_price_label": "سعر الكشف الأساسي",
        "select_date_first": "الرجاء اختيار تاريخ أولاً لعرض المواعيد المتاحة",
        "doctor_not_available_on": "عذراً، الطبيب غير متاح في يوم",
        "booked_slot_title": "هذا الموعد محجوز مسبقاً",
        "am": "صباحاً",
        "pm": "مساءً",
        "noon": "ظهراً",
        "login_required_booking": "يجب تسجيل الدخول كـ مريض أولاً لإتمام عملية الحجز.",
        "patients_only_booking": "عذراً، حجز المواعيد متاح للمرضى فقط.",
        "select_time_first": "الرجاء اختيار وقت من المواعيد المتاحة أولاً.",
        "booking_confirmed_header": "تم تأكيد الحجز!",
        "booking_confirmed_msg": "أهلاً بك {name}، تم تثبيت الحجز بنجاح مع د. {doctor} بتاريخ {date} الساعة {time}. سنتواصل معك على {phone} لتأكيد الحجز.",
        "full_name_label": "الاسم الرباعي",
        "full_name_placeholder": "أدخل اسمك كاملاً",
        "phone_placeholder": "01xxxxxxxxx",
        "address_placeholder": "المحافظة - المنطقة - الشارع",
        "sun": "الأحد",
        "mon": "الاثنين",
        "tue": "الثلاثاء",
        "wed": "الأربعاء",
        "thu": "الخميس",
        "fri": "الجمعة",
        "sat": "السبت",
        "عظام": "عظام",
        "orthopedic": "عظام",
        "أطفال": "أطفال",
        "pediatrics": "أطفال",
        "الجلدية": "الجلدية",
        "dermatology": "الجلدية",
        "أسنان": "أسنان",
        "dentistry": "أسنان",
        "باطنة": "باطنة",
        "internal_medicine": "باطنة",
        "قلب": "قلب",
        "cardiology": "قلب",
        "عيون": "عيون",
        "ophthalmology": "عيون",
        "أنف وأذن وحنجرة": "أنف وأذن وحنجرة",
        "ent": "أنف وأذن وحنجرة",
        "نسا وتوليد": "نسا وتوليد",
        "gynecology": "نسا وتوليد",
        "تخصص عام": "تخصص عام",
        "general_practice": "تخصص عام",
        "no_specialties_available": "لا توجد تخصصات متاحة في الوقت الحالي",
        "no_doctors_available": "لا يوجد أطباء متاحين في الوقت الحالي",
        "start_exam_confirm": "هل أنت متأكد من بدء الكشف للمريض: {name} وإكمال الموعد؟",
        "exam_started_msg": "تم بدء وإكمال الكشف للمريض: {name}",
        "status_updated_error": "حدث خطأ أثناء تحديث حالة الموعد.",
        "confirm_success": "تم تأكيد الموعد بنجاح.",
        "confirm_error": "حدث خطأ أثناء تأكيد الموعد.",
        "reject_confirm": "هل أنت متأكد أنك تريد إلغاء/رفض هذا الموعد؟",
        "reject_success": "تم الإلغاء وحذف الموعد من القائمة الناشطة.",
        "reject_error": "حدث خطأ أثناء إلغاء الموعد.",
        "active": "نشط",
        "blocked": "محظور",
        "completed": "مكتمل",
        "cancelled": "ملغى",
        "week_1": "الأسبوع 1",
        "week_2": "الأسبوع 2",
        "week_3": "الأسبوع 3",
        "week_4": "الأسبوع 4",
        "last_7_days": "آخر 7 أيام",
        "no_recent_appointments": "لا توجد حجوزات حديثة",
        "no_doctors_registered": "لا يوجد أطباء مسجلين",
        "no_patients_registered": "لا يوجد مرضى مسجلين",
        "no_appointments": "لا توجد حجوزات",
        "no_specialties_registered": "لا توجد تخصصات مسجلة",
        "no_matching_results": "لا توجد نتائج مطابقة",
        "delete_doctor_confirm": "هل أنت متأكد من حذف هذا الطبيب؟",
        "block_patient_confirm": "هل أنت متأكد من حظر هذا المريض؟",
        "delete_specialty_confirm": "هل أنت متأكد من حذف هذا التخصص؟",
        "delete_success": "تم التنفيذ بنجاح",
        "delete_error": "فشلت العملية",
        "confirm_appointment_simple": "تأكيد الحجز؟",
        "reject_appointment_simple": "رفض/إلغاء الحجز؟",
        "add_doctor_success": "تم إضافة الطبيب بنجاح",
        "update_doctor_success": "تم تحديث بيانات الطبيب بنجاح",
        "update_doctor_error": "فشل تحديث البيانات",
        "add_specialty_success": "تم إضافة التخصص بنجاح",
        "select_specialty_prompt": "اختر التخصص...",
        "select_work_day_error": "يرجى اختيار يوم عمل واحد على الأقل.",
        "notifications": "الإشعارات",
        "mark_all_read": "تحديد الكل كمقروء",
        "no_notifications": "لا توجد إشعارات",
        "now": "الآن",
        "minutes_ago": "منذ {n} دقيقة",
        "hours_ago": "منذ {n} ساعة"
    }
};

// Initialize Settings From LocalStorage
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initLanguage();
});

function initTheme() {
    const savedTheme = localStorage.getItem('clinic_theme') || 'light';
    setTheme(savedTheme);
}

function initLanguage() {
    const savedLang = localStorage.getItem('clinic_lang') || 'ar';
    setLanguage(savedLang);
}

// Toggle Functions
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
}

function toggleLanguage() {
    const currentLang = document.documentElement.getAttribute('lang') || 'ar';
    const newLang = currentLang === 'ar' ? 'en' : 'ar';
    setLanguage(newLang);
}

// Set Functions
function setTheme(themeName) {
    document.documentElement.setAttribute('data-theme', themeName);
    localStorage.setItem('clinic_theme', themeName);

    // Update Toggle Icon
    const themeIcon = document.getElementById('themeToggleIcon');
    if (themeIcon) {
        themeIcon.className = themeName === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }
}

function setLanguage(langCode) {
    document.documentElement.setAttribute('lang', langCode);
    document.documentElement.setAttribute('dir', langCode === 'ar' ? 'rtl' : 'ltr');
    localStorage.setItem('clinic_lang', langCode);

    // Update Text Elements
    updateUIText(langCode);
}

function updateUIText(langCode) {
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (dictionary[langCode] && dictionary[langCode][key]) {
            // Check if element has child nodes (like an icon) to preserve them
            if (el.children.length > 0) {
                // If it's just a text node inside with an icon, only replace the text node
                for (let node of el.childNodes) {
                    if (node.nodeType === 3 && node.nodeValue.trim() !== '') {
                        node.nodeValue = " " + dictionary[langCode][key];
                        break;
                    }
                }
            } else {
                el.innerText = dictionary[langCode][key];
            }
        }
    });

    // Update placeholders
    const placeholderElements = document.querySelectorAll('[data-i18n-placeholder]');
    placeholderElements.forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (dictionary[langCode] && dictionary[langCode][key]) {
            el.placeholder = dictionary[langCode][key];
        }
    });

    // Update specific placeholders if needed (Fallback)
    const searchInputs = document.querySelectorAll('input[type="text"][placeholder*="البحث"], input[type="text"][placeholder*="Search"]');
    searchInputs.forEach(input => {
        input.placeholder = dictionary[langCode]["search_placeholder"];
    });
}

// Menu Toggle Functions
function toggleMobileMenu() {
    const navMenu = document.querySelector('.nav-menu');
    const navButtons = document.querySelector('.nav-buttons');
    const menuIcon = document.querySelector('.menu-toggle i');
    
    let isActive = false;
    if (navMenu) isActive = navMenu.classList.toggle('active');
    if (navButtons) navButtons.classList.toggle('active');
    
    if (menuIcon) {
        if (isActive) {
            menuIcon.classList.remove('fa-bars');
            menuIcon.classList.add('fa-xmark');
        } else {
            menuIcon.classList.remove('fa-xmark');
            menuIcon.classList.add('fa-bars');
        }
    }
}

function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    if (!sidebar) return;

    if (window.innerWidth <= 992) {
        let overlay = document.querySelector('.sidebar-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'sidebar-overlay';
            overlay.onclick = toggleSidebar;
            document.body.appendChild(overlay);
        }

        sidebar.classList.toggle('active');
        overlay.classList.toggle('active');

        // Prevent body scrolling when sidebar is open on mobile
        if (sidebar.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    } else {
        // Desktop toggle
        sidebar.classList.toggle('collapsed');
    }
}

function getTranslation(key) {
    const lang = document.documentElement.getAttribute('lang') || 'ar';
    return (dictionary[lang] && dictionary[lang][key]) ? dictionary[lang][key] : key;
}

// Export for other scripts
window.t = getTranslation;

