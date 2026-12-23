import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  BadgeCheck,
  Bell,
  Building2,
  Clapperboard,
  Globe2,
  Home,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Share2,
  Tags,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { ApiResponse } from '../types/auth';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  readAt?: string;
  createdAt: string;
}

export function AppLayout({
  children,
  noPadding = false,
}: {
  children: React.ReactNode;
  noPadding?: boolean;
}) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const roles = user?.roles || [];

  const isSuperAdmin = roles.includes('SUPER_ADMIN');
  const isRegionAdmin = roles.includes('REGION_ADMIN');
  const isChapterAdmin = roles.includes('CHAPTER_ADMIN');

  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotif, setShowNotif] = useState(false);
  const [toastNotif, setToastNotif] = useState<NotificationItem | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const loadNotifications = () => {
    api
      .get<ApiResponse<{ unreadCount: number; items: NotificationItem[] }>>('/notifications')
      .then((res) => {
        const items = res.data.data.items;
        setUnreadCount(res.data.data.unreadCount);
        setNotifications(items);
        const latestUnread = items.find((n) => !n.readAt);
        const lastToasted = sessionStorage.getItem('bni_last_toasted_notif');
        if (latestUnread && latestUnread.id !== lastToasted) {
          sessionStorage.setItem('bni_last_toasted_notif', latestUnread.id);
          setToastNotif(latestUnread);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadNotifications();
    setMobileMenuOpen(false);
    const interval = setInterval(loadNotifications, 15000);
    return () => clearInterval(interval);
  }, [location.pathname]);

  useEffect(() => {
    if (!toastNotif) return;
    const timer = setTimeout(() => setToastNotif(null), 5000);
    return () => clearTimeout(timer);
  }, [toastNotif]);

  const markRead = async (id: string) => {
    await api.patch(`/notifications/${id}/read`).catch(() => {});
    loadNotifications();
  };

  const markAllRead = async () => {
    await api.patch('/notifications/read-all').catch(() => {});
    loadNotifications();
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, show: true },
    { to: '/regions', label: 'Regions', icon: Globe2, show: isSuperAdmin || isRegionAdmin },
    { to: '/chapters', label: 'Chapters', icon: Building2, show: isSuperAdmin || isRegionAdmin || isChapterAdmin },
    { to: '/categories', label: 'Categories', icon: Tags, show: isSuperAdmin || isRegionAdmin || isChapterAdmin },
    { to: '/members', label: 'Members & Directory', icon: Users, show: true },
    { to: '/referrals', label: 'Referrals', icon: Share2, show: true },
    { to: '/conversions', label: 'Conversions', icon: BadgeCheck, show: true },
    { to: '/media', label: 'BNI Media', icon: Clapperboard, show: true },
    { to: '/testimonials', label: 'Testimonials', icon: Award, show: true },
    { to: '/announcements', label: 'Announcements', icon: Megaphone, show: true },
    { to: '/profile', label: 'My Profile', icon: UserCircle, show: true },
  ].filter((item) => item.show);

  const renderNotificationDropdown = (alignRight: boolean) =>
    showNotif && (
      <div
        className={`absolute ${
          alignRight ? 'right-0' : 'left-0'
        } z-50 mt-2 w-[calc(100vw-2rem)] max-w-xs rounded-xl border border-slate-200 bg-white p-3 shadow-xl`}
      >
        <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
          <span className="text-xs font-bold text-slate-900">Notifications</span>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="text-[11px] font-semibold text-brand-600 hover:underline"
            >
              Mark all read
            </button>
          )}
        </div>
        <div className="max-h-64 space-y-2 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="py-4 text-center text-xs text-slate-400">No notifications</div>
          ) : (
            notifications.slice(0, 10).map((n) => (
              <div
                key={n.id}
                onClick={() => !n.readAt && markRead(n.id)}
                className={`cursor-pointer rounded-lg p-2 text-xs ${
                  n.readAt ? 'bg-slate-50 text-slate-600' : 'bg-brand-50/60 text-slate-900'
                }`}
              >
                <div className="font-semibold">{n.title}</div>
                <div className="mt-0.5 text-[11px] text-slate-600">{n.message}</div>
              </div>
            ))
          )}
        </div>
      </div>
    );

  const sidebarContent = (
    <>
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-sm font-extrabold text-white shadow-sm ring-1 ring-amber-400/30">
            BNI
          </div>
          <div>
            <div className="text-sm font-extrabold tracking-tight text-white">BNI SADHUM</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              {roles[0]?.replace(/_/g, ' ') || 'Portal'}
            </div>
          </div>
        </div>

        <div className="relative hidden lg:block">
          <button
            onClick={() => setShowNotif(!showNotif)}
            className="relative rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            title="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-extrabold text-slate-950">
                {unreadCount}
              </span>
            )}
          </button>
          {renderNotificationDropdown(false)}
        </div>

        <button
          onClick={() => setMobileMenuOpen(false)}
          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.to || (item.to !== '/dashboard' && location.pathname.startsWith(item.to));
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? 'bg-white/10 font-semibold text-amber-300 ring-1 ring-amber-400/25 shadow-xs'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? 'text-amber-400' : 'text-slate-400'}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 bg-black/20 p-4">
        <Link
          to="/profile"
          onClick={() => setMobileMenuOpen(false)}
          className="mb-3 block rounded-xl p-2 transition hover:bg-white/10"
        >
          <div className="text-sm font-semibold text-white">{user?.fullName}</div>
          <div className="truncate text-xs text-slate-400">{user?.email}</div>
          <div className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-amber-400">
            View My Profile →
          </div>
        </Link>
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="mb-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-400/25 bg-amber-400/10 px-3 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-400/20"
        >
          Public Website
        </Link>
        <button
          onClick={async () => {
            await logout();
            navigate('/login');
          }}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Logout
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-slate-100 via-sky-50/80 to-indigo-100/60 lg:flex-row">
      {/* Auto-Dismiss 5-Second Top Notification Banner */}
      {toastNotif && (
        <div className="fixed left-1/2 top-3 z-50 w-[92%] max-w-md -translate-x-1/2 rounded-2xl border border-amber-400/40 bg-[#0a0f1d]/95 p-3.5 text-white shadow-2xl backdrop-blur-md">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
              <Bell className="h-4 w-4" />
            </div>
            <button
              type="button"
              onClick={() => {
                markRead(toastNotif.id);
                setToastNotif(null);
                navigate('/referrals');
              }}
              className="flex-1 text-left"
            >
              <div className="text-xs font-extrabold text-amber-300">{toastNotif.title}</div>
              <div className="mt-0.5 text-[11px] leading-snug text-slate-200">
                {toastNotif.message}
              </div>
            </button>
            <button
              type="button"
              onClick={() => setToastNotif(null)}
              className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              aria-label="Close notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-amber-500/20 bg-gradient-to-r from-[#0a0f1d] via-[#132238] to-[#1e3a5f] px-4 py-3 text-white shadow-md lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-xs font-extrabold text-white shadow-sm ring-1 ring-amber-400/30">
            BNI
          </div>
          <div>
            <div className="text-sm font-extrabold leading-tight tracking-tight text-white">
              BNI SADHUM
            </div>
            <div className="text-[10px] font-medium uppercase tracking-wider text-amber-200">
              {roles[0]?.replace('_', ' ') || 'Portal'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="relative">
            <button
              onClick={() => setShowNotif(!showNotif)}
              className="relative rounded-lg p-1.5 text-white/90 hover:bg-white/15"
              title="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-extrabold text-neutral-950">
                  {unreadCount}
                </span>
              )}
            </button>
            {renderNotificationDropdown(true)}
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-lg p-1.5 text-white/90 hover:bg-white/15"
            title="Menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-gradient-to-b from-[#0a0f1d] via-[#111827] to-[#17253b] text-white shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-800 bg-gradient-to-b from-[#0a0f1d] via-[#111827] to-[#17253b] text-white lg:sticky lg:top-0 lg:flex lg:h-screen">
        {sidebarContent}
      </aside>

      <main
        className={`flex-1 overflow-x-hidden ${
          noPadding ? 'bg-[#0B1120] p-0 pb-14 lg:pb-0' : 'p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8 lg:pb-8'
        }`}
      >
        {children}
      </main>

      {/* Mobile Bottom Navigation Tabs */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-amber-500/20 bg-gradient-to-r from-[#0a0f1d] via-[#111827] to-[#17253b] px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(10,15,29,0.25)] backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5">
          {[
            { to: '/', label: 'Home', icon: Home },
            { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { to: '/members', label: 'Members', icon: Users },
            { to: '/referrals', label: 'Referrals', icon: Share2 },
            { to: '/media', label: 'Media', icon: Clapperboard },
          ].map((tab) => {
            const Icon = tab.icon;
            const active =
              tab.to === '/'
                ? location.pathname === '/'
                : location.pathname === tab.to ||
                  (tab.to !== '/dashboard' && location.pathname.startsWith(tab.to));
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition ${
                  active ? 'text-amber-400' : 'text-slate-400 hover:text-white'
                }`}
              >
                <span
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition ${
                    active ? 'bg-amber-400/15 text-amber-400 ring-1 ring-amber-400/30' : ''
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
