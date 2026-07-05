// frontend/src/components/Layout.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Sun, Moon, LogOut, Menu, X, ShieldAlert, Calendar, Clipboard, User, FileText, Settings, HeartPulse, Activity, Phone, LayoutDashboard, PawPrint, Bell } from 'lucide-react';

export default function Layout({ children, currentTab, setCurrentTab }) {
    const { user, logout } = useAuth();
    const [darkMode, setDarkMode] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Initialize theme from local storage
    useEffect(() => {
        const theme = localStorage.getItem('theme');
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
            setDarkMode(true);
        } else {
            document.documentElement.classList.remove('dark');
            setDarkMode(false);
        }
    }, []);

    const toggleTheme = () => {
        if (darkMode) {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
            setDarkMode(false);
        } else {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
            setDarkMode(true);
        }
    };

    // Nav configurations based on RBAC role
    const getNavItems = () => {
        if (!user) {
            return [
                { id: 'home', label: 'Home' },
                { id: 'about', label: 'About' },
                { id: 'services', label: 'Services' },
                { id: 'vets', label: 'Doctors & Reviews' },
                { id: 'blogs', label: 'Blogs' },
            ];
        }

        if (user.role === 'Admin') {
            return [
                { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
                { id: 'users', label: 'Patients', icon: User },
                { id: 'create-vet', label: 'Doctors', icon: Users },
                { id: 'appointments', label: 'Appointments', icon: Calendar },
                { id: 'emergencies', label: 'Emergency Alerts', icon: ShieldAlert },
                { id: 'audit-logs', label: 'Records', icon: FileText },
                { id: 'reviews', label: 'Notifications', icon: Bell },
            ];
        }

        if (user.role === 'Veterinarian') {
            return [
                { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
                { id: 'appointments', label: 'My Appointments', icon: Calendar },
                { id: 'patients', label: 'Medical History', icon: Clipboard },
                { id: 'emergencies', label: 'Emergency Alerts', icon: ShieldAlert },
                { id: 'my-schedule', label: 'My Schedule', icon: Settings },
            ];
        }

        if (user.role === 'Pet Owner') {
            return [
                { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
                { id: 'pets', label: 'My Pets', icon: PawPrint },
                { id: 'book-appt', label: 'Appointments', icon: Calendar },
                { id: 'profile', label: 'Profile', icon: User },
                { id: 'symptom-checker', label: 'Symptom Checker', icon: Clipboard },
                { id: 'emergencies', label: 'Emergency', icon: ShieldAlert },
                { id: 'notifications', label: 'Notifications', icon: Bell },
            ];
        }

        return [];
    };

    const navItems = getNavItems();

    // RENDER: Dashboard view with premium sticky full-height forest green sidebar
    if (user) {
        return (
            <div className="min-h-screen bg-[#FAF8F5] text-slate-800 flex transition-colors duration-200">
                {/* Left Sidebar */}
                <aside className="w-64 bg-[#043927] text-white flex flex-col justify-between h-screen sticky top-0 font-sans border-r border-[#022A1B] p-5 shrink-0 z-30">
                    <div className="flex flex-col flex-1">
                        {/* Logo / Brand */}
                        <div className="flex items-center space-x-3 mb-8 px-2">
                            <span className="p-2 bg-white text-[#043927] rounded-xl flex items-center justify-center shadow-md">
                                <PawPrint size={20} className="fill-current text-[#043927]" />
                            </span>
                            <div className="text-left">
                                <h1 className="text-base font-bold font-serif text-white leading-none">Pet Care Hub</h1>
                                <span className="text-[9px] font-bold text-[#98B3A7] uppercase tracking-wider block mt-1">Premium Pet Care</span>
                            </div>
                        </div>

                        {/* Navigation Links */}
                        <nav className="space-y-1">
                            {navItems.map((item) => {
                                const Icon = item.icon || Activity;
                                const isActive = currentTab === item.id;
                                return (
                                    <button
                                        key={item.id}
                                        onClick={() => setCurrentTab(item.id)}
                                        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-bold transition-all border-0 bg-transparent text-left cursor-pointer ${
                                            isActive
                                                ? 'text-[#043927] bg-[#93F5C3] shadow-sm'
                                                : 'text-[#98B3A7] hover:text-white hover:bg-white/5'
                                        }`}
                                    >
                                        <Icon size={16} />
                                        <span>{item.label}</span>
                                    </button>
                                );
                            })}
                        </nav>
                    </div>

                    {/* Bottom widgets */}
                    <div className="mt-auto space-y-4">
                        {/* User Card */}
                        <div className="bg-white rounded-2xl p-3 flex items-center space-x-3 text-left">
                            <div className="w-9 h-9 rounded-full overflow-hidden bg-slate-100 flex-shrink-0">
                                <img 
                                    src={user.avatar_url || "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100"} 
                                    alt={user.first_name} 
                                    className="w-full h-full object-cover"
                                    onError={(e) => e.target.src = `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.first_name}`}
                                />
                            </div>
                            <div className="min-w-0 flex-1">
                                <h4 className="text-xs font-bold text-slate-800 truncate">{user.first_name || 'Kavinda'} {user.last_name || ''}</h4>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{user.role || 'Pet Owner'}</p>
                            </div>
                        </div>

                        {/* Sign Out */}
                        <button 
                            onClick={() => logout()}
                            className="w-full flex items-center space-x-2.5 px-3 py-2.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl text-xs font-bold transition-all cursor-pointer border-0 bg-transparent text-left"
                        >
                            <LogOut size={16} />
                            <span>Sign Out</span>
                        </button>
                    </div>
                </aside>

                {/* Dashboard Main Workspace Content */}
                <main className="flex-1 overflow-y-auto h-screen p-6 sm:p-8 bg-[#FAF8F5]">
                    {children}
                </main>
            </div>
        );
    }

    // Public Visitor layout with header/footer
    return (
        <div className="min-h-screen bg-brand-cream dark:bg-slate-900 text-slate-800 dark:text-slate-100 flex flex-col transition-colors duration-200">
            {/* Header / Navbar */}
            <header className="sticky top-0 z-50 bg-brand-cream/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-brand-light-green dark:border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center space-x-2.5 cursor-pointer" onClick={() => setCurrentTab('home')}>
                        <span className="p-2 bg-brand-olive text-white rounded-xl shadow-lg">
                            <HeartPulse size={24} />
                        </span>
                        <span className="text-2xl font-bold tracking-tight text-brand-olive dark:text-teal-400 font-serif">
                            Pet Care Hub
                        </span>
                    </div>

                    <nav className="hidden md:flex space-x-1">
                        {navItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => setCurrentTab(item.id)}
                                className={`px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${
                                    currentTab === item.id
                                        ? 'text-brand-olive bg-brand-light-green dark:text-teal-400 dark:bg-slate-800'
                                        : 'text-slate-600 hover:text-brand-olive hover:bg-brand-light-green/40 dark:text-slate-400 dark:hover:text-teal-300 dark:hover:bg-slate-800'
                                }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </nav>

                    <div className="flex items-center space-x-3">
                        <button
                            onClick={toggleTheme}
                            className="p-2 text-slate-600 dark:text-slate-400 hover:bg-brand-light-green dark:hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
                            aria-label="Toggle theme"
                        >
                            {darkMode ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} />}
                        </button>

                        <div className="flex items-center space-x-2">
                            <button
                                onClick={() => setCurrentTab('login')}
                                className="px-5 py-2 text-sm font-semibold text-white bg-brand-olive hover:bg-brand-olive-hover rounded-full shadow-sm hover:shadow transition-all cursor-pointer"
                            >
                                Sign In
                            </button>
                            <button
                                onClick={() => setCurrentTab('symptom-checker')}
                                className="px-5 py-2 text-sm font-semibold text-white bg-accent-coral hover:bg-accent-coral-hover rounded-full shadow-sm hover:shadow transition-all cursor-pointer flex items-center space-x-1.5"
                            >
                                <Phone size={13} className="fill-current" />
                                <span>Emergency Call</span>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="flex-1">
                {children}
            </main>

            {/* Footer (only on public site) */}
            {!user && (
                <footer className="bg-brand-cream-darker border-t border-brand-light-green py-16 text-slate-600">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 items-start">
                            {/* Brand Info */}
                            <div className="space-y-4 col-span-2">
                                <div className="flex items-center space-x-2.5 cursor-pointer" onClick={() => setCurrentTab('home')}>
                                    <span className="p-2 bg-brand-olive text-white rounded-xl shadow-md">
                                        <HeartPulse size={20} />
                                    </span>
                                    <span className="text-xl font-bold tracking-tight text-brand-olive font-serif">
                                        Pet Care Hub
                                    </span>
                                </div>
                                <p className="text-sm text-slate-500 max-w-sm leading-relaxed">
                                    Modern veterinary clinic keeping pets healthy, beautiful, and loved by our experts. Providing world-class care since 2012.
                                </p>
                            </div>

                            {/* Quick Links */}
                            <div className="space-y-4">
                                <h4 className="text-sm font-bold uppercase tracking-wider text-brand-olive font-serif">Quick Links</h4>
                                <ul className="space-y-2.5 text-sm">
                                    <li>
                                        <button onClick={() => setCurrentTab('about')} className="hover:text-brand-olive hover:underline transition-colors cursor-pointer text-left">
                                            About Us
                                        </button>
                                    </li>
                                    <li>
                                        <button onClick={() => setCurrentTab('services')} className="hover:text-brand-olive hover:underline transition-colors cursor-pointer text-left">
                                            Services
                                        </button>
                                    </li>
                                    <li>
                                        <button onClick={() => setCurrentTab('vets')} className="hover:text-brand-olive hover:underline transition-colors cursor-pointer text-left">
                                            Doctors & Reviews
                                        </button>
                                    </li>
                                </ul>
                            </div>

                            {/* Support & Actions */}
                            <div className="space-y-4">
                                <h4 className="text-sm font-bold uppercase tracking-wider text-brand-olive font-serif">Support</h4>
                                <ul className="space-y-2.5 text-sm mb-6">
                                    <li>
                                        <button onClick={() => setCurrentTab('home')} className="hover:text-brand-olive hover:underline transition-colors cursor-pointer text-left">
                                            Support Center
                                        </button>
                                    </li>
                                    <li>
                                        <button onClick={() => setCurrentTab('symptom-checker')} className="hover:text-brand-olive hover:underline transition-colors cursor-pointer text-left">
                                            Emergency Guide
                                        </button>
                                    </li>
                                    <li>
                                        <button onClick={() => setCurrentTab('home')} className="hover:text-brand-olive hover:underline transition-colors cursor-pointer text-left">
                                            Privacy Policy
                                        </button>
                                    </li>
                                </ul>
                                <button
                                    onClick={() => setCurrentTab('symptom-checker')}
                                    className="w-full sm:w-auto px-5 py-2.5 text-xs font-semibold text-white bg-accent-coral hover:bg-accent-coral-hover rounded-full shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center space-x-1.5"
                                >
                                    <Phone size={13} className="fill-current" />
                                    <span>Emergency Call</span>
                                </button>
                            </div>
                        </div>

                        {/* Copyright bottom */}
                        <div className="mt-12 pt-8 border-t border-brand-light-green/60 text-center text-xs text-slate-400">
                            &copy; {new Date().getFullYear()} Pet Care Hub Veterinary Hospital. All rights reserved.
                        </div>
                    </div>
                </footer>
            )}
        </div>
    );
}
