import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { notificationService } from '../../services/documentService';

export default function NotificationBell() {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    const fetchNotifications = async () => {
        try {
            const data = await notificationService.getAll();
            const notifs = data.notifications || data || [];
            setNotifications(Array.isArray(notifs) ? notifs : []);
            const count = data.unread ?? data.unread_count ?? notifs.filter((n) => !n.is_read).length;
            setUnreadCount(count);
        } catch {
            // silent
        }
    };

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleMarkAllRead = async () => {
        try {
            await notificationService.markAllRead();
            setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
            setUnreadCount(0);
        } catch {
            // silent
        }
    };

    const handleClick = async (notif) => {
        if (!notif.is_read) {
            try {
                await notificationService.markRead(notif.id);
                setNotifications((prev) =>
                    prev.map((n) => (n.id === notif.id ? { ...n, is_read: 1 } : n))
                );
                setUnreadCount((c) => Math.max(0, c - 1));
            } catch {
                // silent
            }
        }
    };

    const formatTime = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        const now = new Date();
        const diffMs = now - d;
        const diffMin = Math.floor(diffMs / 60000);
        if (diffMin < 1) return "A l'instant";
        if (diffMin < 60) return `Il y a ${diffMin} min`;
        const diffH = Math.floor(diffMin / 60);
        if (diffH < 24) return `Il y a ${diffH}h`;
        const diffD = Math.floor(diffH / 24);
        return `Il y a ${diffD}j`;
    };

    return (
        <div className="notif-bell-wrapper" ref={ref}>
            <button className="notif-bell-btn" onClick={() => setOpen(!open)} title="Notifications">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {unreadCount > 0 && <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
            </button>

            {open && (
                <div className="notif-dropdown">
                    <div className="notif-dropdown-header">
                        <strong>Notifications</strong>
                        {unreadCount > 0 && (
                            <button className="btn-ghost btn-xs" onClick={handleMarkAllRead}>
                                Tout marquer lu
                            </button>
                        )}
                    </div>
                    <div className="notif-dropdown-list">
                        {notifications.length === 0 ? (
                            <div className="notif-empty">Aucune notification</div>
                        ) : (
                            notifications.slice(0, 15).map((notif) => (
                                <div
                                    key={notif.id}
                                    className={`notif-item ${!notif.is_read ? 'notif-unread' : ''}`}
                                    onClick={() => handleClick(notif)}
                                >
                                    <div className="notif-message">{notif.message}</div>
                                    <div className="notif-time">{formatTime(notif.created_at)}</div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
