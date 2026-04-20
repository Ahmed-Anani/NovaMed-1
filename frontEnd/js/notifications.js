// notifications.js - Automated notification UI handling

async function initNotifications() {
    const user = await clinicDB.getCurrentUser();
    if (!user) return;

    // 1. Create the styles for notifications
    const style = document.createElement('style');
    style.innerHTML = `
        .notification-bell-container {
            position: relative;
            cursor: pointer;
            width: 40px;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            background: rgba(43, 108, 176, 0.05);
            transition: all 0.3s ease;
            z-index: 900;
            margin-left: 1rem; /* Push bell away from hamburger */
        }
        .notification-bell-container:hover {
            background: rgba(43, 108, 176, 0.1);
            transform: translateY(-2px);
        }
        .notification-bell {
            font-size: 1.2rem;
            color: var(--primary-color);
        }
        .notification-badge {
            position: absolute;
            top: 2px;
            right: 2px;
            background: #e53e3e;
            color: white;
            border-radius: 50%;
            width: 18px;
            height: 18px;
            font-size: 0.65rem;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            border: 2px solid var(--white);
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
            animation: pulse-badge 2s infinite;
            z-index: 901;
        }
        @keyframes pulse-badge {
            0% { transform: scale(1); }
            50% { transform: scale(1.15); }
            100% { transform: scale(1); }
        }
        .notification-dropdown {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            width: 100%;
            height: 100%;
            background: #ffffff;
            z-index: 2000;
            display: none;
            flex-direction: column;
            overflow: hidden;
            border: none;
            transform-origin: center;
            transition: all 0.3s ease;
        }
        /* Desktop override */
        @media (min-width: 993px) {
            .notification-dropdown {
                position: absolute;
                top: 55px;
                right: 0;
                left: auto;
                bottom: auto;
                width: 380px;
                height: 550px;
                max-width: 380px;
                border-radius: 20px;
                box-shadow: 0 15px 35px rgba(0,0,0,0.2);
                border: 1px solid rgba(0,0,0,0.05);
            }
            .notification-header {
                border-radius: 20px 20px 0 0;
            }
            .close-notif-btn { display: none; }
        }
        .notification-dropdown.active {
            display: flex;
            animation: grow-dropdown 0.3s ease;
        }
        @keyframes grow-dropdown {
            from { opacity: 0; transform: scale(0.95) translateY(-10px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .notification-header {
            padding: 1rem 1.2rem;
            background: linear-gradient(135deg, var(--primary-color, #1a365d) 0%, #2b6cb0 100%);
            color: white;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-radius: 20px 20px 0 0;
        }
        .notification-header h3 {
            margin: 0;
            font-size: 1.1rem;
            font-weight: 700;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .header-actions {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .close-notif-btn {
            background: transparent;
            border: none;
            color: white;
            font-size: 1.4rem;
            cursor: pointer;
            padding: 5px;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: transform 0.2s;
        }
        .close-notif-btn:hover { transform: scale(1.1); }
        .notification-header .btn {
            background: rgba(255,255,255,0.15);
            color: white;
            border: 1px solid rgba(255,255,255,0.2);
            padding: 5px 12px;
            border-radius: 20px;
            font-size: 0.78rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
        }
        .notification-header .btn:hover { background: rgba(255,255,255,0.3); }
        .notification-list {
            flex: 1;
            overflow-y: auto;
            background: #ffffff;
        }
        .notification-list::-webkit-scrollbar { width: 4px; }
        .notification-list::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .notification-list::-webkit-scrollbar-track { background: transparent; }

        .notification-empty {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 0.8rem;
            padding: 3rem 1rem;
            color: #94a3b8;
            font-size: 0.9rem;
        }
        .notification-empty i { font-size: 2.5rem; opacity: 0.4; }
        
        .notification-item {
            padding: 1rem 1.2rem;
            border-bottom: 1px solid rgba(0,0,0,0.05);
            transition: background 0.2s;
            cursor: pointer;
            display: flex;
            gap: 0.9rem;
            align-items: flex-start;
        }
        .notification-item:last-child { border-bottom: none; }
        .notification-item:hover { background: #f8fafc; }
        .notification-item.unread {
            background: linear-gradient(90deg, #f0f9ff 0%, transparent 100%);
            border-right: 3px solid #3b82f6;
        }
        
        .notif-icon-circle {
            width: 42px;
            height: 42px;
            min-width: 42px;
            border-radius: 14px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.1rem;
        }
        .notif-info { background: #e0f2fe; color: #0369a1; }
        .notif-success { background: #dcfce7; color: #15803d; }
        .notif-danger { background: #fee2e2; color: #b91c1c; }
        .notif-warning { background: #fef3c7; color: #b45309; }

        .notif-content { flex: 1; min-width: 0; }
        .notif-content h4 {
            margin: 0 0 0.25rem 0;
            font-size: 0.92rem;
            font-weight: 700;
            color: #1e293b;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .notif-content p {
            margin: 0;
            font-size: 0.83rem;
            color: #64748b;
            line-height: 1.5;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
        }
        .notif-content .time {
            font-size: 0.72rem;
            color: #94a3b8;
            margin-top: 0.5rem;
            display: flex;
            align-items: center;
            gap: 4px;
        }
    `;
    document.head.appendChild(style);

    // 2. Find the right container to inject bell
    const mobileNavbar = document.querySelector('.mobile-navbar');
    const dashboardHeader = document.querySelector('.dashboard-header');

    // Pick the right container: mobile-navbar on small screens, dashboard-header on desktop
    const targetContainer = mobileNavbar || dashboardHeader;

    if (targetContainer) {
        const bellContainer = document.createElement('div');
        bellContainer.className = 'notification-bell-container';
        bellContainer.innerHTML = `
            <i class="fa-solid fa-bell notification-bell"></i>
            <span class="notification-badge" id="notifBadge" style="display:none">0</span>
        `;
        
        // Insert bell: if mobile-navbar, put it between logo and hamburger; otherwise append
        if (mobileNavbar) {
            const menuToggle = mobileNavbar.querySelector('.menu-toggle');
            mobileNavbar.insertBefore(bellContainer, menuToggle);
        } else {
            targetContainer.appendChild(bellContainer);
        }

        // Create Dropdown separately in body for full-screen reliability
        const dropdown = document.createElement('div');
        dropdown.id = 'notifDropdown';
        dropdown.className = 'notification-dropdown';
        dropdown.innerHTML = `
            <div class="notification-header">
                <h3><i class="fa-solid fa-bell"></i> ${t('notifications')}</h3>
                <div class="header-actions">
                    <button class="btn btn-sm" onclick="markAllRead(event)">${t('mark_all_read')}</button>
                    <button class="close-notif-btn" onclick="toggleDropdown(event)"><i class="fa-solid fa-xmark"></i></button>
                </div>
            </div>
            <div class="notification-list" id="notifList">
                <div class="notification-empty">
                    <i class="fa-solid fa-bell-slash"></i>
                    <span>${t('no_notifications')}</span>
                </div>
            </div>
        `;
        document.body.appendChild(dropdown);

        // Add toggle helper
        window.toggleDropdown = (e) => {
            if (e) e.stopPropagation();
            dropdown.classList.toggle('active');
            if (dropdown.classList.contains('active')) {
                updateNotificationsUI();
                if (window.innerWidth <= 992) {
                    document.body.style.overflow = 'hidden';
                }
            } else {
                document.body.style.overflow = '';
            }
        };

        const bell = bellContainer; // Use the whole container for clicking
        bell.addEventListener('click', (e) => toggleDropdown(e));

        document.addEventListener('click', (e) => {
            if (dropdown.classList.contains('active') && !dropdown.contains(e.target)) {
                dropdown.classList.remove('active');
                document.body.style.overflow = '';
            }
        });

        dropdown.addEventListener('click', (e) => e.stopPropagation());

        // Initial fetch
        updateNotificationsUI();
        
        // Polling for new notifications every 30 seconds
        setInterval(updateNotificationsUI, 30000);
    }
}

async function updateNotificationsUI() {
    const notifications = await clinicDB.getNotifications();
    const badge = document.getElementById('notifBadge');
    const list = document.getElementById('notifList');
    
    const unreadCount = notifications.filter(n => !n.isRead).length;
    
    if (unreadCount > 0) {
        badge.textContent = unreadCount;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }

    if (notifications.length === 0) {
        list.innerHTML = `
            <div class="notification-empty">
                <i class="fa-solid fa-bell-slash"></i>
                <span>لا توجد إشعارات</span>
            </div>
        `;
        return;
    }

    list.innerHTML = notifications.map(n => {
        let icon = 'fa-info-circle';
        if (n.type === 'success') icon = 'fa-check-circle';
        else if (n.type === 'danger') icon = 'fa-times-circle';
        else if (n.type === 'warning') icon = 'fa-exclamation-triangle';
        
        return `
            <div class="notification-item ${n.isRead ? '' : 'unread'}" onclick="markAsRead('${n.id}')">
                <div class="notif-icon-circle notif-${n.type || 'info'}">
                    <i class="fa-solid ${icon}"></i>
                </div>
                <div class="notif-content">
                    <h4>${n.title}</h4>
                    <p>${n.message}</p>
                    <span class="time"><i class="fa-regular fa-clock"></i> ${formatRelativeTime(n.createdAt)}</span>
                </div>
            </div>
        `;
    }).join('');
}

async function markAsRead(id) {
    await clinicDB.markNotificationRead(id);
    updateNotificationsUI();
}

async function markAllRead(e) {
    e.preventDefault();
    await clinicDB.markNotificationRead('all');
    updateNotificationsUI();
}

function formatRelativeTime(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return t('now');
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return t('minutes_ago').replace('{n}', diffInMinutes);
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return t('hours_ago').replace('{n}', diffInHours);
    return date.toLocaleDateString(document.documentElement.lang === 'ar' ? 'ar-EG' : 'en-US');
}

// Start
document.addEventListener('DOMContentLoaded', initNotifications);
