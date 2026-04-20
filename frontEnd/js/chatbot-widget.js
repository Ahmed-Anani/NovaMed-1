(function () {

    // =========================================================
    //  قاموس الأعراض -> كلمات مفتاحية للمطابقة مع التخصصات
    // =========================================================
    const SYMPTOM_KEYWORDS = [
        { keywords: ['صداع', 'دوخة', 'دوار', 'معدة', 'بطن', 'غثيان', 'قيء', 'حموضة', 'قولون', 'إسهال', 'إمساك', 'ضغط', 'سكر', 'سكري', 'كبد', 'كلى', 'بول', 'تعب', 'إرهاق', 'حرارة', 'سخونة', 'التهاب'], specialtyHints: ['باطنة', 'الباطنة', 'طب باطني', 'باطني'] },
        { keywords: ['أسنان', 'اسنان', 'ضرس', 'أضراس', 'اضراس', 'لثة', 'لثه', 'عصب سن', 'حشو', 'تقويم', 'زراعة أسنان', 'سن مكسور'], specialtyHints: ['أسنان', 'اسنان', 'طب الأسنان', 'الأسنان'] },
        { keywords: ['عظم', 'عظام', 'مفصل', 'مفاصل', 'ركبة', 'ركبه', 'ظهر', 'عمود فقري', 'كسر', 'غضروف', 'روماتيزم', 'التهاب مفاصل'], specialtyHints: ['عظام', 'طب العظام', 'العظام', 'عظم'] },
        { keywords: ['جلد', 'بشرة', 'بشره', 'شعر', 'حب شباب', 'حبوب', 'تساقط', 'حساسية جلد', 'تصبغ', 'ليزر', 'ثآليل', 'قشرة', 'صدفية'], specialtyHints: ['جلدية', 'الجلدية', 'جلد', 'الجلد'] },
        { keywords: ['طفل', 'أطفال', 'اطفال', 'رضيع', 'مولود', 'تطعيم', 'حضانة', 'نمو الطفل', 'رضاعة'], specialtyHints: ['أطفال', 'طب الأطفال', 'الأطفال', 'اطفال'] },
        { keywords: ['نساء', 'نسائية', 'حمل', 'ولادة', 'دورة', 'رحم', 'مبيض', 'تكيس', 'عقم', 'توليد', 'مشيمة'], specialtyHints: ['نساء', 'النساء', 'نسائية', 'نساء وتوليد', 'النساء والتوليد'] },
        { keywords: ['قلب', 'ضغط الدم', 'شرايين', 'أوردة', 'نبض', 'ذبحة', 'جلطة قلبية', 'رجفان'], specialtyHints: ['قلب', 'الأوعية', 'قلب وأوعية', 'القلب'] },
        { keywords: ['عيون', 'عين', 'بصر', 'نظر', 'نظارة', 'ماء أبيض', 'ماء أزرق', 'شبكية', 'ضعف بصر'], specialtyHints: ['عيون', 'العيون', 'طب العيون', 'عين'] },
        { keywords: ['أنف', 'أذن', 'حلق', 'حنجرة', 'لوز', 'جيوب أنفية', 'سمع', 'أذن طنين'], specialtyHints: ['أنف وأذن وحنجرة', 'الأنف والأذن والحنجرة', 'أذن', 'أنف'] },
        { keywords: ['نفسية', 'اكتئاب', 'قلق', 'توتر', 'وسواس', 'نوم', 'أرق', 'ضغوط نفسية'], specialtyHints: ['نفسية', 'الطب النفسي', 'النفسية', 'نفسي'] },
        { keywords: ['مسالك', 'كلى', 'كلية', 'كلوي', 'حصوة', 'بروستاتا', 'التهاب المسالك'], specialtyHints: ['مسالك', 'المسالك البولية', 'كلى', 'كلوي'] },
        { keywords: ['غدة درقية', 'غدة', 'هرمونات', 'سمنة', 'نحافة', 'غدة كظرية'], specialtyHints: ['الغدد', 'غدد صماء', 'الغدد الصماء'] },
    ];

    // =========================================================
    //  دالة المطابقة: تجد التخصص المناسب من DB
    // =========================================================
    function findMatchingSpecialty(text, dbSpecialties) {
        const lowerText = text.toLowerCase();

        for (const rule of SYMPTOM_KEYWORDS) {
            const symptomMatched = rule.keywords.some(k => lowerText.includes(k));
            if (!symptomMatched) continue;

            // ابحث عن تخصص في DB يطابق أحد التلميحات
            const matched = dbSpecialties.find(spec => {
                const specName = (spec.name || spec).toLowerCase();
                return rule.specialtyHints.some(hint => specName.includes(hint) || hint.includes(specName));
            });

            if (matched) return matched;
        }
        return null;
    }

    // =========================================================
    //  دالة مساعدة: بناء بطاقة طبيب داخل الشات
    // =========================================================
    function buildDoctorCard(doctor, isLoggedIn, isPatientPage) {
        const profileBase = isPatientPage ? '' : 'patient/';
        const bookingLink = `${profileBase}find-doctors.html`;
        const btnHTML = isLoggedIn
            ? `<button class="chatbot-book-btn" data-docid="${doctor.id}" data-docname="${doctor.name}">
                   <i class="fa-solid fa-calendar-plus"></i> احجز الآن
               </button>`
            : `<a href="${profileBase}find-doctors.html" class="chatbot-link-btn">
                   <i class="fa-solid fa-calendar-plus"></i> احجز
               </a>`;

        return `
        <div class="chatbot-doctor-card" style="border:1px solid var(--border-color,#e5e7eb); border-radius:12px; padding:10px 12px; margin:6px 0; background:var(--card-bg,#fff); display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
            <div style="width:42px; height:42px; border-radius:50%; background:linear-gradient(135deg,#667eea,#764ba2); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
                <i class="fa-solid fa-user-doctor" style="color:#fff; font-size:18px;"></i>
            </div>
            <div style="flex:1; min-width:0;">
                <div style="font-weight:700; font-size:14px; color:var(--text-primary,#1a1a1a);">د. ${doctor.name}</div>
                <div style="font-size:12px; color:var(--text-secondary,#6b7280);">${doctor.specialty || ''}</div>
                ${doctor.price ? `<div style="font-size:12px; color:#10b981; font-weight:600;">${doctor.price} ج.م للكشف</div>` : ''}
            </div>
            ${btnHTML}
        </div>`;
    }

    // =========================================================
    //  الوظيفة الرئيسية
    // =========================================================
    function initChatbot() {
        if (document.getElementById('chatbotToggler')) return;

        // Font Awesome
        if (!document.querySelector('link[href*="font-awesome"]')) {
            const fa = document.createElement('link');
            fa.rel = 'stylesheet';
            fa.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css';
            document.head.appendChild(fa);
        }

        // CSS
        const isPatient = window.location.href.includes('/patient/');
        const cssPath = isPatient ? '../css/chatbot-widget.css' : 'css/chatbot-widget.css';
        if (!document.querySelector('link[href*="chatbot-widget.css"]')) {
            const cssLink = document.createElement('link');
            cssLink.rel = 'stylesheet';
            cssLink.href = cssPath;
            document.head.appendChild(cssLink);
        }

        // تأكد من وجود clinicDB - يُقرأ ديناميكياً عند كل استخدام
        function getDB() {
            if (window.clinicDB) return window.clinicDB;
            return {
                getSpecialties: () => JSON.parse(localStorage.getItem('clinic_specialties') || '[]'),
                getUsers: (role) => {
                    const users = JSON.parse(localStorage.getItem('clinic_users') || '[]');
                    return role ? users.filter(u => u.role === role) : users;
                },
                getCurrentUser: () => JSON.parse(localStorage.getItem('clinic_current_user') || 'null'),
                bookAppointment: (data) => {
                    const appointments = JSON.parse(localStorage.getItem('clinic_appointments') || '[]');
                    const newAppt = { 
                        id: Date.now().toString(36) + Math.random().toString(36).substr(2), 
                        status: 'pending', 
                        dateCreated: new Date().toISOString(), 
                        ...data 
                    };
                    appointments.push(newAppt);
                    localStorage.setItem('clinic_appointments', JSON.stringify(appointments));
                    return { success: true, appointment: newAppt };
                },
                getAppointments: (type, id) => {
                    const apps = JSON.parse(localStorage.getItem('clinic_appointments') || '[]');
                    if (type === 'patient') return apps.filter(a => a.patientId === id);
                    if (type === 'doctor') return apps.filter(a => a.doctorId === id);
                    return apps;
                }
            };
        }

        // بناء HTML الشات بوت
        const chatbotHTML = `
            <button class="chatbot-toggler" id="chatbotToggler">
                <i class="fa-solid fa-robot"></i>
                <i class="fa-solid fa-times"></i>
            </button>
            <div class="chatbot-container" id="chatbotContainer">
                <div class="chat-header">
                    <div class="bot-avatar"><i class="fa-solid fa-robot"></i></div>
                    <div class="header-info">
                        <h3>المساعد الطبي الذكي</h3>
                        <p>متصل الآن</p>
                    </div>
                    <button class="close-btn" id="closeChatbot"><i class="fa-solid fa-chevron-down"></i></button>
                </div>
                <div class="chat-body" id="chatBody">
                    <div class="message bot-msg">
                        <div class="avatar"><i class="fa-solid fa-robot"></i></div>
                        <div class="msg-content">أهلاً بك في Nova Med! 👋<br>أخبرني بالأعراض التي تشعر بها وسأرشدك لأقرب طبيب متاح.</div>
                    </div>
                    <div class="message bot-msg" id="initialReplies">
                        <div class="avatar" style="visibility:hidden;"></div>
                        <div class="msg-content" style="background:transparent;padding:0;border:none;">
                            <div class="quick-replies" id="quickRepliesContainer">
                                <span style="color:var(--text-secondary,#888);font-size:13px;">جاري تحميل التخصصات...</span>
                            </div>
                        </div>
                    </div>
                    <div class="message bot-msg" id="typingIndicatorContainer" style="display:none;">
                        <div class="avatar"><i class="fa-solid fa-robot"></i></div>
                        <div class="typing-indicator active">
                            <div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>
                        </div>
                    </div>
                </div>
                <div class="chat-input-area">
                    <input type="text" id="chatInput" placeholder="اكتب أعراضك أو سؤالك..." autocomplete="off">
                    <button class="send-btn" id="sendBtn" disabled><i class="fa-solid fa-paper-plane"></i></button>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', chatbotHTML);

        // مراجع العناصر
        const toggler    = document.getElementById('chatbotToggler');
        const container  = document.getElementById('chatbotContainer');
        const closeBtn   = document.getElementById('closeChatbot');
        const input      = document.getElementById('chatInput');
        const sendBtn    = document.getElementById('sendBtn');
        const chatBody   = document.getElementById('chatBody');
        const typingInd  = document.getElementById('typingIndicatorContainer');
        const initialRep = document.getElementById('initialReplies');
        const quickRepContainer = document.getElementById('quickRepliesContainer');

        // ---- تحميل التخصصات وبناء الأزرار ----
        async function loadInitialButtons() {
            const specialties = await getDB().getSpecialties();
            if (!specialties || specialties.length === 0) {
                quickRepContainer.innerHTML = `<span style="color:var(--text-secondary,#888);font-size:13px;">اكتب أعراضك وسأساعدك 😊</span>`;
                return;
            }
            // عرض أول 5 تخصصات كأزرار سريعة
            const shown = specialties.slice(0, 5);
            quickRepContainer.innerHTML = shown.map(s =>
                `<button class="quick-reply-btn" data-reply="أريد طبيب ${s.name}">${s.name}</button>`
            ).join('');
        }
        loadInitialButtons();

        // ---- أحداث الفتح/الإغلاق ----
        toggler.addEventListener('click', () => {
            document.body.classList.toggle('show-chatbot');
            if (document.body.classList.contains('show-chatbot')) {
                setTimeout(() => input.focus(), 300);
            }
        });
        closeBtn.addEventListener('click', () => document.body.classList.remove('show-chatbot'));

        // ---- إدخال المستخدم ----
        input.addEventListener('input', () => sendBtn.disabled = input.value.trim() === '');
        input.addEventListener('keypress', e => { if (e.key === 'Enter' && input.value.trim()) handleMsg(input.value.trim()); });
        sendBtn.addEventListener('click', () => { if (input.value.trim()) handleMsg(input.value.trim()); });
        document.addEventListener('click', e => {
            if (e.target.classList.contains('quick-reply-btn')) {
                handleMsg(e.target.getAttribute('data-reply'));
            }
            // زر الحجز السريع من بطاقة الطبيب
            if (e.target.closest('.chatbot-book-btn')) {
                const btn = e.target.closest('.chatbot-book-btn');
                startBookingFlow(btn.dataset.docid, btn.dataset.docname);
            }
        });

        // =========================================================
        //  منطق المحادثة
        // =========================================================
        let conversationState = {
            step: 'symptoms',          // symptoms | confirm_specialty | show_doctors | booking_date | booking_time
            matchedSpecialty: null,
            selectedDoctorId: null,
            selectedDoctorName: null,
            bookingDate: null,
        };

        function handleMsg(msg) {
            if (initialRep) initialRep.style.display = 'none';
            appendMsg(msg, 'user', false);
            input.value = '';
            sendBtn.disabled = true;
            typingInd.style.display = 'flex';
            chatBody.scrollTop = chatBody.scrollHeight;

            setTimeout(async () => {
                typingInd.style.display = 'none';
                await processMessage(msg);
            }, 800 + Math.random() * 700);
        }

        async function processMessage(msg) {
            const text = msg.toLowerCase();

            // --- طوارئ ---
            if (text.includes('نزيف') || text.includes('إغماء') || text.includes('غياب وعي') || text.includes('صعوبة تنفس')) {
                appendMsg('<strong style="color:#ef4444;">⚠️ تحذير:</strong> هذه الأعراض تستوجب الذهاب لأقرب طوارئ أو الاتصال بالإسعاف <strong>123</strong> فوراً!', 'bot');
                conversationState.step = 'symptoms';
                return;
            }

            switch (conversationState.step) {

                case 'symptoms':
                    await handleSymptomsStep(text, msg);
                    break;

                case 'confirm_specialty':
                    await handleConfirmStep(text);
                    break;

                case 'view_profile':
                    await handleProfileStep(text, msg);
                    break;

                case 'booking_date':
                    await handleBookingDateStep(text, msg);
                    break;

                case 'booking_time':
                    await handleBookingTimeStep(text, msg);
                    break;

                default:
                    await handleSymptomsStep(text, msg);
            }
        }

        // --- خطوة: تحليل الأعراض ---
        async function handleSymptomsStep(text, originalMsg) {
            // حالة خاصة: المستخدم طلب تخصصاً مباشرة من الأزرار
            if (originalMsg.startsWith('أريد طبيب ')) {
                const specialtyName = originalMsg.replace('أريد طبيب ', '').trim();
                const specialties = await getDB().getSpecialties();
                const spec = specialties.find(s => s.name === specialtyName);
                if (spec) {
                    conversationState.matchedSpecialty = spec;
                    await showDoctorsForSpecialty(spec);
                    return;
                }
            }

            const specialties = await getDB().getSpecialties();

            if (specialties.length === 0) {
                appendMsg('عذراً، لا تتوفر تخصصات مسجّلة في النظام حالياً. يرجى التواصل مع الإدارة.', 'bot');
                return;
            }

            const matched = findMatchingSpecialty(text, specialties);

            if (matched) {
                conversationState.matchedSpecialty = matched;
                conversationState.step = 'confirm_specialty';
                const allDoctors = await getDB().getUsers('doctor');
                const doctors = allDoctors.filter(d =>
                    (d.specialty || '').toLowerCase().includes((matched.name || matched).toLowerCase()) ||
                    (matched.name || matched).toLowerCase().includes((d.specialty || '').toLowerCase())
                );
                const docCount = doctors.length;
                appendMsg(`بناءً على ما ذكرته، يبدو أنك تحتاج <b>${matched.name}</b>. 🏥<br>
                    لدينا <b>${docCount}</b> طبيب في هذا التخصص.<br>
                    <div class="quick-replies">
                        <button class="quick-reply-btn" data-reply="نعم، أرني الأطباء">عرض الأطباء المتاحين ✅</button>
                        <button class="quick-reply-btn" data-reply="لا، غيّر التخصص">تخصص آخر 🔄</button>
                    </div>`, 'bot');
            } else {
                // لم يتعرف على التخصص - اعرض التخصصات المتاحة
                const specList = specialties.map(s => `<button class="quick-reply-btn" data-reply="أريد طبيب ${s.name}">${s.name}</button>`).join('');
                appendMsg(`لم أتعرف على التخصص المناسب لهذه الأعراض تحديداً. 🤔<br>اختر من التخصصات المتاحة لدينا:<br><div class="quick-replies">${specList}</div>`, 'bot');
            }
        }

        // --- خطوة: تأكيد التخصص ---
        async function handleConfirmStep(text) {
            if (text.includes('نعم') || text.includes('أرني') || text.includes('عرض')) {
                await showDoctorsForSpecialty(conversationState.matchedSpecialty);
            } else if (text.includes('لا') || text.includes('غيّر') || text.includes('تخصص آخر')) {
                conversationState.step = 'symptoms';
                conversationState.matchedSpecialty = null;
                const specialties = await getDB().getSpecialties();
                const specList = specialties.map(s => `<button class="quick-reply-btn" data-reply="أريد طبيب ${s.name}">${s.name}</button>`).join('');
                appendMsg(`حسناً! اختر التخصص الذي يناسبك:<br><div class="quick-replies">${specList}</div>`, 'bot');
            } else {
                appendMsg('الرجاء اختيار إجابة من الأزرار أعلاه.', 'bot');
            }
        }

        // --- عرض الأطباء لتخصص معين ---
        async function showDoctorsForSpecialty(specialty) {
            conversationState.step = 'symptoms'; // reset بعد العرض

            const allDoctors = await getDB().getUsers('doctor');
            const specNameLower = (specialty.name || specialty).toLowerCase();
            const doctors = allDoctors.filter(d => {
                const docSpec = (d.specialty || '').toLowerCase();
                return docSpec.includes(specNameLower) || specNameLower.includes(docSpec);
            });

            if (doctors.length === 0) {
                const profileBase = isPatient ? '' : 'patient/';
                appendMsg(`لا يوجد أطباء مسجّلون في تخصص <b>${specialty.name}</b> حالياً. 😔<br>
                    <a href="${profileBase}find-doctors.html" style="display:inline-block;margin-top:8px;padding:7px 14px;background:var(--primary-color,#667eea);color:#fff;text-decoration:none;border-radius:50px;font-size:13px;">
                        <i class="fa-solid fa-search"></i> تصفح كل الأطباء
                    </a>`, 'bot');
                return;
            }

            const currentUser = await getDB().getCurrentUser();
            const cardsHTML = doctors.map(d => buildDoctorCard(d, !!currentUser, isPatient)).join('');
            const profileBase = isPatient ? '' : 'patient/';

            appendMsg(`إليك أطباء <b>${specialty.name}</b> المتاحين لدينا: 👨‍⚕️<br>${cardsHTML}
                <div style="margin-top:10px;">
                    <a href="${profileBase}find-doctors.html?specialty=${encodeURIComponent(specialty.name)}" style="font-size:12px;color:var(--primary-color,#667eea);text-decoration:none;">
                        <i class="fa-solid fa-arrow-left"></i> عرض الكل في صفحة الأطباء
                    </a>
                </div>`, 'bot');

            if (!currentUser) {
                const loginBase = isPatient ? '../' : '';
                appendMsg(`🔐 لحجز موعد مباشرة من هنا يرجى <a href="${loginBase}login.html" style="color:var(--primary-color,#667eea);font-weight:bold;">تسجيل الدخول</a> أولاً.`, 'bot');
            }
        }

        // --- Helper Functions for Booking ---
        function generateTimeSlots(start, end) {
            const slots = [];
            let [startH, startM] = start.split(':').map(Number);
            let [endH, endM] = end.split(':').map(Number);
            
            let currentMins = startH * 60 + startM;
            let endMins = endH * 60 + endM;
            
            while (currentMins < endMins) {
                let h = Math.floor(currentMins / 60);
                let m = (currentMins % 60).toString().padStart(2, '0');
                
                let hours = parseInt(h);
                const amPm = hours >= 12 ? 'مساءً' : 'صباحاً';
                const displayHours = hours % 12 || 12;
                const displayTime = `${displayHours}:${m} ${Math.floor(hours) === 12 && m === '00' ? 'ظهراً' : amPm}`;
                
                slots.push(displayTime);
                currentMins += 30;
            }
            return slots;
        }

        async function getDoctorById(id) {
            const doctors = await getDB().getUsers('doctor');
            return doctors.find(d => d.id === id);
        }

        // --- بدء تدفق الحجز (عند الضغط على زر احجز الآن) ---
        async function startBookingFlow(doctorId, doctorName) {
            const user = await getDB().getCurrentUser();
            if (!user) {
                const loginBase = isPatient ? '../' : '';
                appendMsg(`🔐 يرجى <a href="${loginBase}login.html" style="color:var(--primary-color,#667eea);font-weight:bold;">تسجيل الدخول</a> أولاً لحجز موعد.`, 'bot');
                return;
            }

            const doctor = await getDoctorById(doctorId);
            if (!doctor) {
                appendMsg('عذراً، لم نتمكن من العثور على بيانات هذا الطبيب.', 'bot');
                return;
            }

            conversationState.step = 'view_profile';
            conversationState.selectedDoctorId = doctorId;
            conversationState.selectedDoctorName = doctorName;
            conversationState.selectedDoctor = doctor;

            const profileHTML = `
                <div style="background:var(--input-bg,#f8fafc); border-radius:12px; padding:15px; margin-top:10px; border:1px solid var(--border-color,#e2e8f0);">
                    <div style="display:flex; align-items:center; gap:12px; margin-bottom:12px;">
                        <div style="width:50px; height:50px; border-radius:50%; background:linear-gradient(135deg,#667eea,#764ba2); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
                            <i class="fa-solid fa-user-md" style="color:#fff; font-size:24px;"></i>
                        </div>
                        <div>
                            <div style="font-weight:700; font-size:16px;">د. ${doctor.name}</div>
                            <div style="font-size:13px; color:var(--primary-color); font-weight:600;">${doctor.specialty}</div>
                        </div>
                    </div>
                    <div style="font-size:13px; line-height:1.6; color:var(--text-primary);">
                        ${doctor.degree ? `<p>🎓 <b>الدرجة العلمية:</b> ${doctor.degree}</p>` : ''}
                        ${doctor.experience ? `<p>⏳ <b>الخبرة:</b> ${doctor.experience} سنوات</p>` : ''}
                        ${doctor.price ? `<p>💰 <b>سعر الكشف:</b> ${doctor.price} ج.م</p>` : ''}
                        ${doctor.bio ? `<p style="margin-top:8px; padding-top:8px; border-top:1px dashed #cbd5e1;">${doctor.bio}</p>` : ''}
                    </div>
                    <div style="margin-top:12px; font-size:12px; color:var(--text-secondary);">
                        📅 <b>أيام العمل:</b> ${(doctor.availableDays || []).join(' ، ')}
                    </div>
                </div>
                <div class="quick-replies" style="margin-top:10px;">
                    <button class="quick-reply-btn" data-reply="تأكيد ومتابعة الحجز">تأكيد ومتابعة الحجز ✅</button>
                    <button class="quick-reply-btn" data-reply="تراجع">تراجع ↩️</button>
                </div>
            `;

            appendMsg(`إليك تفاصيل البروفايل للدكتور <b>${doctorName}</b>:<br>${profileHTML}`, 'bot');
        }

        // --- خطوة: تأكيد البروفايل والبدء في اختيار التاريخ ---
        async function handleProfileStep(text, originalMsg) {
            if (originalMsg === 'تأكيد ومتابعة الحجز') {
                const doctor = conversationState.selectedDoctor;
                conversationState.step = 'booking_date';

                const today = new Date();
                const dates = [];
                for (let i = 1; i <= 14; i++) {
                    const d = new Date(today);
                    d.setDate(today.getDate() + i);
                    const weekdayAr = d.toLocaleDateString('ar-EG', { weekday: 'long' });
                    
                    if (doctor.availableDays && doctor.availableDays.includes(weekdayAr)) {
                        const iso = d.toISOString().split('T')[0];
                        const formatted = d.toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
                        dates.push({ iso, formatted });
                    }
                }

                if (dates.length === 0) {
                    appendMsg('عذراً، لا توجد مواعيد متاحة لهذا الطبيب في الأيام القريبة.', 'bot');
                    conversationState.step = 'symptoms';
                    return;
                }

                const datesHTML = dates.map(d =>
                    `<button class="quick-reply-btn" data-reply="تاريخ:${d.iso}:${d.formatted}">${d.formatted}</button>`
                ).join('');

                appendMsg(`ممتاز! اختر التاريخ المناسب للموعد: 📅<br><div class="quick-replies">${datesHTML}</div>`, 'bot');
            } else if (originalMsg === 'تراجع') {
                conversationState.step = 'symptoms';
                appendMsg('حسناً، يمكنك إخباري بأعراض أخرى أو اختيار طبيب آخر.', 'bot');
            } else {
                appendMsg('من فضلك اختر أحد الخيارات المتاحة (تأكيد أو تراجع).', 'bot');
            }
        }

        // --- خطوة: اختيار التاريخ ---
        async function handleBookingDateStep(text, originalMsg) {
            if (originalMsg.startsWith('تاريخ:')) {
                const parts = originalMsg.split(':');
                const selectedDate = parts[1];
                conversationState.bookingDate = selectedDate;
                const displayDate = parts.slice(2).join(':');

                const cachedDoc = conversationState.selectedDoctor;
                const doctor = cachedDoc ? cachedDoc : await getDoctorById(conversationState.selectedDoctorId);
                const startTime = doctor.workStartTime || '09:00';
                const endTime = doctor.workEndTime || '17:00';
                
                // Get potential slots
                let times = generateTimeSlots(startTime, endTime);
                
                // Filter out already booked slots
                const appts = await getDB().getAppointments('doctor', doctor.id);
                // We map matching properly with displayTime
                const bookedAppointments = appts.filter(app => app.date === selectedDate && app.status !== 'cancelled' && app.status !== 'completed');
                
                const bookedTimes = bookedAppointments.map(app => app.time);
                const availableTimes = times.filter(t => !bookedTimes.includes(t));

                if (availableTimes.length === 0) {
                    appendMsg(`عذراً، جميع المواعيد في يوم <b>${displayDate}</b> محجوزة مسبقاً. يرجى اختيار تاريخ آخر.`, 'bot');
                    conversationState.step = 'booking_date';
                    // Re-show dates
                    handleProfileStep('تأكيد ومتابعة الحجز', 'تأكيد ومتابعة الحجز');
                    return;
                }

                conversationState.step = 'booking_time';
                const timesHTML = availableTimes.map(t =>
                    `<button class="quick-reply-btn" data-reply="وقت:${t}">${t}</button>`
                ).join('') + `<button class="quick-reply-btn" data-reply="رجوع للتواريخ">رجوع ↩️</button>`;
                
                appendMsg(`تاريخ الحجز: <b>${displayDate}</b> ✅<br>الآن اختر الوقت المناسب:<br><div class="quick-replies">${timesHTML}</div>`, 'bot');
            } else {
                appendMsg('من فضلك اختر التاريخ من الأزرار أعلاه.', 'bot');
            }
        }

        // --- خطوة: اختيار الوقت وإتمام الحجز ---
        async function handleBookingTimeStep(text, originalMsg) {
            if (originalMsg === 'رجوع للتواريخ') {
                conversationState.step = 'booking_date';
                handleProfileStep('تأكيد ومتابعة الحجز', 'تأكيد ومتابعة الحجز');
                return;
            }

            if (!originalMsg.startsWith('وقت:')) {
                appendMsg('من فضلك اختر الوقت من الأزرار أعلاه.', 'bot');
                return;
            }

            const time = originalMsg.replace('وقت:', '');
            const user = await getDB().getCurrentUser();

            if (!user) {
                appendMsg('انتهت الجلسة. يرجى تسجيل الدخول مجدداً.', 'bot');
                conversationState.step = 'symptoms';
                return;
            }

            // الحجز الفعلي في قاعدة البيانات
            const cachedDoc = conversationState.selectedDoctor;
            const doctor = cachedDoc ? cachedDoc : await getDoctorById(conversationState.selectedDoctorId);
            const bookingData = {
                patientId: user.id,
                patientName: user.name,
                doctorId: conversationState.selectedDoctorId,
                doctorName: conversationState.selectedDoctorName,
                specialty: doctor ? doctor.specialty : '',
                date: conversationState.bookingDate,
                time: time,
                status: 'pending', // التأكيد على الحالة
                source: 'chatbot'
            };

            const result = await getDB().bookAppointment(bookingData);

            if (result.success || result) {
                appendMsg(`
                    <div style="text-align:center; padding:10px 0;">
                        <div style="font-size:36px; margin-bottom:8px;">🎉</div>
                        <div style="color:#10b981; font-size:16px; font-weight:700;">تم تأكيد الحجز بنجاح!</div>
                    </div>
                    <div style="background:var(--input-bg,#f8fafc); border-radius:10px; padding:12px; margin-top:8px; font-size:14px; line-height:2;">
                        👤 <b>المريض:</b> ${user.name}<br>
                        👨‍⚕️ <b>الطبيب:</b> د. ${conversationState.selectedDoctorName}<br>
                        📅 <b>التاريخ:</b> ${conversationState.bookingDate}<br>
                        🕐 <b>الوقت:</b> ${time}<br>
                        📌 <b>الحالة:</b> <span style="color:#f59e0b;">قيد المراجعة</span>
                    </div>
                    <div style="margin-top:10px; font-size:12px; color:var(--text-secondary,#6b7280);">يمكنك متابعة موعدك من صفحة "مواعيدي".</div>
                `, 'bot');
            } else {
                appendMsg('حدث خطأ أثناء الحجز. يرجى المحاولة مرة أخرى أو التوجه لصفحة الأطباء.', 'bot');
            }

            // إعادة تعيين الحالة
            conversationState = {
                step: 'symptoms',
                matchedSpecialty: null,
                selectedDoctorId: null,
                selectedDoctorName: null,
                selectedDoctor: null,
                bookingDate: null,
            };
        }

        // =========================================================
        //  إلحاق رسالة بمنطقة المحادثة
        // =========================================================
        function appendMsg(text, sender, isHTML = true) {
            const div = document.createElement('div');
            div.className = `message ${sender}-msg`;
            const icon = sender === 'bot' ? 'robot' : 'user';
            div.innerHTML = `<div class="avatar"><i class="fa-solid fa-${icon}"></i></div><div class="msg-content">${isHTML ? text : text.replace(/</g, "&lt;")}</div>`;
            chatBody.insertBefore(div, typingInd);
            chatBody.scrollTop = chatBody.scrollHeight;
        }
    }

    // =========================================================
    //  تشغيل عند تحميل الصفحة
    // =========================================================
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initChatbot);
    } else {
        initChatbot();
    }
})();
