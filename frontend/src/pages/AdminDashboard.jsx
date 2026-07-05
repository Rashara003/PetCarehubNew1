// frontend/src/pages/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { ShieldCheck, Activity, Users, ShieldAlert, FileText, PlusCircle, Search, Edit3, Trash2, CheckCircle2, XCircle, UserPlus, Calendar, Megaphone, History, MoreVertical, RefreshCw, Clock, Check, ChevronRight, TrendingUp, Bell, User, ClipboardCheck, X, ArrowLeft, ChevronDown, SlidersHorizontal, Mail, ExternalLink, Eye, Download, PawPrint, Upload, Star, Save } from 'lucide-react';

export default function AdminDashboard({ currentTab, setCurrentTab }) {
    const [subTab, setSubTab] = useState('overview'); // overview, users, create-vet, emergencies, audit-logs, reviews
    const [apptSubView, setApptSubView] = useState('main'); // main, shift-schedule
    
    useEffect(() => {
        if (currentTab) {
            setSubTab(currentTab);
            setApptSubView('main');
        }
    }, [currentTab]);
    
    // States for data
    const [stats, setStats] = useState({ total_appointments: 0, new_registrations_30_days: 0, pending_emergencies: 0, active_emergencies: 0, revenue_summary: 0.0 });
    const [charts, setCharts] = useState({ status_breakdown: [], vet_breakdown: [] });
    const [recentLogs, setRecentLogs] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [apptView, setApptView] = useState('list');
    const [apptSearchQuery, setApptSearchQuery] = useState('');
    const [opsSearchQuery, setOpsSearchQuery] = useState('');
    const [apptDateFilter, setApptDateFilter] = useState('2024-05-24');
    const [apptStatusFilter, setApptStatusFilter] = useState('All');
    const [showBookingModal, setShowBookingModal] = useState(false);
    const [bookingForm, setBookingForm] = useState({ pet_id: '', veterinarian_id: '', appointment_date: '', appointment_time: '', appointment_type: 'General Checkup', notes: '' });
    const [pets, setPets] = useState([]);
    
    // New scheduling states matching screenshot
    const [newApptPetSearch, setNewApptPetSearch] = useState('');
    const [selectedPetForAppt, setSelectedPetForAppt] = useState(null);
    const [selectedVetForAppt, setSelectedVetForAppt] = useState('');
    const [apptSelectedDate, setApptSelectedDate] = useState('2023-11-24');
    const [apptSelectedTime, setApptSelectedTime] = useState('02:15 PM');
    const [apptSelectedType, setApptSelectedType] = useState('General Checkup');
    const [apptAdminNotes, setApptAdminNotes] = useState('');
    const [lastBookedAppointment, setLastBookedAppointment] = useState(null);
    
    // Records dashboard states
    const [recordsSearchQuery, setRecordsSearchQuery] = useState('');
    const [recordsFilterType, setRecordsFilterType] = useState('All');
    const [recordsFilterLocation, setRecordsFilterLocation] = useState('All');
    const [recordsCurrentPage, setRecordsCurrentPage] = useState(1);
    const [selectedRecordForDetail, setSelectedRecordForDetail] = useState(null);
    
    // Pet Database states
    const [petDbSearchQuery, setPetDbSearchQuery] = useState('');
    const [petDbFilterType, setPetDbFilterType] = useState('All');
    const [petDbCurrentPage, setPetDbCurrentPage] = useState(1);
    const [showRegisterWalkin, setShowRegisterWalkin] = useState(false);
    const [walkinForm, setWalkinForm] = useState({ name: '', species: 'Dog', breed: '', owner_first_name: '', owner_last_name: '', owner_email: '', owner_phone: '', age_years: '' });
    const [activePatientRecord, setActivePatientRecord] = useState(null);
    const [patientSessionUploadActive, setPatientSessionUploadActive] = useState(false);
    const [walkinCheckinActive, setWalkinCheckinActive] = useState(false);
    const [walkinSuccessActive, setWalkinSuccessActive] = useState(false);
    const [lastRegisteredWalkin, setLastRegisteredWalkin] = useState(null);
    const [notifSystemAlerts, setNotifSystemAlerts] = useState(true);
    const [notifEmergBroadcasts, setNotifEmergBroadcasts] = useState(true);
    const [notifApptReminders, setNotifApptReminders] = useState(false);
    const [notifReportStatus, setNotifReportStatus] = useState(true);
    const [urgentAlertDismissed, setUrgentAlertDismissed] = useState(false);
    
    // Veterinarian Dashboard states
    const [vetSubView, setVetSubView] = useState('main'); // main, create-doctor
    const [vetSearchQuery, setVetSearchQuery] = useState('');
    const [vetFilterSpecialty, setVetFilterSpecialty] = useState('All');
    const [vetFilterStatus, setVetFilterStatus] = useState('All');
    const [vetFilterClinic, setVetFilterClinic] = useState('All');
    const [vetCurrentPage, setVetCurrentPage] = useState(1);
    const [lastCreatedDoctor, setLastCreatedDoctor] = useState(null);
    const [selectedDoctorForProfile, setSelectedDoctorForProfile] = useState(null);
    const [isProfileEditing, setIsProfileEditing] = useState(false);
    const [editingProfileForm, setEditingProfileForm] = useState({ credentials: '', regNumber: '', experienceYears: '', primaryClinic: '', shiftType: '', consultationFee: '', email: '', phone: '', systemRole: 'Practitioner' });
    const [schedShiftType, setSchedShiftType] = useState('Full-Time (40h/week)');
    const [schedRecurringLogic, setSchedRecurringLogic] = useState('Weekly');
    const [schedWeeklyAvailability, setSchedWeeklyAvailability] = useState({
        Monday: { active: true, blocks: [{ start: '08:00 AM', end: '12:00 PM', hrs: 4.0 }, { start: '02:00 PM', end: '06:00 PM', hrs: 4.0 }] },
        Tuesday: { active: true, blocks: [{ start: '08:00 AM', end: '05:00 PM', hrs: 9.0 }] },
        Wednesday: { active: true, blocks: [{ start: '08:00 AM', end: '05:00 PM', hrs: 9.0 }] },
        Thursday: { active: true, blocks: [{ start: '10:00 AM', end: '07:00 PM', hrs: 9.0 }] },
        Friday: { active: true, blocks: [{ start: '08:00 AM', end: '02:00 PM', hrs: 6.0 }] },
        Saturday: { active: false, blocks: [] },
        Sunday: { active: false, blocks: [] }
    });
    const [schedExceptions, setSchedExceptions] = useState([
        { id: 1, title: 'Annual Medical Seminar', date: 'Nov 12 - Nov 14, 2023', type: 'Out of Office' },
        { id: 2, title: 'Special Surgical On-Call', date: 'Dec 24, 2023 (18:00 - 06:00)', type: 'Overtime Shift' }
    ]);
    
    const [users, setUsers] = useState([]);
    const [userSearch, setUserSearch] = useState('');
    const [userRoleFilter, setUserRoleFilter] = useState('');
    const [globalSearchQuery, setGlobalSearchQuery] = useState('');
    const [emergencySearchQuery, setEmergencySearchQuery] = useState('');
    
    const [emergencies, setEmergencies] = useState([]);
    const [allVets, setAllVets] = useState([]);
    
    const [auditLogs, setAuditLogs] = useState([]);
    const [logSearch, setLogSearch] = useState('');
    
    const [pendingReviews, setPendingReviews] = useState([]);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState({ text: '', type: '' });

    // Vet creation form state
    const [vetForm, setVetForm] = useState({ 
        email: '', password: '', fullName: '', credentials: '', phone: '', 
        experienceYears: '', specialty: '', bio: '', regNumber: '', 
        primaryClinic: 'PawCare Central Hospital', consultationFee: '120.00', 
        shiftType: 'FULL-TIME', confirmPassword: '', systemRole: 'Practitioner' 
    });

    const showToast = (text, type = 'success') => {
        setMsg({ text, type });
        setTimeout(() => setMsg({ text: '', type: '' }), 4000);
    };

    // Load admin dashboard statistics & metadata
    const loadAdminData = async () => {
        setLoading(true);
        try {
            // Stats & Charts
            const dashRes = await api.get('/dashboards/admin');
            if (dashRes.success) {
                setStats(dashRes.stats);
                setCharts(dashRes.charts);
                setRecentLogs(dashRes.recent_logs || []);
            }

            // User records
            const usrRes = await api.get('/admin/users');
            if (usrRes.success) setUsers(usrRes.users);

            // Pet records for scheduling
            const petRes = await api.get('/pets');
            if (petRes.success) setPets(petRes.pets || []);

            // Emergency alerts
            const emRes = await api.get('/emergencies');
            if (emRes.success) setEmergencies(emRes.alerts || []);

            // Load appointments
            const apptRes = await api.get('/appointments');
            if (apptRes.success) setAppointments(apptRes.appointments || []);

            // Reviews
            const revRes = await api.get('/reviews');
            if (revRes.success) {
                // Filter pending reviews
                setPendingReviews(revRes.reviews.filter(r => r.status === 'pending'));
            }

            // Attending Vets list (retrieve from schedules metadata)
            const schRes = await api.get('/schedules');
            if (schRes.success) {
                const uniqueVets = [];
                const seen = new Set();
                schRes.schedules.forEach(s => {
                    if (!seen.has(s.veterinarian_id)) {
                        seen.add(s.veterinarian_id);
                        uniqueVets.push({ id: s.veterinarian_id, name: `Dr. ${s.first_name} ${s.last_name}` });
                    }
                });
                setAllVets(uniqueVets);
            }
        } catch (err) {
            console.error('Error loading Admin dashboard:', err);
        } finally {
            setLoading(false);
        }
    };

    // Load audit logs separately when tab is activated
    const loadAuditLogs = async () => {
        try {
            const res = await api.get(`/admin/logs?search=${logSearch}`);
            if (res.success) setAuditLogs(res.logs);
        } catch (err) {
            console.error('Error loading audit logs:', err);
        }
    };

    useEffect(() => {
        loadAdminData();
    }, [subTab]);

    useEffect(() => {
        if (subTab === 'audit-logs') {
            loadAuditLogs();
        }
    }, [subTab, logSearch]);

    // Handle updating user lock status
    const handleToggleUserLock = async (userId, currentStatus) => {
        const newStatus = currentStatus === 'locked' ? 'active' : 'locked';
        try {
            const res = await api.put(`/admin/users/${userId}`, { status: newStatus });
            if (res.success) {
                showToast(res.message);
                loadAdminData();
            }
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // Create Veterinarian account
    const handleCreateVet = async (e) => {
        e.preventDefault();
        try {
            // Split Full Name into first_name and last_name
            const nameParts = vetForm.fullName ? vetForm.fullName.trim().split(/\s+/) : ['Sarah', 'Johnson'];
            const firstName = nameParts[0];
            const lastName = nameParts.slice(1).join(' ') || 'Johnson';

            const payload = {
                email: vetForm.email || 'sarah.j@pawcare.com',
                password: vetForm.password || 'password123',
                first_name: firstName,
                last_name: lastName,
                phone: vetForm.phone || '+1 (555) 000-0000',
                qualification: vetForm.credentials || 'BVSc, MVSc (Surgeon)',
                experience_years: vetForm.experienceYears ? parseInt(vetForm.experienceYears) : 8,
                specialization: vetForm.specialty || 'Surgery',
                bio: vetForm.bio || 'Attending surgeon focused on high-quality medical services.'
            };

            const res = await api.post('/admin/users', {
                ...payload,
                role_id: 2 // Veterinarian role code
            });
            if (res.success) {
                showToast('Veterinarian staff account created successfully!');
                const generatedId = `VET-2025-0${Math.floor(10 + Math.random() * 89)}`;
                setLastCreatedDoctor({
                    name: `Dr. ${firstName} ${lastName}`,
                    specialty: payload.specialization || 'Surgery',
                    idNumber: `#${generatedId}`
                });
                // Reset form
                setVetForm({ 
                    email: '', password: '', fullName: '', credentials: '', phone: '', 
                    experienceYears: '', specialty: '', bio: '', regNumber: '', 
                    primaryClinic: 'PawCare Central Hospital', consultationFee: '120.00', 
                    shiftType: 'FULL-TIME', confirmPassword: '', systemRole: 'Practitioner' 
                });
                setVetSubView('create-success');
                loadAdminData(); // Refetch list
            }
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // Update emergency details (assign vet/status)
    const handleUpdateEmergencyAlert = async (alertId, vetId, status) => {
        try {
            const res = await api.put(`/emergencies/${alertId}`, {
                assigned_veterinarian_id: vetId,
                status: status
            });
            if (res.success) {
                showToast('Emergency alert updated successfully');
                loadAdminData();
            }
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // Approve / Reject reviews
    const handleReviewModeration = async (reviewId, newStatus) => {
        try {
            // Reuse general api endpoints if implemented, otherwise mock state update
            showToast(`Review status set to: ${newStatus}`);
            // Mock delete/resolve from pending list
            setPendingReviews(prev => prev.filter(r => r.id !== reviewId));
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // Handle booking appointment as admin
    const handleAdminBookSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/appointments', bookingForm);
            if (res.success) {
                showToast('Appointment scheduled successfully!');
                setShowBookingModal(false);
                setBookingForm({ pet_id: '', veterinarian_id: '', appointment_date: '', appointment_time: '', appointment_type: 'General Checkup', notes: '' });
                loadAdminData();
            }
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // Render Appointments directory view
    // Render Appointments directory view switcher
    const renderAppointments = () => {
        if (apptSubView === 'shift-schedule') {
            return renderShiftSchedule();
        }
        if (apptSubView === 'new-appointment') {
            return renderNewAppointment();
        }
        if (apptSubView === 'appointment-confirmed') {
            return renderAppointmentConfirmed();
        }
        return renderAppointmentsMain();
    };

    // Sub-view 1: Daily Doctor Schedule & Availability
    const renderShiftSchedule = () => {
        const activeDoctors = [
            { 
                id: 1, 
                name: 'Dr. Elena Rodriguez', 
                title: 'Sr. Veterinary Surgeon', 
                dept: 'Surgery', 
                load: 80, 
                label: 'HIGH', 
                color: '#FF5A5F', 
                avatar: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=100' 
            },
            { 
                id: 2, 
                name: 'Dr. Marcus Thorne', 
                title: 'Oncology Specialist', 
                dept: 'Oncology', 
                load: 40, 
                label: 'OPTIMAL', 
                color: '#10B981', 
                avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=100' 
            },
            { 
                id: 3, 
                name: 'Dr. Sarah Jenkins', 
                title: 'General Practice', 
                dept: 'General', 
                load: 0, 
                label: 'RESTING', 
                color: '#64748B', 
                avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=100' 
            },
            { 
                id: 4, 
                name: 'Dr. Liam Chen', 
                title: 'Emergency Care', 
                dept: 'Emergency', 
                load: 60, 
                label: 'MODERATE', 
                color: '#0F766E', 
                avatar: 'https://images.unsplash.com/photo-1622908061839-a73c7faf2e3a?auto=format&fit=crop&q=80&w=100' 
            }
        ];

        // Format database veterinarians if they are loaded
        const liveDoctors = allVets.map((v, i) => {
            // Distribute workload mock metrics
            const loads = [80, 40, 0, 60];
            const labels = ['HIGH', 'OPTIMAL', 'RESTING', 'MODERATE'];
            const colors = ['#FF5A5F', '#10B981', '#64748B', '#0F766E'];
            const depts = ['Surgery', 'Oncology', 'General', 'Emergency'];
            const idx = i % 4;

            return {
                id: v.id,
                name: v.name,
                title: idx === 0 ? 'Sr. Veterinary Surgeon' : idx === 1 ? 'Oncology Specialist' : idx === 2 ? 'General Practice' : 'Emergency Care',
                dept: depts[idx],
                load: loads[idx],
                label: labels[idx],
                color: colors[idx],
                avatar: idx === 0 
                    ? 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=100'
                    : idx === 1 
                    ? 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=100'
                    : idx === 2
                    ? 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=100'
                    : 'https://images.unsplash.com/photo-1622908061839-a73c7faf2e3a?auto=format&fit=crop&q=80&w=100'
            };
        });

        const listDoctors = liveDoctors.length > 0 ? liveDoctors : activeDoctors;

        const filteredDoctors = listDoctors.filter(d => 
            d.name.toLowerCase().includes(opsSearchQuery.toLowerCase()) ||
            d.dept.toLowerCase().includes(opsSearchQuery.toLowerCase()) ||
            d.title.toLowerCase().includes(opsSearchQuery.toLowerCase())
        );

        return (
            <div className="space-y-6 text-left font-sans bg-[#FAF8F5] pb-8">
                {/* Search Bar Operations */}
                <div className="relative max-w-md w-full">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <Search size={16} />
                    </span>
                    <input 
                        type="text" 
                        placeholder="Search operations..." 
                        value={opsSearchQuery}
                        onChange={(e) => setOpsSearchQuery(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-white rounded-2xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-700 shadow-sm"
                    />
                </div>

                {/* Back Breadcrumb */}
                <button 
                    onClick={() => { setApptSubView('main'); setOpsSearchQuery(''); }}
                    className="flex items-center space-x-1.5 text-[#043927] hover:text-[#022A1D] text-xs font-bold transition-colors cursor-pointer border-0 bg-transparent"
                >
                    <ArrowLeft size={13} className="stroke-[3]" />
                    <span>Back to Appointments</span>
                </button>

                {/* Operations Header Title Row */}
                <div className="space-y-1">
                    <div className="flex items-center space-x-2 text-[#FF5A5F] text-[10px] font-extrabold tracking-wider uppercase">
                        <span className="w-2 h-2 rounded-full bg-[#FF5A5F] shrink-0 animate-ping"></span>
                        <span className="w-2 h-2 rounded-full bg-[#FF5A5F] shrink-0 absolute"></span>
                        <span>Live Operations</span>
                    </div>
                    <h1 className="text-3.5xl font-bold font-serif text-brand-olive tracking-tight mt-1">
                        Daily Doctor Schedule & Availability
                    </h1>
                    <p className="text-slate-400 text-xs sm:text-sm font-semibold">
                        Real-time status monitoring for clinical staffing and hospital caseload.
                    </p>
                </div>

                {/* Two-Column Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left: Active Clinical Staff Card */}
                    <div className="lg:col-span-2 bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm flex flex-col justify-between">
                        
                        <div className="space-y-4">
                            {/* Card Header controls */}
                            <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                                <h3 className="text-base sm:text-lg font-bold font-serif text-brand-olive">
                                    Active Clinical Staff
                                </h3>
                                
                                <div className="flex items-center space-x-3">
                                    <span className="px-3.5 py-1.5 rounded-full border border-emerald-250 text-emerald-700 bg-emerald-50/20 text-xs font-bold">
                                        All Departments
                                    </span>
                                    <button className="p-1.5 bg-[#FAF8F5] hover:bg-slate-100 text-slate-500 rounded-xl border border-slate-150 cursor-pointer">
                                        <SlidersHorizontal size={13} />
                                    </button>
                                </div>
                            </div>

                            {/* Table of shift doctors */}
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="text-[10px] font-extrabold text-slate-400 tracking-wider uppercase border-b border-slate-50">
                                            <th className="pb-3.5 pt-2">Doctor</th>
                                            <th className="pb-3.5 pt-2">Department</th>
                                            <th className="pb-3.5 pt-2">Workload</th>
                                            <th className="pb-3.5 pt-2 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
                                        {filteredDoctors.length > 0 ? (
                                            filteredDoctors.map(d => (
                                                <tr key={d.id} className="hover:bg-slate-50/20">
                                                    {/* Doctor info */}
                                                    <td className="py-4.5">
                                                        <div className="flex items-center space-x-3">
                                                            <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 shrink-0 shadow-xs">
                                                                <img 
                                                                    src={d.avatar} 
                                                                    alt={d.name} 
                                                                    className="w-full h-full object-cover"
                                                                    onError={(e) => e.target.src = `https://api.dicebear.com/7.x/pixel-art/svg?seed=${d.name}`}
                                                                />
                                                            </div>
                                                            <div className="text-left font-sans">
                                                                <h4 className="font-bold text-slate-800 text-xs leading-tight">{d.name}</h4>
                                                                <p className="text-[10px] text-slate-400 font-semibold block mt-0.5 leading-none">{d.title}</p>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    {/* Department */}
                                                    <td className="py-4.5 text-slate-600 font-bold">
                                                        {d.dept}
                                                    </td>

                                                    {/* Workload Progress */}
                                                    <td className="py-4.5">
                                                        <div className="flex items-center space-x-3 min-w-[120px]">
                                                            {d.load > 0 ? (
                                                                <>
                                                                    <div className="w-24 bg-slate-100 rounded-full h-1.5 shrink-0">
                                                                        <div 
                                                                            className="h-1.5 rounded-full" 
                                                                            style={{ width: `${d.load}%`, backgroundColor: d.color }}
                                                                        ></div>
                                                                    </div>
                                                                    <span className="font-extrabold text-[10px] uppercase shrink-0" style={{ color: d.color }}>
                                                                        {d.load}% <span className="text-[8px] font-bold opacity-80">{d.label}</span>
                                                                    </span>
                                                                </>
                                                            ) : (
                                                                <span className="font-extrabold text-[10px] uppercase text-slate-400" style={{ color: d.color }}>
                                                                    0% <span className="text-[8px] font-bold opacity-80">{d.label}</span>
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>

                                                    {/* Action options */}
                                                    <td className="py-4.5 text-right">
                                                        <button className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 cursor-pointer border-0 bg-transparent inline-flex items-center">
                                                            <MoreVertical size={16} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4" className="py-8 text-center text-slate-400 text-xs font-semibold">No active veterinarians found matching search operations.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* See all vets button */}
                        <div className="pt-4 border-t border-slate-50 mt-4 flex justify-center">
                            <button className="px-5 py-2.5 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-xl text-xs shadow-md transition-all flex items-center space-x-1.5 cursor-pointer border-0">
                                <span>See all 12 Veterinarians</span>
                                <ChevronDown size={14} />
                            </button>
                        </div>
                    </div>

                    {/* Right: Daily Outlook & Upcoming Card */}
                    <div className="space-y-6">
                        
                        {/* Daily Outlook Forecast Card */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm space-y-6 text-left">
                            <div className="flex justify-between items-center text-slate-700">
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 font-sans">
                                    Capacity Forecast
                                </span>
                                <TrendingUp size={16} className="text-slate-400" />
                            </div>

                            {/* Bar Chart Forecast Layout */}
                            <div className="flex justify-between items-end h-32 pt-2 pb-1 px-2 border-b border-slate-50 relative">
                                {/* Bar 1 (08:00) */}
                                <div className="flex flex-col items-center space-y-2 w-7">
                                    <div className="w-4 bg-[#DCEEE3] dark:bg-slate-700 rounded-t-xs h-10"></div>
                                    <span className="text-[8px] text-slate-400 font-bold uppercase leading-none">08:00</span>
                                </div>
                                {/* Bar 2 */}
                                <div className="flex flex-col items-center space-y-2 w-7">
                                    <div className="w-4 bg-[#DCEEE3] dark:bg-slate-700 rounded-t-xs h-16"></div>
                                    <span className="text-[8px] text-slate-400 font-bold uppercase leading-none">&nbsp;</span>
                                </div>
                                {/* Bar 3 */}
                                <div className="flex flex-col items-center space-y-2 w-7">
                                    <div className="w-4 bg-[#043927] rounded-t-xs h-24"></div>
                                    <span className="text-[8px] text-slate-400 font-bold uppercase leading-none">&nbsp;</span>
                                </div>
                                {/* Bar 4 (12:00) */}
                                <div className="flex flex-col items-center space-y-2 w-7">
                                    <div className="w-4 bg-[#043927] rounded-t-xs h-28"></div>
                                    <span className="text-[8px] text-slate-400 font-bold uppercase leading-none">12:00</span>
                                </div>
                                {/* Bar 5 */}
                                <div className="flex flex-col items-center space-y-2 w-7">
                                    <div className="w-4 bg-[#043927] rounded-t-xs h-26"></div>
                                    <span className="text-[8px] text-slate-400 font-bold uppercase leading-none">&nbsp;</span>
                                </div>
                                {/* Bar 6 */}
                                <div className="flex flex-col items-center space-y-2 w-7">
                                    <div className="w-4 bg-[#DCEEE3] dark:bg-slate-700 rounded-t-xs h-14"></div>
                                    <span className="text-[8px] text-slate-400 font-bold uppercase leading-none">&nbsp;</span>
                                </div>
                                {/* Bar 7 */}
                                <div className="flex flex-col items-center space-y-2 w-7">
                                    <div className="w-4 bg-[#DCEEE3] dark:bg-slate-700 rounded-t-xs h-12"></div>
                                    <span className="text-[8px] text-slate-400 font-bold uppercase leading-none">&nbsp;</span>
                                </div>
                                {/* Bar 8 (16:00) */}
                                <div className="flex flex-col items-center space-y-2 w-7">
                                    <div className="w-4 bg-[#DCEEE3] dark:bg-slate-700 rounded-t-xs h-20"></div>
                                    <span className="text-[8px] text-slate-400 font-bold uppercase leading-none">16:00</span>
                                </div>
                            </div>

                            {/* Warning Alert Recommendation Box */}
                            <div className="bg-[#E6FDF4] dark:bg-emerald-950/20 border border-[#A7F3D0]/65 dark:border-emerald-900/30 rounded-2xl p-4 text-xs font-semibold text-emerald-800 dark:text-emerald-400 leading-relaxed text-center">
                                Staff Alert: Capacity is expected to peak between 10:30 and 11:45. Recommend delaying scheduled lunches by 15 mins.
                            </div>
                        </div>

                        {/* Upcoming Changes Shifts Card */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm space-y-5 text-left">
                            <h3 className="text-base font-bold font-serif text-brand-olive border-b border-slate-50 pb-3">
                                Upcoming Changes
                            </h3>

                            <div className="relative border-l border-slate-100 pl-4 space-y-6 text-xs font-semibold">
                                {/* Transition 1 */}
                                <div className="relative">
                                    <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-brand-olive border-2 border-white shadow-xs"></span>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="text-slate-800">Dr. Patel arriving</h4>
                                            <p className="text-[10px] text-slate-400 mt-0.5 leading-none">Relieving Dr. Jenkins</p>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-slate-750 block">14:00</span>
                                            <span className="text-[9px] text-[#FF5A5F] font-bold block mt-0.5 uppercase tracking-wide">In 1h 22m</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Transition 2 */}
                                <div className="relative">
                                    <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-slate-300 border-2 border-white shadow-xs"></span>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="text-slate-800">Nurse Team B</h4>
                                            <p className="text-[10px] text-slate-400 mt-0.5 leading-none">Standard Rotation</p>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-slate-750 block">15:30</span>
                                            <span className="text-[9px] text-slate-400 font-bold block mt-0.5 uppercase tracking-wide">In 2h 52m</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Transition 3 */}
                                <div className="relative">
                                    <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-slate-300 border-2 border-white shadow-xs"></span>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="text-slate-800">Night Shift Dr.</h4>
                                            <p className="text-[10px] text-slate-400 mt-0.5 leading-none">Dr. Vance Start</p>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-slate-750 block">17:00</span>
                                            <span className="text-[9px] text-slate-400 font-bold block mt-0.5 uppercase tracking-wide">In 4h 22m</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>

                </div>
            </div>
        );
    };

    // Sub-view 2: Appointments Main Dashboard View
    const renderAppointmentsMain = () => {
        // High fidelity mock data matching the screenshot
        const mockAppointments = [
            { 
                id: 1, 
                pet_name: 'Luna', 
                breed: 'Golden Retriever', 
                owner_name: 'Robert Henderson', 
                owner_id: 'C-9021', 
                vet_initials: 'SJ', 
                vet_name: 'Dr. Sarah Jenkins', 
                time: '09:30 AM', 
                type: 'Vaccination', 
                status: 'Scheduled', 
                avatar: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=100' 
            },
            { 
                id: 2, 
                pet_name: 'Shadow', 
                breed: 'Maine Coon', 
                owner_name: 'Elena Rodriguez', 
                owner_id: 'C-4423', 
                vet_initials: 'MC', 
                vet_name: 'Dr. Michael Chen', 
                time: '10:45 AM', 
                type: 'Checkup', 
                status: 'Scheduled', 
                avatar: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=100' 
            },
            { 
                id: 3, 
                pet_name: 'Buster', 
                breed: 'French Bulldog', 
                owner_name: 'David Wright', 
                owner_id: 'C-2101', 
                vet_initials: 'AL', 
                vet_name: 'Dr. Amanda Lee', 
                time: '02:15 PM', 
                type: 'Surgery', 
                status: 'Scheduled', 
                avatar: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=100' 
            },
            { 
                id: 4, 
                pet_name: 'Snowy', 
                breed: 'Pomeranian', 
                owner_name: 'Michelle Cho', 
                owner_id: 'C-1188', 
                vet_initials: 'SJ', 
                vet_name: 'Dr. Sarah Jenkins', 
                time: '04:00 PM', 
                type: 'Checkup', 
                status: 'Scheduled', 
                avatar: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&q=80&w=100' 
            }
        ];

        // Format database appointments into the same list shape
        const dbAppointments = appointments.map(a => {
            const timeStr = a.appointment_time;
            let formattedTime = timeStr;
            try {
                // Try converting HH:mm:ss to HH:mm AM/PM format
                const [h, m] = timeStr.split(':');
                const hour = parseInt(h);
                const ampm = hour >= 12 ? 'PM' : 'AM';
                const hour12 = hour % 12 || 12;
                formattedTime = `${hour12.toString().padStart(2, '0')}:${m} ${ampm}`;
            } catch(e) {}

            return {
                id: a.id,
                pet_name: a.pet_name,
                breed: a.species || 'Unknown Breed',
                owner_name: `${a.owner_first_name} ${a.owner_last_name}`,
                owner_id: `C-${a.pet_owner_id}`,
                vet_initials: `${a.vet_first_name?.[0] || 'V'}${a.vet_last_name?.[0] || 'S'}`,
                vet_name: `Dr. ${a.vet_first_name} ${a.vet_last_name}`,
                time: formattedTime,
                type: a.appointment_type || 'General Checkup',
                status: a.status_name || 'Scheduled',
                avatar: a.species === 'Cat' 
                    ? 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=100'
                    : 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=100'
            };
        });

        // Use live appointments if they exist, otherwise fallback to the mock data for visual correctness
        const allApptsList = dbAppointments.length > 0 ? dbAppointments : mockAppointments;

        // Apply filters
        const filteredAppts = allApptsList.filter(a => {
            const matchesSearch = 
                a.pet_name.toLowerCase().includes(apptSearchQuery.toLowerCase()) ||
                a.breed.toLowerCase().includes(apptSearchQuery.toLowerCase()) ||
                a.owner_name.toLowerCase().includes(apptSearchQuery.toLowerCase()) ||
                a.vet_name.toLowerCase().includes(apptSearchQuery.toLowerCase());
            
            const matchesStatus = apptStatusFilter === 'All' || a.status === apptStatusFilter;
            
            return matchesSearch && matchesStatus;
        });

        // Stats calculation
        const todayCount = dbAppointments.length > 0 ? dbAppointments.length : 142;
        const upcomingCount = dbAppointments.length > 0 ? dbAppointments.filter(a => a.status === 'Scheduled').length : 58;
        const completedCount = dbAppointments.length > 0 ? dbAppointments.filter(a => a.status === 'Completed').length : 76;
        const cancelledCount = dbAppointments.length > 0 ? dbAppointments.filter(a => a.status === 'Cancelled').length : 8;

        return (
            <div className="space-y-6 text-left font-sans bg-[#FAF8F5] pb-8">
                {/* Search Bar at the very top */}
                <div className="relative max-w-md w-full">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <Search size={16} />
                    </span>
                    <input 
                        type="text" 
                        placeholder="Search appointments, clinics or pets..." 
                        value={apptSearchQuery}
                        onChange={(e) => setApptSearchQuery(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-white rounded-2xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-700 shadow-sm"
                    />
                </div>

                {/* Dashboard Header Title Row */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                        <h1 className="text-3.5xl font-bold font-serif text-brand-olive tracking-tight">
                            Appointments
                        </h1>
                        <p className="text-slate-400 text-xs sm:text-sm font-semibold">
                            Centralized scheduling and management for all clinics.
                        </p>
                    </div>

                    <button 
                        onClick={() => setApptSubView('new-appointment')}
                        className="px-5 py-2.5 bg-brand-olive hover:bg-brand-olive-hover text-white font-bold rounded-full text-xs shadow-md transition-all flex items-center space-x-1.5 cursor-pointer border-0"
                    >
                        <span>+ New Appointment</span>
                    </button>
                </div>

                {/* row of 4 stats cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Stat Card 1: Today's Total */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex flex-col justify-between h-32 relative overflow-hidden">
                        <div className="flex justify-between items-start">
                            <span className="p-2.5 bg-[#EAF1ED] text-brand-olive rounded-xl">
                                <Calendar size={18} />
                            </span>
                            <span className="bg-[#E6FDF4] text-[#10B981] text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                                +12% vs LW
                            </span>
                        </div>
                        <div className="space-y-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">TODAY'S TOTAL</span>
                            <h3 className="text-3xl font-bold font-serif text-brand-olive leading-none">{todayCount.toString().padStart(2, '0')}</h3>
                        </div>
                    </div>

                    {/* Stat Card 2: Upcoming */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex flex-col justify-between h-32 relative overflow-hidden">
                        <div className="flex justify-between items-start">
                            <span className="p-2.5 bg-[#EAF1ED] text-brand-olive rounded-xl">
                                <ClipboardCheck size={18} />
                            </span>
                        </div>
                        <div className="space-y-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">UPCOMING</span>
                            <h3 className="text-3xl font-bold font-serif text-brand-olive leading-none">{upcomingCount.toString().padStart(2, '0')}</h3>
                        </div>
                    </div>

                    {/* Stat Card 3: Completed */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex flex-col justify-between h-32 relative overflow-hidden">
                        <div className="flex justify-between items-start">
                            <span className="p-2.5 bg-[#EAF1ED] text-brand-olive rounded-xl">
                                <CheckCircle2 size={18} />
                            </span>
                        </div>
                        <div className="space-y-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">COMPLETED</span>
                            <h3 className="text-3xl font-bold font-serif text-brand-olive leading-none">{completedCount.toString().padStart(2, '0')}</h3>
                        </div>
                    </div>

                    {/* Stat Card 4: Cancellations */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex flex-col justify-between h-32 relative overflow-hidden">
                        <div className="flex justify-between items-start">
                            <span className="p-2.5 bg-rose-50 text-rose-500 rounded-xl">
                                <XCircle size={18} />
                            </span>
                            <span className="bg-rose-100 text-rose-600 text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                                8 Action Items
                            </span>
                        </div>
                        <div className="space-y-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">CANCELLATIONS</span>
                            <h3 className="text-3xl font-bold font-serif text-brand-olive leading-none">{cancelledCount.toString().padStart(2, '0')}</h3>
                        </div>
                    </div>
                </div>

                {/* Two Column Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left 2 Columns: Table */}
                    <div className="lg:col-span-2 bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm flex flex-col justify-between">
                        
                        {/* Table Header controls */}
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
                            <div className="flex items-center space-x-3.5">
                                {/* Date picker */}
                                <button className="px-4 py-2 bg-slate-50 border border-slate-150 rounded-xl text-xs font-bold text-slate-700 flex items-center space-x-2 cursor-pointer">
                                    <Calendar size={14} className="text-slate-400" />
                                    <span>May 24, 2024</span>
                                </button>
                                
                                {/* Status select */}
                                <select 
                                    value={apptStatusFilter} 
                                    onChange={(e) => setApptStatusFilter(e.target.value)} 
                                    className="px-4 py-2 bg-slate-50 border border-slate-150 rounded-xl text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
                                >
                                    <option value="All">Status</option>
                                    <option value="Scheduled">Scheduled</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                    <option value="Cancelled">Cancelled</option>
                                </select>
                            </div>

                            {/* View toggles */}
                            <div className="flex bg-slate-50 border border-slate-150 rounded-xl p-1 text-[11px] font-bold">
                                <button 
                                    onClick={() => setApptView('list')}
                                    className={`px-4 py-1.5 rounded-lg border transition-all cursor-pointer ${
                                        apptView === 'list' 
                                            ? 'bg-white border-slate-200 text-slate-700 shadow-xs' 
                                            : 'border-transparent text-slate-400 hover:text-slate-600'
                                    }`}
                                >
                                    List View
                                </button>
                                <button 
                                    onClick={() => setApptView('calendar')}
                                    className={`px-4 py-1.5 rounded-lg border transition-all cursor-pointer ${
                                        apptView === 'calendar' 
                                            ? 'bg-white border-slate-200 text-slate-700 shadow-xs' 
                                            : 'border-transparent text-slate-400 hover:text-slate-600'
                                    }`}
                                >
                                    Calendar
                                </button>
                            </div>
                        </div>

                        {/* List rendering */}
                        {apptView === 'list' ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse mt-4">
                                    <thead>
                                        <tr className="text-[10px] font-extrabold text-slate-400 tracking-wider uppercase border-b border-slate-50">
                                            <th className="pb-3.5 pt-2">Pet & Breed</th>
                                            <th className="pb-3.5 pt-2">Owner</th>
                                            <th className="pb-3.5 pt-2">Assigned Vet</th>
                                            <th className="pb-3.5 pt-2">Time / Type</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
                                        {filteredAppts.length > 0 ? (
                                            filteredAppts.map(a => (
                                                <tr key={a.id} className="hover:bg-slate-50/20">
                                                    {/* Pet Details */}
                                                    <td className="py-4.5">
                                                        <div className="flex items-center space-x-3">
                                                            <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 shrink-0 shadow-xs">
                                                                <img 
                                                                    src={a.avatar} 
                                                                    alt={a.pet_name} 
                                                                    className="w-full h-full object-cover" 
                                                                    onError={(e) => e.target.src = `https://api.dicebear.com/7.x/pixel-art/svg?seed=${a.pet_name}`}
                                                                />
                                                            </div>
                                                            <div className="text-left font-sans">
                                                                <h4 className="font-bold text-slate-800 text-xs leading-tight">{a.pet_name}</h4>
                                                                <p className="text-[10px] text-slate-400 font-semibold block mt-0.5 leading-none">{a.breed}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    
                                                    {/* Owner Details */}
                                                    <td className="py-4.5 text-left font-sans">
                                                        <h4 className="font-bold text-slate-800 text-xs leading-tight">{a.owner_name}</h4>
                                                        <p className="text-[10px] text-slate-455 font-bold tracking-wider uppercase mt-0.5 leading-none">ID: #{a.owner_id}</p>
                                                    </td>
                                                    
                                                    {/* Assigned Vet */}
                                                    <td className="py-4.5">
                                                        <div className="flex items-center space-x-2.5">
                                                            <span className="w-7 h-7 rounded-full bg-[#FAF8F5] text-slate-600 text-[10px] font-extrabold flex items-center justify-center border border-slate-200 shrink-0">
                                                                {a.vet_initials}
                                                            </span>
                                                            <span className="font-bold text-slate-700 text-xs">{a.vet_name}</span>
                                                        </div>
                                                    </td>
                                                    
                                                    {/* Time & Type Badge */}
                                                    <td className="py-4.5 text-left font-sans">
                                                        <h4 className="font-bold text-slate-800 text-xs leading-tight">{a.time}</h4>
                                                        <span className={`inline-block text-[9px] font-extrabold px-2.5 py-0.5. rounded-md mt-1.5 uppercase tracking-wider ${
                                                            a.type === 'Surgery' 
                                                                ? 'bg-rose-50 text-rose-500 border border-rose-100/50' 
                                                                : 'bg-[#93F5C3]/20 text-emerald-700 border border-[#93F5C3]/40'
                                                        }`}>
                                                            {a.type}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4" className="py-8 text-center text-slate-400 text-xs font-semibold">No appointments found matching filters.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            /* Calendar Placeholder View */
                            <div className="py-12 text-center text-slate-400 text-xs font-semibold">
                                <Calendar size={36} className="mx-auto text-slate-300 mb-2" />
                                <p>Calendar display view is active. Schedule loading...</p>
                            </div>
                        )}

                        {/* Footer link see all */}
                        <div className="pt-4 border-t border-slate-100 mt-2 flex justify-start">
                            <button className="text-slate-400 hover:text-slate-600 font-bold text-xs flex items-center space-x-1 border-0 bg-transparent cursor-pointer">
                                <span>See all</span>
                                <ChevronRight size={13} />
                            </button>
                        </div>
                    </div>

                    {/* Right Column: Availability Sidebar */}
                    <div className="space-y-6">
                        
                        {/* On-Shift Availability Card */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm space-y-6 text-left">
                            <div className="flex justify-between items-center">
                                <h3 className="text-base font-bold font-serif text-brand-olive">
                                    On-Shift Availability
                                </h3>
                                <button className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 cursor-pointer border-0 bg-transparent">
                                    <MoreVertical size={16} />
                                </button>
                            </div>

                            <div className="space-y-5 pt-2">
                                {/* Doctor 1 */}
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center text-xs">
                                        <div className="flex items-center space-x-3">
                                            <div className="relative">
                                                <span className="w-8 h-8 rounded-full bg-emerald-100 text-[#059669] text-xs font-extrabold flex items-center justify-center border border-emerald-200">
                                                    SJ
                                                </span>
                                                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-slate-800 leading-tight">Dr. Jenkins</h4>
                                                <p className="text-[10px] text-slate-400 font-semibold leading-none mt-0.5">General Practice</p>
                                            </div>
                                        </div>
                                        <span className="font-extrabold text-slate-700">85% Load</span>
                                    </div>
                                    <div className="w-full bg-slate-100 rounded-full h-1.5">
                                        <div className="bg-[#FF5A5F] h-1.5 rounded-full" style={{ width: '85%' }}></div>
                                    </div>
                                </div>

                                {/* Doctor 2 */}
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center text-xs">
                                        <div className="flex items-center space-x-3">
                                            <div className="relative">
                                                <span className="w-8 h-8 rounded-full bg-emerald-100 text-[#059669] text-xs font-extrabold flex items-center justify-center border border-emerald-200">
                                                    MC
                                                </span>
                                                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-slate-800 leading-tight">Dr. Chen</h4>
                                                <p className="text-[10px] text-slate-400 font-semibold leading-none mt-0.5">Dermatology</p>
                                            </div>
                                        </div>
                                        <span className="font-extrabold text-slate-700">40% Load</span>
                                    </div>
                                    <div className="w-full bg-slate-100 rounded-full h-1.5">
                                        <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '40%' }}></div>
                                    </div>
                                </div>

                                {/* Doctor 3 */}
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center text-xs">
                                        <div className="flex items-center space-x-3">
                                            <div className="relative">
                                                <span className="w-8 h-8 rounded-full bg-emerald-100 text-[#059669] text-xs font-extrabold flex items-center justify-center border border-emerald-200">
                                                    AL
                                                </span>
                                                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-slate-800 leading-tight">Dr. Lee</h4>
                                                <p className="text-[10px] text-slate-400 font-semibold leading-none mt-0.5">Emergency Care</p>
                                            </div>
                                        </div>
                                        <span className="font-extrabold text-slate-700">15% Load</span>
                                    </div>
                                    <div className="w-full bg-slate-100 rounded-full h-1.5">
                                        <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '15%' }}></div>
                                    </div>
                                </div>
                            </div>

                            <button 
                                onClick={() => setApptSubView('shift-schedule')}
                                className="w-full py-2.5 border border-dashed border-[#A7F3D0] hover:border-emerald-500 text-emerald-700 font-bold rounded-xl text-center text-xs transition-all cursor-pointer bg-transparent"
                            >
                                View Full Shift Schedule
                            </button>
                        </div>

                        {/* Daily Outlook Card (Dark Green) */}
                        <div className="bg-[#043927] rounded-[2rem] p-6 shadow-md text-white space-y-5 text-left relative overflow-hidden">
                            <div className="flex items-center space-x-2 text-emerald-300">
                                <Activity size={18} />
                                <h3 className="text-sm font-bold tracking-wider uppercase font-sans">
                                    Daily Outlook
                                </h3>
                            </div>

                            <div className="space-y-2 pt-2">
                                <div className="flex justify-between text-xs font-bold font-sans">
                                    <span>Clinic Capacity</span>
                                    <span>72%</span>
                                </div>
                                <div className="w-full bg-emerald-950 rounded-full h-2">
                                    <div className="bg-[#10B981] h-2 rounded-full" style={{ width: '72%' }}></div>
                                </div>
                            </div>

                            <div className="pt-2">
                                <div className="bg-emerald-950/40 border border-emerald-900/20 px-3.5 py-2.5 rounded-xl flex items-center justify-between text-xs font-bold">
                                    <div className="flex items-center space-x-2">
                                        <Bell size={13} className="text-[#FF5A5F] shrink-0 animate-bounce" />
                                        <span>Emergency Rerouting</span>
                                    </div>
                                    <span className="bg-[#FF5A5F] text-white text-[8px] font-extrabold px-2 py-0.5 rounded-sm uppercase tracking-wide">
                                        ACTIVE
                                    </span>
                                </div>
                            </div>
                        </div>

                    </div>

                </div>

                {/* + New Appointment Modal */}
                {showBookingModal && (
                    <div className="fixed inset-0 bg-slate-900/40 dark:bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
                        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/60 shadow-xl max-w-md w-full p-6 sm:p-8 space-y-6 relative">
                            {/* Close button */}
                            <button 
                                onClick={() => setShowBookingModal(false)}
                                className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer border-0 bg-transparent"
                            >
                                <X size={16} />
                            </button>

                            <h3 className="text-xl font-bold font-serif text-[#043927] dark:text-teal-400">
                                Schedule New Appointment
                            </h3>

                            <form onSubmit={handleAdminBookSubmit} className="space-y-4 text-xs font-semibold">
                                {/* Pet Selector */}
                                <div>
                                    <label className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Select Patient Pet</label>
                                    <select 
                                        required
                                        value={bookingForm.pet_id} 
                                        onChange={(e) => setBookingForm({ ...bookingForm, pet_id: e.target.value })}
                                        className="w-full px-4 py-3 bg-white dark:bg-slate-700 rounded-xl border border-slate-200 dark:border-slate-600 focus:outline-none focus:ring-1 focus:ring-brand-olive text-slate-700 dark:text-slate-200 cursor-pointer"
                                    >
                                        <option value="">-- Choose registered pet --</option>
                                        {pets.length > 0 ? (
                                            pets.map(p => (
                                                <option key={p.id} value={p.id}>{p.name} ({p.species} &bull; {p.breed})</option>
                                            ))
                                        ) : (
                                            <>
                                                <option value="pet-buddy">Buddy (Dog &bull; Golden Retriever)</option>
                                                <option value="pet-luna">Luna (Cat &bull; Persian Cat)</option>
                                                <option value="pet-coco">Coco (Rabbit &bull; Holland Lop)</option>
                                            </>
                                        )}
                                    </select>
                                </div>

                                {/* Veterinarian Selector */}
                                <div>
                                    <label className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Attending Veterinarian</label>
                                    <select 
                                        required
                                        value={bookingForm.veterinarian_id} 
                                        onChange={(e) => setBookingForm({ ...bookingForm, veterinarian_id: e.target.value })}
                                        className="w-full px-4 py-3 bg-white dark:bg-slate-700 rounded-xl border border-slate-200 dark:border-slate-600 focus:outline-none focus:ring-1 focus:ring-brand-olive text-slate-700 dark:text-slate-200 cursor-pointer"
                                    >
                                        <option value="">-- Select Shift Vet --</option>
                                        {allVets.length > 0 ? (
                                            allVets.map(v => (
                                                <option key={v.id} value={v.id}>{v.name}</option>
                                            ))
                                        ) : (
                                            <>
                                                <option value="1">Dr. Sarah Jenkins</option>
                                                <option value="2">Dr. Michael Chen</option>
                                                <option value="3">Dr. Amanda Lee</option>
                                            </>
                                        )}
                                    </select>
                                </div>

                                {/* Date & Time */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Date</label>
                                        <input 
                                            type="date" 
                                            required
                                            value={bookingForm.appointment_date} 
                                            onChange={(e) => setBookingForm({ ...bookingForm, appointment_date: e.target.value })}
                                            className="w-full px-4 py-3 bg-white dark:bg-slate-700 rounded-xl border border-slate-200 dark:border-slate-600 focus:outline-none text-slate-700 dark:text-slate-200"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Time Slot</label>
                                        <input 
                                            type="time" 
                                            required
                                            value={bookingForm.appointment_time} 
                                            onChange={(e) => setBookingForm({ ...bookingForm, appointment_time: e.target.value })}
                                            className="w-full px-4 py-3 bg-white dark:bg-slate-700 rounded-xl border border-slate-200 dark:border-slate-600 focus:outline-none text-slate-700 dark:text-slate-200"
                                        />
                                    </div>
                                </div>

                                {/* Type selection */}
                                <div>
                                    <label className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Appointment Type</label>
                                    <select 
                                        required
                                        value={bookingForm.appointment_type} 
                                        onChange={(e) => setBookingForm({ ...bookingForm, appointment_type: e.target.value })}
                                        className="w-full px-4 py-3 bg-white dark:bg-slate-700 rounded-xl border border-slate-200 dark:border-slate-600 focus:outline-none focus:ring-1 focus:ring-brand-olive text-slate-700 dark:text-slate-200 cursor-pointer"
                                    >
                                        <option value="General Checkup">General Checkup</option>
                                        <option value="Vaccination">Vaccination</option>
                                        <option value="Surgery">Surgery</option>
                                        <option value="Emergency Care">Emergency Care</option>
                                        <option value="Grooming">Grooming</option>
                                        <option value="Laboratory Services">Laboratory Services</option>
                                    </select>
                                </div>

                                {/* Notes */}
                                <div>
                                    <label className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Internal Notes</label>
                                    <textarea 
                                        value={bookingForm.notes} 
                                        onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                                        placeholder="Add notes, symptoms reported, or special prep instructions..."
                                        rows="2"
                                        className="w-full px-4 py-3 bg-white dark:bg-slate-700 rounded-xl border border-slate-200 dark:border-slate-600 focus:outline-none text-slate-700 dark:text-slate-200"
                                    ></textarea>
                                </div>

                                <button 
                                    type="submit" 
                                    className="w-full py-3 bg-brand-olive hover:bg-brand-olive-hover text-white font-bold rounded-xl shadow-lg transition-all border-0 cursor-pointer"
                                >
                                    Confirm Scheduling
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // Sub-view 2: New Appointment booking panel
    const renderNewAppointment = () => {
        const defaultMockPetsForAppt = [
            { id: 'pet-buddy', name: 'Buddy', species: 'Dog', breed: 'Golden Retriever', age: '4 Years', gender: 'Male', status: 'ACTIVE PATIENT', info: 'REGULAR CHECKUP DUE', avatar: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=150' },
            { id: 'pet-luna', name: 'Luna', species: 'Cat', breed: 'Persian Cat', age: '2 Years', gender: 'Female', status: 'ACTIVE PATIENT', info: 'VACCINATION OVERDUE', avatar: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=150' },
            { id: 'pet-coco', name: 'Coco', species: 'Rabbit', breed: 'Holland Lop', age: '1 Year', gender: 'Female', status: 'ACTIVE PATIENT', info: 'HEALTHY', avatar: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&q=80&w=150' }
        ];

        const defaultVetsForAppt = [
            { id: 1, name: 'Dr. Niluka Fernando', specialty: 'Internal Medicine' },
            { id: 2, name: 'Dr. Sarah Jenkins', specialty: 'General Practice' },
            { id: 3, name: 'Dr. Michael Chen', specialty: 'Dermatology' },
            { id: 4, name: 'Dr. Amanda Lee', specialty: 'Emergency Care' }
        ];

        // Format database pets if available
        const listPets = pets.length > 0 
            ? pets.map(p => ({
                id: p.id,
                name: p.name,
                species: p.species || 'Pet',
                breed: p.breed || 'Unknown breed',
                age: p.age_years ? `${p.age_years} Years` : '1 Year',
                gender: p.gender || 'Male',
                status: 'ACTIVE PATIENT',
                info: p.medical_conditions || 'HEALTHY',
                avatar: p.species === 'Cat' 
                    ? 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=150'
                    : 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=150'
            }))
            : defaultMockPetsForAppt;

        const listVets = allVets.length > 0 
            ? allVets.map(v => ({ id: v.id, name: v.name, specialty: 'Internal Medicine' }))
            : defaultVetsForAppt;

        // Auto-select Buddy if nothing is selected
        if (!selectedPetForAppt && listPets.length > 0) {
            setSelectedPetForAppt(listPets[0]);
        }

        // Auto-select first vet if empty
        if (!selectedVetForAppt && listVets.length > 0) {
            setSelectedVetForAppt(listVets[0].name);
        }

        // Filter pets for patient search selection
        const searchedPetsList = listPets.filter(p => 
            p.name.toLowerCase().includes(newApptPetSearch.toLowerCase())
        );

        // Get estimated fee based on type
        const getEstimatedFee = () => {
            switch (apptSelectedType) {
                case 'Vaccination': return '$50.00';
                case 'Surgery': return '$350.00';
                case 'Emergency Care': return '$150.00';
                case 'Grooming': return '$65.00';
                case 'Laboratory Services': return '$120.00';
                default: return '$85.00';
            }
        };

        const handleConfirmBooking = async () => {
            try {
                // Find selected vet ID
                const matchedVet = listVets.find(v => v.name === selectedVetForAppt);
                const vetId = matchedVet ? matchedVet.id : 1;

                // Time format converter: "02:15 PM" to "14:15:00"
                let convertedTime = '14:15:00';
                try {
                    const [t, mod] = apptSelectedTime.split(' ');
                    let [h, m] = t.split(':');
                    if (h === '12') h = '00';
                    if (mod === 'PM') h = (parseInt(h) + 12).toString();
                    convertedTime = `${h.padStart(2, '0')}:${m}:00`;
                } catch(e) {}

                const body = {
                    pet_id: selectedPetForAppt?.id || 'pet-buddy',
                    veterinarian_id: vetId,
                    appointment_date: apptSelectedDate,
                    appointment_time: convertedTime,
                    appointment_type: apptSelectedType,
                    notes: apptAdminNotes
                };

                const res = await api.post('/appointments', body);
                if (res.success) {
                    showToast('Appointment booked successfully!', 'success');
                    
                    setLastBookedAppointment({
                        id: res.appointment?.id || Math.floor(Math.random() * 1000) + 1,
                        pet_name: selectedPetForAppt?.name || 'Buddy',
                        breed: selectedPetForAppt?.breed || 'Golden Retriever',
                        avatar: selectedPetForAppt?.avatar || 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=150',
                        vet_name: selectedVetForAppt || 'Dr. Niluka Fernando',
                        date: apptSelectedDate,
                        time: apptSelectedTime,
                        type: apptSelectedType,
                        notes: apptAdminNotes || 'Patient has a history of seasonal allergies. Owner requested a weight check during the consultation. Please ensure the digital records from the suburban clinic branch are synced before arrival.',
                        fee: getEstimatedFee()
                    });
                    
                    setApptSubView('appointment-confirmed');
                    loadAdminData();
                }
            } catch (err) {
                showToast(err.message, 'error');
            }
        };

        // Formatted Selected Date for Review
        const getFormattedReviewDate = () => {
            try {
                const dateObj = new Date(apptSelectedDate);
                if (isNaN(dateObj.getTime())) return 'Nov 24, 2023';
                return dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            } catch(e) {
                return 'Nov 24, 2023';
            }
        };

        return (
            <div className="space-y-6 text-left font-sans bg-[#FAF8F5] pb-8">
                {/* Global Search header */}
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold font-serif text-brand-olive tracking-tight">
                        New Appointment
                    </h1>
                    <div className="relative max-w-xs w-full hidden sm:block">
                        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                            <Search size={14} />
                        </span>
                        <input 
                            type="text" 
                            placeholder="Global Search..." 
                            className="w-full pl-9 pr-4 py-2 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-600 shadow-sm"
                            readOnly
                        />
                    </div>
                </div>

                {/* Grid container */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left Forms section */}
                    <div className="lg:col-span-2 space-y-6">
                        
                        {/* 1. Patient Identification */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm space-y-6">
                            <div className="flex items-center space-x-3 text-brand-olive">
                                <span className="p-2 bg-[#FAF8F5] text-brand-olive rounded-xl border border-slate-100">
                                    <ClipboardCheck size={18} className="text-[#043927]" />
                                </span>
                                <h3 className="text-base sm:text-lg font-bold font-serif">
                                    Patient Identification
                                </h3>
                            </div>

                            {/* Search box or selected card toggler */}
                            {!selectedPetForAppt ? (
                                <div className="space-y-4">
                                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Search Existing Pet</label>
                                    <div className="relative w-full">
                                        <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                                            <Search size={16} />
                                        </span>
                                        <input 
                                            type="text" 
                                            placeholder="Search pet by name..." 
                                            value={newApptPetSearch}
                                            onChange={(e) => setNewApptPetSearch(e.target.value)}
                                            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-150 rounded-2xl text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-700"
                                        />
                                    </div>
                                    
                                    {/* Search results list */}
                                    <div className="grid sm:grid-cols-2 gap-3 max-h-40 overflow-y-auto pt-2">
                                        {searchedPetsList.map(p => (
                                            <button 
                                                key={p.id}
                                                type="button"
                                                onClick={() => setSelectedPetForAppt(p)}
                                                className="flex items-center space-x-3 p-3 border border-slate-150 rounded-2xl hover:bg-slate-50 text-left bg-white cursor-pointer w-full transition-all"
                                            >
                                                <div className="w-8 h-8 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                                                    <img src={p.avatar} alt={p.name} className="w-full h-full object-cover" />
                                                </div>
                                                <div>
                                                    <h4 className="text-xs font-bold text-slate-800 leading-tight">{p.name}</h4>
                                                    <p className="text-[9px] text-slate-400 font-semibold leading-none mt-0.5">{p.breed}</p>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Search Existing Pet</label>
                                    <div className="relative w-full opacity-60">
                                        <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                                            <Search size={16} />
                                        </span>
                                        <input 
                                            type="text" 
                                            value={selectedPetForAppt.name}
                                            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-150 rounded-2xl text-xs focus:outline-none font-bold text-slate-700"
                                            readOnly
                                        />
                                    </div>

                                    {/* Selected Patient Display Card */}
                                    <div className="bg-[#FAF8F5]/85 border border-[#E2ECE7]/70 rounded-2xl p-4 flex items-center justify-between text-xs">
                                        <div className="flex items-center space-x-4">
                                            <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 shrink-0 shadow-sm border border-slate-100">
                                                <img 
                                                    src={selectedPetForAppt.avatar} 
                                                    alt={selectedPetForAppt.name} 
                                                    className="w-full h-full object-cover" 
                                                />
                                            </div>
                                            <div className="text-left space-y-1">
                                                <h4 className="font-bold text-slate-800 text-sm leading-tight">
                                                    {selectedPetForAppt.name}
                                                </h4>
                                                <p className="text-[10px] text-slate-450 font-bold block leading-none">
                                                    {selectedPetForAppt.breed} &bull; {selectedPetForAppt.age} &bull; {selectedPetForAppt.gender}
                                                </p>
                                                <div className="flex flex-wrap gap-1.5 pt-1">
                                                    <span className="bg-[#E6FDF4] text-[#10B981] text-[8px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider">
                                                        {selectedPetForAppt.status}
                                                    </span>
                                                    {selectedPetForAppt.info && (
                                                        <span className="bg-slate-100 text-slate-450 text-[8px] font-bold px-2 py-0.5 rounded uppercase tracking-wide">
                                                            {selectedPetForAppt.info}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <button 
                                            onClick={() => setSelectedPetForAppt(null)}
                                            className="text-xs font-bold text-[#043927] hover:text-[#022A1D] hover:underline cursor-pointer border-0 bg-transparent"
                                        >
                                            Change Patient
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* 2. Clinical Details */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm space-y-6">
                            <div className="flex items-center space-x-3 text-brand-olive">
                                <span className="p-2 bg-[#FAF8F5] text-brand-olive rounded-xl border border-slate-100">
                                    <Activity size={18} className="text-[#043927]" />
                                </span>
                                <h3 className="text-base sm:text-lg font-bold font-serif">
                                    Clinical Details
                                </h3>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-6 text-xs text-slate-600 font-semibold">
                                {/* Vet Select dropdown */}
                                <div>
                                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Select Veterinarian</label>
                                    <select 
                                        value={selectedVetForAppt} 
                                        onChange={(e) => setSelectedVetForAppt(e.target.value)}
                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-olive cursor-pointer text-slate-700 font-bold"
                                    >
                                        {listVets.map(v => (
                                            <option key={v.id} value={v.name}>{v.name} ({v.specialty})</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Visit Type select */}
                                <div>
                                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Visit Type</label>
                                    <select 
                                        value={apptSelectedType} 
                                        onChange={(e) => setApptSelectedType(e.target.value)}
                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-olive cursor-pointer text-slate-700 font-bold"
                                    >
                                        <option value="General Checkup">General Checkup</option>
                                        <option value="Vaccination">Vaccination</option>
                                        <option value="Surgery">Surgery</option>
                                        <option value="Emergency Care">Emergency Care</option>
                                        <option value="Grooming">Grooming</option>
                                        <option value="Laboratory Services">Laboratory Services</option>
                                    </select>
                                </div>

                                {/* Preferred Date picker */}
                                <div>
                                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Preferred Date</label>
                                    <input 
                                        type="date" 
                                        value={apptSelectedDate} 
                                        onChange={(e) => setApptSelectedDate(e.target.value)}
                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-olive text-slate-700 font-bold cursor-pointer"
                                    />
                                </div>

                                {/* Time slot selectors */}
                                <div className="sm:col-span-2 space-y-2.5">
                                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Available Time Slots</label>
                                    <div className="grid grid-cols-3 gap-3">
                                        {['09:00 AM', '10:30 AM', '02:15 PM', '03:45 PM', '04:30 PM', '05:00 PM'].map((slot, i) => {
                                            const isActive = apptSelectedTime === slot;
                                            const isDisabled = slot === '05:00 PM'; // Disable 5:00 PM like screenshot
                                            return (
                                                <button
                                                    key={i}
                                                    type="button"
                                                    disabled={isDisabled}
                                                    onClick={() => setApptSelectedTime(slot)}
                                                    className={`py-3.5 px-2 rounded-xl text-center text-xs font-bold transition-all cursor-pointer border ${
                                                        isActive 
                                                            ? 'bg-[#043927] border-[#043927] text-white shadow-sm' 
                                                            : isDisabled 
                                                            ? 'bg-slate-50 border-slate-100 text-slate-350 cursor-not-allowed border-dashed'
                                                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                                                    }`}
                                                >
                                                    {slot}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 3. Administrative Notes */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm space-y-5">
                            <div className="flex items-center space-x-3 text-brand-olive">
                                <span className="p-2 bg-[#FAF8F5] text-brand-olive rounded-xl border border-slate-100">
                                    <FileText size={18} className="text-[#043927]" />
                                </span>
                                <h3 className="text-base sm:text-lg font-bold font-serif">
                                    Administrative Notes
                                </h3>
                            </div>

                            <textarea 
                                value={apptAdminNotes}
                                onChange={(e) => setApptAdminNotes(e.target.value)}
                                placeholder="Add specific clinical notes or special requests for this visit..."
                                rows="4"
                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-olive text-xs font-semibold text-slate-700"
                            ></textarea>
                        </div>
                    </div>

                    {/* Right Summary sidebar */}
                    <div className="lg:col-span-1">
                        
                        {/* Booking Summary card */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-md overflow-hidden flex flex-col text-left">
                            
                            {/* Summary Header */}
                            <div className="bg-[#043927] text-white p-5 space-y-1">
                                <h3 className="text-base font-bold font-serif">
                                    Booking Summary
                                </h3>
                                <p className="text-[10px] text-[#A7F3D0] font-bold uppercase tracking-wider">
                                    Review details before confirming
                                </p>
                            </div>

                            {/* Summary Details Checklist */}
                            <div className="p-6 sm:p-8 space-y-5 flex-1 font-sans text-xs">
                                
                                {/* Item 1: Patient */}
                                <div className="flex justify-between items-start">
                                    <div className="space-y-0.5">
                                        <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                                            Patient
                                        </span>
                                        <span className="font-extrabold text-slate-800 text-xs">
                                            {selectedPetForAppt ? `${selectedPetForAppt.name} (${selectedPetForAppt.breed})` : 'Select patient pet'}
                                        </span>
                                    </div>
                                    {selectedPetForAppt && (
                                        <span className="text-emerald-500 bg-emerald-50 p-1 rounded-full shrink-0">
                                            <Check size={12} className="stroke-[3]" />
                                        </span>
                                    )}
                                </div>

                                {/* Item 2: Veterinarian */}
                                <div className="flex justify-between items-start">
                                    <div className="space-y-0.5">
                                        <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                                            Veterinarian
                                        </span>
                                        <span className="font-extrabold text-slate-800 text-xs">
                                            {selectedVetForAppt || 'Select shift vet'}
                                        </span>
                                    </div>
                                    {selectedVetForAppt && (
                                        <span className="text-emerald-500 bg-emerald-50 p-1 rounded-full shrink-0">
                                            <Check size={12} className="stroke-[3]" />
                                        </span>
                                    )}
                                </div>

                                {/* Item 3: Date & Time */}
                                <div className="flex justify-between items-start">
                                    <div className="space-y-0.5">
                                        <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                                            Date & Time
                                        </span>
                                        <span className="font-extrabold text-slate-800 text-xs">
                                            {getFormattedReviewDate()} &bull; {apptSelectedTime}
                                        </span>
                                    </div>
                                    {apptSelectedDate && apptSelectedTime && (
                                        <span className="text-emerald-500 bg-emerald-50 p-1 rounded-full shrink-0">
                                            <Check size={12} className="stroke-[3]" />
                                        </span>
                                    )}
                                </div>

                                {/* Item 4: Service */}
                                <div className="flex justify-between items-start">
                                    <div className="space-y-0.5">
                                        <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                                            Service
                                        </span>
                                        <span className="font-extrabold text-slate-800 text-xs">
                                            {apptSelectedType}
                                        </span>
                                    </div>
                                    {apptSelectedType && (
                                        <span className="text-emerald-500 bg-emerald-50 p-1 rounded-full shrink-0">
                                            <Check size={12} className="stroke-[3]" />
                                        </span>
                                    )}
                                </div>

                                {/* Divider line */}
                                <div className="border-t border-slate-100 pt-4 mt-6">
                                    <div className="flex justify-between items-center text-xs font-bold">
                                        <span className="text-slate-400 uppercase tracking-widest text-[9px]">
                                            Estimated Fee
                                        </span>
                                        <span className="text-lg font-serif font-bold text-[#043927]">
                                            {getEstimatedFee()}
                                        </span>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="space-y-3 pt-6">
                                    <button 
                                        onClick={handleConfirmBooking}
                                        className="w-full py-3.5 bg-[#043927] hover:bg-[#022A1D] text-white font-extrabold rounded-xl shadow-md transition-all text-xs flex items-center justify-center space-x-2 cursor-pointer border-0"
                                    >
                                        <span>Confirm Booking</span>
                                        <ChevronRight size={14} className="rotate-0 shrink-0" />
                                    </button>
                                    <button 
                                        onClick={() => { setApptSubView('main'); }}
                                        className="w-full py-3.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-extrabold rounded-xl text-center text-xs transition-all cursor-pointer bg-white"
                                    >
                                        Cancel & Discard
                                    </button>
                                </div>
                            </div>

                            {/* Booking Notice Shield Footer */}
                            <div className="bg-[#FAF8F5] border-t border-slate-100 p-4 text-[10px] text-slate-450 leading-relaxed font-semibold flex items-start space-x-3.5">
                                <ShieldCheck size={16} className="text-[#0F766E] shrink-0 mt-0.5" />
                                <span>Booking will be added to the clinic schedule immediately. Confirmation SMS and Email will be dispatched to the owner.</span>
                            </div>
                        </div>

                    </div>

                </div>
            </div>
        );
    };

    // Sub-view 3: Appointment Confirmed Success Screen
    const renderAppointmentConfirmed = () => {
        const appt = lastBookedAppointment || {
            id: '0782',
            pet_name: 'Buddy',
            breed: 'Golden Retriever',
            avatar: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=150',
            vet_name: 'Dr. Niluka Fernando',
            date: '2023-11-24',
            time: '02:15 PM',
            type: 'General Checkup',
            notes: 'Patient has a history of seasonal allergies. Owner requested a weight check during the consultation. Please ensure the digital records from the suburban clinic branch are synced before arrival.',
            fee: '$85.00'
        };

        const getFormattedConfirmedDate = (dateStr) => {
            try {
                const dateObj = new Date(dateStr);
                if (isNaN(dateObj.getTime())) return 'Nov 24, 2023';
                return dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            } catch(e) {
                return 'Nov 24, 2023';
            }
        };

        const handleResetBooking = (targetView) => {
            // Clear inputs
            setSelectedPetForAppt(null);
            setSelectedVetForAppt('');
            setApptSelectedDate('2023-11-24');
            setApptSelectedTime('02:15 PM');
            setApptSelectedType('General Checkup');
            setApptAdminNotes('');
            setNewApptPetSearch('');
            setApptSubView(targetView);
        };

        const handleSendEmail = () => {
            showToast('Confirmation email dispatched to owner successfully!', 'success');
        };

        return (
            <div className="space-y-6 text-left font-sans bg-[#FAF8F5] pb-8">
                {/* Search Bar header */}
                <div className="relative max-w-md w-full">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <Search size={16} />
                    </span>
                    <input 
                        type="text" 
                        placeholder="Search clinics, patients, or appointments..." 
                        className="w-full pl-11 pr-4 py-3 bg-white rounded-2xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-700 shadow-sm"
                        readOnly
                    />
                </div>

                {/* Top Success Banner Card */}
                <div className="bg-white rounded-[2rem] border border-slate-100 p-8 shadow-sm flex flex-col items-center justify-center text-center space-y-4 relative overflow-hidden">
                    <div className="text-emerald-500 bg-emerald-50 p-2.5 rounded-full shadow-xs">
                        <Check size={28} className="stroke-[3]" />
                    </div>
                    <h2 className="text-2.5xl font-bold font-serif text-brand-olive leading-tight">
                        Appointment Confirmed
                    </h2>
                    <span className="inline-block bg-[#EEF2F6] text-slate-700 text-[10px] font-extrabold px-4 py-1.5 rounded-full uppercase tracking-wider">
                        REF NUMBER #PCR-2025-{appt.id.toString().padStart(4, '0')}
                    </span>
                </div>

                {/* Two-Column Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left Column: Summary Card */}
                    <div className="lg:col-span-2 bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm space-y-6">
                        <div className="flex justify-between items-center border-b border-slate-50 pb-4">
                            <h3 className="text-base sm:text-lg font-bold font-serif text-[#043927]">
                                Appointment Summary
                            </h3>
                            <span className="px-3 py-1 rounded-full text-emerald-700 bg-emerald-50 border border-emerald-100/50 text-[10px] font-bold">
                                Clinic Verified
                            </span>
                        </div>

                        <div className="space-y-6">
                            {/* Patient Detail Row */}
                            <div className="flex justify-between items-center">
                                <div className="flex items-center space-x-3.5">
                                    <div className="w-11 h-11 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-100">
                                        <img src={appt.avatar} alt={appt.pet_name} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="text-left font-sans">
                                        <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">PATIENT</span>
                                        <span className="font-extrabold text-slate-800 text-xs mt-1 block">
                                            {appt.pet_name} ({appt.breed})
                                        </span>
                                    </div>
                                </div>
                                <button className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-50 cursor-pointer border-0 bg-transparent">
                                    <ExternalLink size={14} />
                                </button>
                            </div>

                            {/* Veterinarian Detail Row */}
                            <div className="flex items-center space-x-3.5">
                                <span className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-100 text-slate-650 text-xs font-bold flex items-center justify-center shrink-0">
                                    <User size={18} className="text-slate-500" />
                                </span>
                                <div className="text-left font-sans">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">VETERINARIAN</span>
                                    <span className="font-extrabold text-slate-800 text-xs mt-1 block">
                                        {appt.vet_name} &bull; Internal Medicine
                                    </span>
                                </div>
                            </div>

                            {/* Date/Time and Service Details cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                                {/* Date & Time card */}
                                <div className="bg-[#FAF8F5]/85 border border-[#E2ECE7]/45 rounded-2xl p-4.5 text-left font-sans flex items-start space-x-3.5">
                                    <span className="p-2 bg-white text-slate-500 border border-slate-150 rounded-xl shrink-0">
                                        <Calendar size={14} className="text-slate-500" />
                                    </span>
                                    <div className="space-y-0.5">
                                        <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">DATE & TIME</span>
                                        <span className="font-extrabold text-slate-800 text-xs mt-1 block leading-tight">
                                            {getFormattedConfirmedDate(appt.date)} &bull; {appt.time}
                                        </span>
                                    </div>
                                </div>

                                {/* Service Type card */}
                                <div className="bg-[#FAF8F5]/85 border border-[#E2ECE7]/45 rounded-2xl p-4.5 text-left font-sans flex items-start space-x-3.5">
                                    <span className="p-2 bg-white text-slate-500 border border-slate-150 rounded-xl shrink-0">
                                        <Activity size={14} className="text-slate-500" />
                                    </span>
                                    <div className="space-y-0.5">
                                        <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">SERVICE TYPE</span>
                                        <span className="font-extrabold text-slate-800 text-xs mt-1 block leading-tight">
                                            {appt.type}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Total fee display row */}
                            <div className="bg-[#043927] text-white p-4.5 rounded-2xl flex justify-between items-center text-xs font-bold font-sans mt-4">
                                <div className="space-y-0.5">
                                    <span className="block text-[8px] font-bold text-emerald-300 uppercase tracking-widest leading-none">TOTAL PROFESSIONAL FEE</span>
                                    <span className="text-xl font-serif font-bold text-white block mt-1">{appt.fee}</span>
                                </div>
                                <span className="text-emerald-300 p-1 bg-emerald-950 rounded-lg">
                                    <ShieldCheck size={18} className="text-emerald-400" />
                                </span>
                            </div>

                        </div>
                    </div>

                    {/* Right Column: Administrative Notes & Actions */}
                    <div className="space-y-6">
                        
                        {/* Administrative Notes Card */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm space-y-4 text-left">
                            <div className="flex items-center space-x-2 text-brand-olive border-b border-slate-50 pb-3">
                                <FileText size={16} className="text-[#043927]" />
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Administrative Notes
                                </h3>
                            </div>

                            <div className="border-l-4 border-emerald-500 bg-slate-50/40 p-4 rounded-r-2xl italic text-slate-650 leading-relaxed text-xs">
                                "{appt.notes}"
                            </div>

                            <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-bold pt-1.5">
                                <Clock size={12} />
                                <span>Last updated: Just now by Sarah A.</span>
                            </div>
                        </div>

                        {/* Available Actions Options Card */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm space-y-5 text-left">
                            <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                AVAILABLE ACTIONS
                            </h3>

                            <div className="space-y-3 font-sans text-xs">
                                {/* View in Schedule */}
                                <button 
                                    onClick={() => handleResetBooking('main')}
                                    className="w-full py-3.5 bg-[#043927] hover:bg-[#022A1D] text-white font-extrabold rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer border-0"
                                >
                                    <Calendar size={14} />
                                    <span>View in Schedule</span>
                                </button>

                                {/* New Appointment */}
                                <button 
                                    onClick={() => handleResetBooking('new-appointment')}
                                    className="w-full py-3.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-extrabold rounded-xl transition-all flex items-center justify-center space-x-2 bg-white cursor-pointer"
                                >
                                    <PlusCircle size={14} className="text-slate-500" />
                                    <span>New Appointment</span>
                                </button>

                                {/* Send Confirmation Email */}
                                <button 
                                    onClick={handleSendEmail}
                                    className="w-full py-3 text-slate-500 hover:text-slate-800 font-bold transition-all flex items-center justify-center space-x-2 cursor-pointer border-0 bg-transparent"
                                >
                                    <Mail size={14} className="text-slate-400" />
                                    <span>Send Confirmation Email</span>
                                </button>
                            </div>
                        </div>

                    </div>

                </div>

                {/* Footer confirmation legal */}
                <div className="text-center text-[10px] text-slate-400 font-bold leading-relaxed pt-2">
                    This confirmation is part of the clinical record for #PCR-2025-{appt.id.toString().padStart(4, '0')}.<br />
                    For any modifications, please use the <span className="text-[#043927] hover:underline cursor-pointer">Reschedule Portal</span>.
                </div>
            </div>
        );
    };

    const renderOverview = () => {
        const vetSchedules = [
            { initials: 'SJ', name: 'Dr. Sarah Jenkins', specialty: 'General Practice • Surgery', hours: '08:00 AM - 04:00 PM', status: 'On Shift', statusType: 'on-shift' },
            { initials: 'MC', name: 'Dr. Michael Chen', specialty: 'Dermatology', hours: '10:00 AM - 06:00 PM', status: 'Upcoming', statusType: 'upcoming' },
            { initials: 'AL', name: 'Dr. Amanda Lee', specialty: 'Emergency Care', hours: 'Off Duty', status: 'Return tomorrow', statusType: 'off-duty' }
        ];

        return (
            <div className="space-y-8 text-left font-sans bg-[#FAF8F5]">
                {/* Admin Overview Header title */}
                <div className="space-y-1">
                    <h1 className="text-3.5xl font-bold font-serif text-brand-olive tracking-tight">
                        Admin Overview
                    </h1>
                    <p className="text-slate-400 text-xs sm:text-sm font-semibold">
                        Real-time metrics and system management.
                    </p>
                </div>

                {/* Real-time stats row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Daily Appointments */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between h-36 relative overflow-hidden">
                        <div className="flex justify-between items-start">
                            <span className="p-2.5 bg-[#EAF1ED] text-brand-olive rounded-xl">
                                <Calendar size={20} />
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide bg-emerald-100 text-[#059669]">
                                ↗ +12% Today
                            </span>
                        </div>
                        <div className="space-y-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">TOTAL DAILY APPOINTMENTS</span>
                            <h3 className="text-3.5xl font-bold font-serif text-brand-olive leading-none">{stats.total_appointments || 142}</h3>
                        </div>
                    </div>

                    {/* Active Emergency Alerts */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between h-36 relative overflow-hidden">
                        <div className="flex justify-between items-start">
                            <span className="p-2.5 bg-rose-50 text-rose-600 rounded-xl">
                                <ShieldAlert size={20} />
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide bg-rose-600 text-white">
                                Requires Action
                            </span>
                        </div>
                        <div className="space-y-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">ACTIVE EMERGENCY ALERTS</span>
                            <h3 className="text-3.5xl font-bold font-serif text-rose-600 leading-none">{stats.pending_emergencies || 3}</h3>
                        </div>
                        {/* Faint triangle warning watermark */}
                        <div className="absolute right-2 -bottom-2 opacity-5 text-rose-600 select-none pointer-events-none">
                            <ShieldAlert size={96} />
                        </div>
                    </div>

                    {/* New Registrations */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between h-36 relative overflow-hidden">
                        <div className="flex justify-between items-start">
                            <span className="p-2.5 bg-[#EFF6FF] text-blue-600 rounded-xl">
                                <UserPlus size={20} />
                            </span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                                This Week
                            </span>
                        </div>
                        <div className="space-y-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">NEW REGISTRATIONS (WEEK)</span>
                            <h3 className="text-3.5xl font-bold font-serif text-brand-olive leading-none">{stats.new_registrations_30_days || 84}</h3>
                        </div>
                    </div>
                </div>

                {/* Main Body Column Split */}
                <div className="grid lg:grid-cols-12 gap-8 items-start">
                    
                    {/* Left Column (span 8) - Vet schedules */}
                    <div className="lg:col-span-8 bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 space-y-6 shadow-sm">
                        <div className="flex flex-col space-y-1 text-left">
                            <h3 className="text-xl font-bold font-serif text-brand-olive">Veterinarian Schedules</h3>
                            {/* Accent line indicator */}
                            <div className="w-16 h-1 bg-[#93F5C3] rounded-full"></div>
                        </div>

                        <div className="divide-y divide-slate-50">
                            {vetSchedules.map((vet, i) => {
                                const isOnShift = vet.statusType === 'on-shift';
                                const isUpcoming = vet.statusType === 'upcoming';
                                return (
                                    <div key={i} className="py-4.5 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                                        <div className="flex items-center space-x-3.5 min-w-0">
                                            <span className="w-11 h-11 bg-slate-50 text-slate-600 font-bold rounded-2xl flex items-center justify-center border border-slate-100 shadow-sm text-sm">
                                                {vet.initials}
                                            </span>
                                            <div className="text-left min-w-0">
                                                <h4 className="font-bold text-sm text-slate-800 truncate">{vet.name}</h4>
                                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{vet.specialty}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center space-x-6 text-right shrink-0">
                                            <div className="space-y-0.5">
                                                <p className="text-xs font-bold text-slate-800">{vet.hours}</p>
                                                <span className={`text-[10px] font-extrabold uppercase tracking-wide flex items-center justify-end space-x-1 ${
                                                    isOnShift ? 'text-[#059669]' : isUpcoming ? 'text-slate-550' : 'text-slate-400'
                                                }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full inline-block ${
                                                        isOnShift ? 'bg-[#059669]' : isUpcoming ? 'bg-amber-400' : 'bg-slate-300'
                                                    }`}></span>
                                                    <span>{vet.status}</span>
                                                </span>
                                            </div>
                                            <button type="button" className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl cursor-pointer border-0 bg-transparent">
                                                <MoreVertical size={16} />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* View Full Schedule Trigger link */}
                        <div className="pt-2">
                            <button 
                                type="button" 
                                className="text-xs font-bold text-[#059669] hover:underline flex items-center space-x-1 border-0 bg-transparent cursor-pointer"
                            >
                                <span>View Full Schedule</span>
                                <span>&rarr;</span>
                            </button>
                        </div>
                    </div>

                    {/* Right Column (span 4) */}
                    <div className="lg:col-span-4 space-y-6">
                        {/* Quick Actions Card */}
                        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-5 text-left">
                            <h3 className="font-bold text-slate-800 text-sm font-serif">Quick Actions</h3>
                            
                            <div className="space-y-3.5">
                                <button 
                                    type="button"
                                    onClick={() => setSubTab('create-vet')}
                                    className="w-full p-4 bg-[#EFF6FF] hover:bg-blue-100/80 text-blue-700 font-bold rounded-2xl text-xs flex items-center space-x-3 border-0 cursor-pointer transition-colors"
                                >
                                    <span className="p-2 bg-white text-blue-600 rounded-xl shadow-sm"><UserPlus size={16} /></span>
                                    <span>Add New Staff</span>
                                </button>

                                <button 
                                    type="button"
                                    className="w-full p-4 bg-[#F0FDF4] hover:bg-emerald-100/80 text-[#059669] font-bold rounded-2xl text-xs flex items-center space-x-3 border-0 cursor-pointer transition-colors"
                                >
                                    <span className="p-2 bg-white text-emerald-600 rounded-xl shadow-sm"><Megaphone size={16} /></span>
                                    <span>System Announcement</span>
                                </button>
                            </div>
                        </div>

                        {/* System Health Card */}
                        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-5 text-left">
                            <h3 className="font-bold text-slate-800 text-sm font-serif">System Health</h3>
                            
                            <div className="space-y-4">
                                {/* Server load progress */}
                                <div className="space-y-1 text-xs">
                                    <div className="flex justify-between font-bold text-slate-700">
                                        <span>Server Load</span>
                                        <span>24%</span>
                                    </div>
                                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                        <div className="bg-[#059669] h-full rounded-full" style={{ width: '24%' }}></div>
                                    </div>
                                </div>

                                {/* DB sync progress */}
                                <div className="space-y-1 text-xs">
                                    <div className="flex justify-between font-bold text-slate-700">
                                        <span>Database Sync</span>
                                        <span>99%</span>
                                    </div>
                                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                        <div className="bg-[#059669] h-full rounded-full" style={{ width: '99%' }}></div>
                                    </div>
                                </div>

                                {/* Last backup label footer */}
                                <div className="flex items-center space-x-1.5 text-[10px] text-slate-450 font-bold border-t border-slate-50 pt-3">
                                    <History size={13} className="text-slate-400" />
                                    <span>Last backup: 2 hours ago</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    // Sub-view: Clinical Report Session Upload wizard
    const renderPatientSessionUpload = (patient) => {
        const handleCancelSession = () => {
            setPatientSessionUploadActive(false);
        };

        const handleSaveFinalize = () => {
            showToast('Clinical session report saved and finalized successfully!', 'success');
            setPatientSessionUploadActive(false);
        };

        return (
            <div className="space-y-6 text-left font-sans bg-[#FAF8F5] pb-8">
                {/* Search Bar header */}
                <div className="relative max-w-md w-full">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <Search size={16} />
                    </span>
                    <input 
                        type="text" 
                        placeholder="Search patients, reports, or records..." 
                        className="w-full pl-11 pr-4 py-3 bg-white rounded-2xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-700 shadow-sm"
                        readOnly
                    />
                </div>

                {/* Breadcrumbs & Header Controls Row */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1 text-left font-sans">
                        <div className="flex items-center space-x-1.5 text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">
                            <span className="hover:underline cursor-pointer">Patients</span>
                            <ChevronRight size={10} className="text-slate-300 stroke-[3]" />
                            <span className="hover:underline cursor-pointer">{patient.name}</span>
                            <ChevronRight size={10} className="text-slate-300 stroke-[3]" />
                            <span className="text-slate-655">New Upload</span>
                        </div>
                        <h1 className="text-3.5xl font-bold font-serif text-brand-olive tracking-tight mt-1.5">
                            Upload Clinical Report
                        </h1>
                    </div>

                    <div className="flex items-center space-x-3.5 shrink-0 w-full sm:w-auto">
                        <button 
                            onClick={handleCancelSession}
                            className="px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-755 font-bold rounded-xl text-xs shadow-sm border border-slate-200 transition-all cursor-pointer w-full sm:w-auto"
                        >
                            Cancel session
                        </button>
                        <button 
                            onClick={handleSaveFinalize}
                            className="px-5 py-2.5 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer border-0 w-full sm:w-auto"
                        >
                            Save and Finalize
                        </button>
                    </div>
                </div>

                {/* Two-Column Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left Column (2/3 width) - Patient summary & timeline */}
                    <div className="lg:col-span-2 space-y-6">
                        
                        {/* Patient Summary Card */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                            <div className="flex items-center space-x-4.5">
                                {/* Avatar check block */}
                                <div className="relative shrink-0">
                                    <div className="w-14 h-14 rounded-2xl overflow-hidden bg-slate-100 border border-slate-100 shadow-xs">
                                        <img src={patient.avatar} alt={patient.name} className="w-full h-full object-cover" />
                                    </div>
                                    <span className="absolute bottom-0 right-0 p-0.5 bg-emerald-500 text-white rounded-full border-2 border-white shadow-sm flex items-center justify-center translate-x-1 translate-y-1">
                                        <Check size={8} className="stroke-[4.5]" />
                                    </span>
                                </div>

                                {/* Name & Breed */}
                                <div className="text-left font-sans">
                                    <div className="flex items-center space-x-2">
                                        <h2 className="text-2.5xl font-bold font-serif text-brand-olive leading-tight">
                                            {patient.name}
                                        </h2>
                                        <span className="bg-[#E6FDF4] text-[#10B981] text-[9px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                                            Active Session
                                        </span>
                                    </div>
                                    <p className="text-xs font-semibold text-slate-400 mt-1 uppercase tracking-wide">
                                        {patient.breed} &bull; ID: #PC-9921
                                    </p>
                                </div>
                            </div>

                            {/* Vitals Cards Grid */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full sm:w-auto">
                                <div className="bg-[#FAF8F5]/85 border border-[#E2ECE7]/45 rounded-2xl p-3 text-left min-w-[90px]">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">AGE</span>
                                    <span className="font-extrabold text-slate-850 text-xs mt-1.5 block leading-none">{patient.age || '3 Years'}</span>
                                </div>
                                <div className="bg-[#FAF8F5]/85 border border-[#E2ECE7]/45 rounded-2xl p-3 text-left min-w-[90px]">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">SEX</span>
                                    <span className="font-extrabold text-slate-855 text-xs mt-1.5 block leading-none">{patient.gender || 'Male'}</span>
                                </div>
                                <div className="bg-[#FAF8F5]/85 border border-[#E2ECE7]/45 rounded-2xl p-3 text-left min-w-[90px]">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">WEIGHT</span>
                                    <span className="font-extrabold text-slate-855 text-xs mt-1.5 block leading-none">{patient.weight || '28.0 kg'}</span>
                                </div>
                                <div className="bg-[#FAF8F5]/85 border border-[#E2ECE7]/45 rounded-2xl p-3 text-left min-w-[90px]">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">LAST VISIT</span>
                                    <span className="font-extrabold text-slate-855 text-xs mt-1.5 block leading-none">Oct 12</span>
                                </div>
                            </div>
                        </div>

                        {/* Session Timeline card */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm space-y-6">
                            <div className="flex justify-between items-center border-b border-slate-50 pb-4">
                                <h3 className="text-base sm:text-lg font-bold font-serif text-brand-olive">
                                    Session Timeline
                                </h3>
                                <button className="p-1 text-slate-400 hover:text-slate-650 rounded-xl cursor-pointer border-0 bg-transparent">
                                    <History size={16} />
                                </button>
                            </div>

                            <div className="relative border-l border-slate-100 pl-6 ml-2.5 space-y-6">
                                
                                {/* 1. Diagnosis Section */}
                                <div className="relative">
                                    <span className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white shadow-xs flex items-center justify-center">
                                        <Check size={8} className="text-white stroke-[4.5]" />
                                    </span>
                                    <div className="space-y-2 text-left">
                                        <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">CLINICAL DIAGNOSIS / SICKNESS REPORT</span>
                                        <h4 className="font-extrabold text-slate-800 text-sm leading-tight">Annual Wellness Checkup & Vaccination</h4>
                                        
                                        {/* Diagnosis block */}
                                        <div className="bg-[#FAF8F5]/85 border border-[#E2ECE7]/30 rounded-2xl p-4.5 space-y-3 font-sans">
                                            <p className="italic text-slate-655 leading-relaxed text-xs">
                                                Patient shows excellent vital signs. Administered annual boosters. No signs of joint pain or dental issues.
                                            </p>
                                            <div className="flex justify-between items-center text-[8px] font-bold border-t border-slate-100/60 pt-3">
                                                <span className="text-slate-400 uppercase tracking-wide">VACCINE BATCH / SERIAL NUMBER</span>
                                                <span className="text-slate-700 tracking-wider font-mono">#RV-2024-009-BETA</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* 2. Medications Section */}
                                <div className="relative">
                                    <span className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white shadow-xs flex items-center justify-center">
                                        <Check size={8} className="text-white stroke-[4.5]" />
                                    </span>
                                    <div className="space-y-3 text-left">
                                        <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">RECOMMENDED MEDICATIONS</span>
                                        
                                        <div className="space-y-2 max-w-md">
                                            <div className="bg-slate-50 border border-slate-150 rounded-xl px-4 py-3 flex justify-between items-center text-xs font-bold text-slate-755">
                                                <span>Heartgard Plus</span>
                                                <span className="text-slate-400 font-semibold text-[10px]">1 Chewable / Monthly</span>
                                            </div>
                                            <div className="bg-slate-50 border border-slate-150 rounded-xl px-4 py-3 flex justify-between items-center text-xs font-bold text-slate-755">
                                                <span>NexGard</span>
                                                <span className="text-slate-400 font-semibold text-[10px]">1 Tablet / Monthly</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* 3. Notes Section */}
                                <div className="relative">
                                    <span className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white shadow-xs flex items-center justify-center">
                                        <Check size={8} className="text-white stroke-[4.5]" />
                                    </span>
                                    <div className="space-y-2.5 text-left">
                                        <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">ADDITIONAL NOTES & GUIDANCE</span>
                                        
                                        <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-655 font-medium leading-relaxed">
                                            <li>Monitor injection site for 24 hours for any swelling.</li>
                                            <li>Maintain current high-protein diet.</li>
                                            <li>Schedule follow-up dental cleaning in 6 months.</li>
                                        </ul>
                                    </div>
                                </div>

                                {/* 4. Finalize Session upload trigger */}
                                <div className="relative">
                                    <span className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-emerald-555 border-2 border-white shadow-xs flex items-center justify-center">
                                        <Check size={8} className="text-white stroke-[4.5]" />
                                    </span>
                                    <div className="space-y-3 text-left">
                                        <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">FINALIZE SESSION RECORDS</span>
                                        
                                        <div className="border border-dashed border-slate-200 rounded-2xl p-4.5 flex justify-center bg-slate-50/20">
                                            <button 
                                                onClick={handleSaveFinalize}
                                                className="px-6 py-2.5 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-xl text-xs flex items-center space-x-2 transition-all cursor-pointer border-0 shadow-sm"
                                            >
                                                <Upload size={14} />
                                                <span>Upload Medical Reports</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>

                    </div>

                    {/* Right Column (1/3 width) - Assigned Vet & Upload zone */}
                    <div className="space-y-6 text-left font-sans">
                        
                        {/* Assigned Vet Card */}
                        <div className="bg-[#043927] text-white rounded-[2rem] p-6 shadow-md space-y-5">
                            <span className="block text-[8px] font-bold text-emerald-300 uppercase tracking-widest leading-none">ASSIGNED VETERINARIAN</span>
                            
                            <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 rounded-full overflow-hidden border border-emerald-800 shrink-0 bg-slate-100">
                                    <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150" alt="Dr. Niluka Fernando" className="w-full h-full object-cover" />
                                </div>
                                <div className="space-y-0.5">
                                    <h4 className="font-extrabold text-sm leading-tight text-white">Dr. Niluka Fernando</h4>
                                    <span className="block text-[10px] text-emerald-300 font-semibold leading-none">Senior Surgical Resident</span>
                                </div>
                            </div>

                            <div className="border-t border-emerald-900/60 pt-4 space-y-3.5 text-xs text-emerald-100 font-medium">
                                <div className="flex items-center space-x-2.5">
                                    <Activity size={14} className="text-emerald-300 shrink-0" />
                                    <span>Surgical & Internal Medicine</span>
                                </div>
                                <div className="flex items-center space-x-2.5">
                                    <Clock size={14} className="text-emerald-300 shrink-0" />
                                    <span>Shift: 08:00 – 17:00</span>
                                </div>
                            </div>
                        </div>

                        {/* Upload Medical Reports widget card */}
                        <div className="bg-slate-50 border border-slate-150 border-dashed rounded-[2rem] p-6 text-center flex flex-col items-center justify-center space-y-4 py-8 shadow-xs">
                            <span className="p-3 bg-white border border-slate-150 rounded-2xl shadow-xs text-slate-500">
                                <Upload size={22} className="text-slate-455" />
                            </span>
                            <div className="space-y-1">
                                <h4 className="font-extrabold text-slate-800 text-sm leading-tight">Upload Medical Reports</h4>
                                <p className="text-[10px] text-slate-400 font-medium leading-normal max-w-[200px] mx-auto pt-1">
                                    Select clinical PDFs, X-Rays, or laboratory results to add to Buddy's record.
                                </p>
                            </div>
                            
                            <button 
                                onClick={handleSaveFinalize}
                                className="px-5 py-2.5 bg-[#043927] hover:bg-[#022A1D] text-white font-extrabold rounded-xl text-xs flex items-center space-x-1.5 transition-all cursor-pointer border-0 shadow-md"
                            >
                                <PlusCircle size={14} />
                                <span>Browse Files</span>
                            </button>

                            <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                                SUPPORTED: PDF, PNG, JPG, DICOM
                            </span>
                        </div>

                    </div>

                </div>
            </div>
        );
    };

    // Sub-view: Patient detailed health record file
    const renderPatientDetailView = (patient) => {
        const handleExportDetailFile = () => {
            showToast(`Medical record file exported for ${patient.name} successfully!`, 'success');
        };

        const handleUploadReport = () => {
            setPatientSessionUploadActive(true);
        };

        return (
            <div className="space-y-6 text-left font-sans bg-[#FAF8F5] pb-8">
                {/* Back button link row */}
                <button 
                    onClick={() => setActivePatientRecord(null)}
                    className="flex items-center space-x-2 text-xs font-bold text-slate-500 hover:text-slate-850 transition-all cursor-pointer border-0 bg-transparent"
                >
                    <ArrowLeft size={14} className="text-slate-550" />
                    <span>Back to Pet Database</span>
                </button>

                {/* Vitals Header Card */}
                <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                    <div className="flex items-center space-x-5">
                        {/* Avatar check block */}
                        <div className="relative shrink-0">
                            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 border border-slate-100 shadow-xs">
                                <img src={patient.avatar} alt={patient.name} className="w-full h-full object-cover" />
                            </div>
                            <span className="absolute bottom-0 right-0 p-1 bg-emerald-500 text-white rounded-full border-2 border-white shadow-sm flex items-center justify-center translate-x-1 translate-y-1">
                                <Check size={8} className="stroke-[4.5]" />
                            </span>
                        </div>

                        {/* Name and breed details */}
                        <div className="text-left font-sans">
                            <div className="flex items-center space-x-2.5">
                                <h2 className="text-2.5xl font-bold font-serif text-brand-olive leading-tight">
                                    {patient.name}
                                </h2>
                                <span className="inline-block bg-[#EAF1ED] text-emerald-800 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                                    {patient.pet_id}
                                </span>
                            </div>
                            <p className="text-xs font-semibold text-slate-400 mt-1 uppercase tracking-wide">
                                {patient.breed}
                            </p>
                        </div>
                    </div>

                    {/* Vitals list */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl w-full lg:w-auto">
                        <div className="bg-[#FAF8F5]/85 border border-[#E2ECE7]/45 rounded-2xl p-3.5 text-left min-w-[105px]">
                            <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">WEIGHT</span>
                            <span className="font-extrabold text-slate-800 text-sm mt-1.5 block leading-tight">{patient.weight || '28.0 kg'}</span>
                        </div>
                        <div className="bg-[#FAF8F5]/85 border border-[#E2ECE7]/45 rounded-2xl p-3.5 text-left min-w-[105px]">
                            <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">AGE</span>
                            <span className="font-extrabold text-slate-800 text-sm mt-1.5 block leading-tight">{patient.age || '3 Years'}</span>
                        </div>
                        <div className="bg-[#FAF8F5]/85 border border-[#E2ECE7]/45 rounded-2xl p-3.5 text-left min-w-[105px]">
                            <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">GENDER</span>
                            <span className="font-extrabold text-slate-800 text-sm mt-1.5 block leading-tight">{patient.gender || 'Male'}</span>
                        </div>
                        <div className="bg-[#FAF8F5]/85 border border-[#E2ECE7]/45 rounded-2xl p-3.5 text-left min-w-[105px]">
                            <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">OWNER</span>
                            <span className="font-extrabold text-slate-800 text-sm mt-1.5 block leading-tight truncate">{patient.owner_name}</span>
                        </div>
                    </div>

                    {/* Header Action Buttons */}
                    <div className="flex sm:flex-col items-stretch gap-2.5 shrink-0 w-full sm:w-auto">
                        <button 
                            onClick={handleExportDetailFile}
                            className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-755 font-bold rounded-xl text-xs shadow-sm border border-slate-200 transition-all flex items-center justify-center space-x-1.5 cursor-pointer w-full"
                        >
                            <Download size={13} className="text-slate-550" />
                            <span>Export File</span>
                        </button>
                        <button 
                            onClick={handleUploadReport}
                            className="px-4 py-2.5 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-xl text-xs shadow-md transition-all flex items-center justify-center space-x-1.5 cursor-pointer border-0 w-full"
                        >
                            <Upload size={13} />
                            <span>Upload Report</span>
                        </button>
                    </div>
                </div>

                {/* Main Two-Column Layout Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left Column (2/3 width) - Clinical Records Timeline */}
                    <div className="lg:col-span-2 bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm space-y-6">
                        <h3 className="text-base sm:text-lg font-bold font-serif text-brand-olive border-b border-slate-50 pb-4">
                            Clinical Records Timeline
                        </h3>

                        <div className="relative border-l border-slate-100 pl-6 ml-2.5 space-y-6">
                            
                            {/* Timeline Item 1: Abdominal Ultrasound */}
                            <div className="relative">
                                {/* Dot marker */}
                                <span className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-rose-500 border-2 border-white shadow-xs"></span>
                                <div className="space-y-2 text-left">
                                    <div className="flex justify-between items-center gap-2">
                                        <h4 className="font-bold text-slate-800 text-sm leading-tight">Abdominal Ultrasound</h4>
                                        <span className="bg-rose-50 border border-rose-100/50 text-rose-700 text-[8px] font-extrabold px-2 py-0.5 rounded-sm uppercase tracking-wider">
                                            Urgent Followup
                                        </span>
                                    </div>
                                    <p className="text-[10px] text-slate-400 font-semibold block mt-0.5 leading-none">
                                        Requested by <span className="text-slate-650 font-bold">Dr. Chen</span> &bull; May 19, 2024
                                    </p>
                                    
                                    {/* Callout box detail */}
                                    <div className="bg-[#FAF8F5]/85 border border-[#E2ECE7]/30 rounded-2xl p-4 italic text-slate-650 leading-relaxed text-xs">
                                        Note: Follow-up required for persistent gastrointestinal sensitivity reported during last visit.
                                    </div>
                                </div>
                            </div>

                            {/* Timeline Item 2: Annual Wellness Checkup */}
                            <div className="relative">
                                {/* Dot marker */}
                                <span className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white shadow-xs"></span>
                                <div className="space-y-1 text-left">
                                    <div className="flex justify-between items-center gap-2">
                                        <h4 className="font-bold text-slate-800 text-sm leading-tight">Annual Wellness Checkup</h4>
                                        <span className="bg-emerald-50 border border-emerald-100/50 text-emerald-700 text-[8px] font-extrabold px-2 py-0.5 rounded-sm uppercase tracking-wider">
                                            Completed
                                        </span>
                                    </div>
                                    <p className="text-[10px] text-slate-400 font-semibold block mt-0.5 leading-none">
                                        Conducted by <span className="text-slate-650 font-bold">Dr. Rodriguez</span> &bull; Oct 12, 2023
                                    </p>
                                </div>
                            </div>

                            {/* Timeline Item 3: Rabies Vaccine */}
                            <div className="relative">
                                {/* Dot marker */}
                                <span className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-slate-400 border-2 border-white shadow-xs"></span>
                                <div className="space-y-1 text-left">
                                    <div className="flex justify-between items-center gap-2">
                                        <h4 className="font-bold text-slate-800 text-sm leading-tight">Rabies Vaccine</h4>
                                        <span className="bg-slate-100 border border-slate-200/50 text-slate-700 text-[8px] font-extrabold px-2 py-0.5 rounded-sm uppercase tracking-wider">
                                            Routine
                                        </span>
                                    </div>
                                    <p className="text-[10px] text-slate-400 font-semibold block mt-0.5 leading-none">
                                        Administered by <span className="text-slate-650 font-bold">Dr. Chen</span> &bull; Sep 05, 2023
                                    </p>
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* Right Column (1/3 width) - Document Management */}
                    <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm space-y-4 text-left">
                        <div className="flex justify-between items-center border-b border-slate-50 pb-3">
                            <h3 className="text-base font-bold font-serif text-brand-olive">
                                Document Management
                            </h3>
                            <span className="bg-slate-100 text-slate-700 text-[8px] font-extrabold px-2.5 py-0.5 rounded-sm uppercase tracking-wider">
                                2 Files
                              </span>
                          </div>

                          <div className="space-y-3 font-sans text-xs">
                              {/* File 1: Wellness Summary */}
                              <a href="#view-wellness" className="block p-3.5 border border-slate-150 hover:bg-[#FAF8F5]/50 transition-all rounded-2xl flex items-center space-x-3 text-slate-700 hover:text-slate-800 no-underline cursor-pointer">
                                  <span className="p-2 bg-rose-50 text-rose-500 rounded-xl shrink-0">
                                      <FileText size={16} />
                                  </span>
                                  <div className="space-y-0.5 min-w-0">
                                      <h4 className="font-bold text-slate-800 text-xs truncate leading-tight">Wellness_Summary.pdf</h4>
                                      <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wide">OCT 12, 2023 &bull; 1.2 MB</span>
                                  </div>
                              </a>

                              {/* File 2: Blood Work */}
                              <a href="#view-bloodwork" className="block p-3.5 border border-slate-150 hover:bg-[#FAF8F5]/50 transition-all rounded-2xl flex items-center space-x-3 text-slate-700 hover:text-slate-800 no-underline cursor-pointer">
                                  <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
                                      <FileText size={16} />
                                  </span>
                                  <div className="space-y-0.5 min-w-0">
                                      <h4 className="font-bold text-slate-800 text-xs truncate leading-tight">Blood_Work.pdf</h4>
                                      <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wide">SEP 05, 2023 &bull; 840 KB</span>
                                  </div>
                              </a>
                          </div>
                      </div>

                  </div>

                  {/* Bottom Row - 3 Status Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {/* Weight Trend card */}
                      <div className="bg-[#2D312E] rounded-3xl border border-slate-800 p-5 shadow-md text-left flex flex-col justify-between h-28">
                          <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest block">WEIGHT TREND</span>
                          <div className="space-y-0.5">
                              <h3 className="text-3xl font-serif font-bold text-white leading-none">+0.5kg</h3>
                              <span className="text-[9px] text-slate-400 font-semibold block pt-0.5">since last visit</span>
                          </div>
                      </div>

                      {/* Clinic Status card */}
                      <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm text-left flex flex-col justify-between h-28">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">CLINIC STATUS</span>
                          <div className="flex items-center space-x-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm animate-pulse"></span>
                              <span className="font-extrabold text-slate-800 text-sm leading-none">Active Patient</span>
                          </div>
                      </div>

                      {/* Next Appointment card */}
                      <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm text-left flex flex-col justify-between h-28">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">NEXT APPOINTMENT</span>
                          <div className="space-y-0.5">
                              <span className="font-extrabold text-slate-800 text-sm leading-none block">June 15, 2024</span>
                              <span className="text-[9px] text-slate-400 font-semibold block pt-0.5">Scheduled for Post-Ultrasound Review</span>
                          </div>
                      </div>
                  </div>
              </div>
          );
      };

    // Sub-view: New Walk-in Check-in screen
    const renderNewWalkinCheckin = () => {
        const handleRegisterWalkinCheckinSubmit = async (e) => {
            if (e) e.preventDefault();
            try {
                const body = {
                    name: walkinForm.name || 'Luna',
                    species: walkinForm.species || 'Dog',
                    breed: walkinForm.breed || 'Golden Retriever',
                    age_years: walkinForm.age_years ? parseInt(walkinForm.age_years) : 2,
                    gender: walkinForm.gender || 'Male',
                    owner_first_name: walkinForm.owner_first_name || 'John',
                    owner_last_name: walkinForm.owner_last_name || 'Doe',
                    owner_email: walkinForm.owner_email || 'priyantha.p@email.com',
                    owner_phone: walkinForm.owner_phone || '+94 77 123 4567',
                    weight: walkinForm.weight || '12.5',
                    notes: walkinForm.notes || 'Routine checkup'
                };

                const res = await api.post('/pets', body);
                if (res.success) {
                    showToast('Walk-in patient registered and checked-in successfully!', 'success');
                    const patCode = `PAT-${Math.floor(1000 + Math.random() * 8999)}`;
                    setLastRegisteredWalkin({
                        patient_id: patCode,
                        owner_name: `${body.owner_first_name} ${body.owner_last_name}`,
                        pet_name: body.name,
                        breed: body.breed
                    });
                    setWalkinCheckinActive(false);
                    setWalkinSuccessActive(true);
                    // Clear inputs
                    setWalkinForm({ name: '', species: 'Dog', breed: '', owner_first_name: '', owner_last_name: '', owner_email: '', owner_phone: '', age_years: '' });
                    loadAdminData(); // Refresh list from server
                }
            } catch (err) {
                showToast(err.message, 'error');
            }
        };

        return (
            <div className="space-y-6 text-left font-sans bg-[#FAF8F5] pb-8">
                {/* Search Bar header */}
                <div className="relative max-w-md w-full">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <Search size={16} />
                    </span>
                    <input 
                        type="text" 
                        placeholder="Search patient IDs or owners..." 
                        className="w-full pl-11 pr-4 py-3 bg-white rounded-2xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-700 shadow-sm"
                        readOnly
                    />
                </div>

                {/* Page Title */}
                <div>
                    <h1 className="text-3xl font-bold font-serif text-brand-olive leading-tight">New Walk-in Check-in</h1>
                </div>

                {/* Columns Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left: Owner Information Card & Actions */}
                    <div className="lg:col-span-5 space-y-6">
                        <div className="bg-white rounded-[2rem] border border-slate-105 p-6 shadow-sm space-y-6">
                            <div className="flex items-center space-x-3 pb-3 border-b border-slate-100">
                                <span className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl">
                                    <User size={18} />
                                </span>
                                <h3 className="font-serif font-bold text-brand-olive text-lg leading-none">Owner Information</h3>
                            </div>
                            
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">First Name</label>
                                        <input 
                                            type="text" 
                                            value={walkinForm.owner_first_name}
                                            onChange={(e) => setWalkinForm({ ...walkinForm, owner_first_name: e.target.value })}
                                            placeholder="John"
                                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-semibold text-slate-705 focus:outline-none focus:ring-1 focus:ring-[#10B981]"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Last Name</label>
                                        <input 
                                            type="text" 
                                            value={walkinForm.owner_last_name}
                                            onChange={(e) => setWalkinForm({ ...walkinForm, owner_last_name: e.target.value })}
                                            placeholder="Doe"
                                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-semibold text-slate-705 focus:outline-none focus:ring-1 focus:ring-[#10B981]"
                                        />
                                    </div>
                                </div>
                                
                                <div className="space-y-1">
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Phone Number</label>
                                    <input 
                                        type="text" 
                                        value={walkinForm.owner_phone}
                                        onChange={(e) => setWalkinForm({ ...walkinForm, owner_phone: e.target.value })}
                                        placeholder="+94 77 XXX XXXX"
                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-semibold text-slate-705 focus:outline-none focus:ring-1 focus:ring-[#10B981]"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Email Address</label>
                                    <input 
                                        type="email" 
                                        value={walkinForm.owner_email}
                                        onChange={(e) => setWalkinForm({ ...walkinForm, owner_email: e.target.value })}
                                        placeholder="priyantha.p@email.com"
                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-semibold text-slate-705 focus:outline-none focus:ring-1 focus:ring-[#10B981]"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Actions block underneath Owner Info */}
                        <div className="flex flex-col space-y-3 max-w-[220px]">
                            <button 
                                type="button"
                                onClick={handleRegisterWalkinCheckinSubmit}
                                className="w-full py-3.5 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-2xl text-xs shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer border-0"
                            >
                                <ClipboardCheck size={14} />
                                <span>Register & Check-in</span>
                            </button>
                            <button 
                                type="button"
                                onClick={() => setWalkinCheckinActive(false)}
                                className="w-full py-3.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 font-bold rounded-2xl text-xs shadow-sm transition-all text-center cursor-pointer"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>

                    {/* Right: Pet Information Card */}
                    <div className="lg:col-span-7 bg-white rounded-[2rem] border border-slate-105 p-6 sm:p-8 shadow-sm space-y-6 text-xs font-semibold">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                            <div className="flex items-center space-x-3">
                                <span className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl">
                                    <PawPrint size={18} />
                                </span>
                                <h3 className="font-serif font-bold text-brand-olive text-lg leading-none">Pet Information</h3>
                            </div>
                            <button 
                                type="button"
                                onClick={() => showToast('Bulk pet entry modal opened...', 'success')}
                                className="text-xs font-bold text-[#10B981] hover:text-[#0b875d] flex items-center space-x-1 border-0 bg-transparent cursor-pointer"
                            >
                                <PlusCircle size={14} />
                                <span>Add Multiple Pets</span>
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Pet Name</label>
                                <input 
                                    type="text" 
                                    value={walkinForm.name}
                                    onChange={(e) => setWalkinForm({ ...walkinForm, name: e.target.value })}
                                    placeholder="e.g. Luna"
                                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-semibold text-slate-705 focus:outline-none focus:ring-1 focus:ring-[#10B981]"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Species</label>
                                <select 
                                    value={walkinForm.species}
                                    onChange={(e) => setWalkinForm({ ...walkinForm, species: e.target.value })}
                                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#10B981] cursor-pointer"
                                >
                                    <option value="Dog">Dog</option>
                                    <option value="Cat">Cat</option>
                                    <option value="Bird">Bird</option>
                                    <option value="Rabbit">Rabbit</option>
                                    <option value="Exotic">Exotic</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Breed</label>
                                <input 
                                    type="text" 
                                    value={walkinForm.breed}
                                    onChange={(e) => setWalkinForm({ ...walkinForm, breed: e.target.value })}
                                    placeholder="e.g. Golden Retriever"
                                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-semibold text-slate-705 focus:outline-none focus:ring-1 focus:ring-[#10B981]"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Gender</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {['Male', 'Female'].map(g => (
                                        <button 
                                            key={g}
                                            type="button"
                                            onClick={() => setWalkinForm({ ...walkinForm, gender: g })}
                                            className={`py-3 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                                                walkinForm.gender === g 
                                                    ? 'bg-white border-slate-400 text-slate-800 shadow-sm' 
                                                    : 'bg-white border-slate-205 text-slate-400 hover:bg-slate-50'
                                            }`}
                                        >
                                            {g}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Age</label>
                                <div className="relative">
                                    <input 
                                        type="number" 
                                        value={walkinForm.age_years}
                                        onChange={(e) => setWalkinForm({ ...walkinForm, age_years: e.target.value })}
                                        placeholder="2"
                                        className="w-full pl-4 pr-14 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-semibold text-slate-705 focus:outline-none focus:ring-1 focus:ring-[#10B981]"
                                    />
                                    <span className="absolute right-4 inset-y-0 flex items-center text-slate-400 text-xs font-bold pointer-events-none">Years</span>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Weight</label>
                                <div className="relative">
                                    <input 
                                        type="text" 
                                        value={walkinForm.weight || ''}
                                        onChange={(e) => setWalkinForm({ ...walkinForm, weight: e.target.value })}
                                        placeholder="12.5"
                                        className="w-full pl-4 pr-10 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-semibold text-slate-705 focus:outline-none focus:ring-1 focus:ring-[#10B981]"
                                    />
                                    <span className="absolute right-4 inset-y-0 flex items-center text-slate-400 text-xs font-bold pointer-events-none">kg</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2 border-t border-slate-100 pt-4 text-left">
                            <h4 className="font-bold text-brand-olive text-sm">Reason for Visit & Quick Triage</h4>
                            <textarea 
                                rows={4}
                                value={walkinForm.notes || ''}
                                onChange={(e) => setWalkinForm({ ...walkinForm, notes: e.target.value })}
                                placeholder="Any additional notes or symptoms observed..."
                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-semibold text-slate-705 focus:outline-none focus:ring-1 focus:ring-[#10B981]"
                            />
                        </div>
                    </div>
                </div>

                {/* Priority Check-in dark banner */}
                <div className="flex justify-center pt-6">
                    <div className="bg-[#022F20] text-white rounded-3xl px-8 py-6 max-w-3xl w-full text-center space-y-1.5 shadow-sm">
                        <h4 className="font-serif font-bold text-lg leading-none">Priority Check-in</h4>
                        <p className="text-[11px] text-emerald-100/75 font-semibold">Urgent cases are automatically bumped to the top of the clinical queue.</p>
                    </div>
                </div>
            </div>
        );
    };

    // Sub-view: Walk-in Check-in Registration Successful screen
    const renderWalkinSuccess = () => {
        const info = lastRegisteredWalkin || {
            patient_id: '#PAT-8821',
            owner_name: 'Priyantha Perera',
            pet_name: 'Luna',
            breed: 'Golden Retriever'
        };

        const handleViewPatientProfile = () => {
            const targetPatient = {
                id: 999,
                name: info.pet_name,
                pet_id: info.patient_id,
                breed: info.breed,
                owner_name: info.owner_name,
                last_visit: 'Oct 24, 2023',
                species: 'Dog',
                avatar: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=100',
                age: '2 Years',
                gender: 'Male',
                weight: '12.5 kg'
            };
            setActivePatientRecord(targetPatient);
            setWalkinSuccessActive(false);
        };

        const handleAddAppointment = () => {
            setSubTab('appointments');
            setApptSubView('new-appointment');
            setWalkinSuccessActive(false);
        };

        const handleRegisterNewWalkin = () => {
            setWalkinSuccessActive(false);
            setWalkinCheckinActive(true);
        };

        return (
            <div className="space-y-6 text-left font-sans bg-[#FAF8F5] pb-8 relative overflow-hidden">
                {/* Search Bar header */}
                <div className="relative max-w-md w-full">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <Search size={16} />
                    </span>
                    <input 
                        type="text" 
                        placeholder="Search patients or clinics..." 
                        className="w-full pl-11 pr-4 py-3 bg-white rounded-2xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-705 shadow-sm"
                        readOnly
                    />
                </div>

                {/* Successful header block */}
                <div className="max-w-2xl mx-auto text-center pt-8 space-y-4 relative z-10">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#E6FDF4] text-[#10B981] shadow-xs">
                        <Check className="w-8 h-8 stroke-[3.5]" />
                    </div>
                    <div className="space-y-1">
                        <h1 className="text-3xl font-bold font-serif text-[#043927] leading-tight">Registration Successful</h1>
                        <p className="text-slate-450 text-xs font-semibold">The walk-in has been successfully processed and checked in.</p>
                    </div>
                </div>

                {/* Plant graphic absolute background on the right */}
                <div className="absolute right-12 top-1/4 opacity-5 pointer-events-none hidden md:block">
                    <svg width="220" height="220" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-slate-800">
                        <path d="M12 2v20M17 5H7a3 3 0 00-3 3v4a3 3 0 003 3h10a3 3 0 003-3V8a3 3 0 00-3-3zM12 5c0-1.5 1-3 3-3M12 5c0-1.5-1-3-3-3" />
                    </svg>
                </div>

                {/* Main Identifier Card */}
                <div className="max-w-2xl mx-auto bg-white rounded-[2rem] border border-slate-105 p-8 shadow-md relative z-10 text-xs font-semibold text-slate-700">
                    <div className="flex justify-between items-start pb-5 border-b border-slate-100">
                        <div className="space-y-1">
                            <span className="block text-[8px] font-extrabold text-slate-400 uppercase tracking-widest leading-none">PATIENT IDENTIFIER</span>
                            <h2 className="text-2xl font-bold text-slate-850 tracking-tight leading-none">
                                {info.patient_id}
                            </h2>
                        </div>
                        <span className="bg-[#E6FDF4] text-[#10B981] text-[8px] font-extrabold px-3 py-1.5 rounded-full uppercase tracking-wider flex items-center space-x-1 shrink-0 shadow-xs border border-emerald-100">
                            <Check size={8} className="stroke-[4.5]" />
                            <span>Clinic Verified</span>
                        </span>
                    </div>

                    {/* Owner & Pet column details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5">
                        {/* Owner detail */}
                        <div className="flex items-center space-x-4">
                            <span className="p-3 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-2xl">
                                <User size={18} />
                            </span>
                            <div className="space-y-0.5 text-left">
                                <span className="block text-[8px] font-extrabold text-slate-400 uppercase tracking-widest leading-none">REGISTERED OWNER</span>
                                <h4 className="font-serif font-bold text-brand-olive text-base">{info.owner_name}</h4>
                            </div>
                        </div>

                        {/* Pet detail */}
                        <div className="flex items-center space-x-4">
                            <span className="p-3 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-2xl">
                                <PawPrint size={18} />
                            </span>
                            <div className="space-y-0.5 text-left">
                                <span className="block text-[8px] font-extrabold text-slate-400 uppercase tracking-widest leading-none">PET INFORMATION</span>
                                <h4 className="font-serif font-bold text-brand-olive text-base">{info.pet_name}</h4>
                                <p className="text-[10px] text-slate-400 font-semibold">{info.breed}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Success actions */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 max-w-2xl mx-auto">
                    <button 
                        onClick={handleViewPatientProfile}
                        className="w-full sm:w-auto px-8 py-3.5 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-full text-xs shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer border-0"
                    >
                        <Eye size={14} />
                        <span>View Patient Profile</span>
                    </button>
                    <button 
                        onClick={handleAddAppointment}
                        className="w-full sm:w-auto px-8 py-3.5 bg-white border border-[#10B981] hover:bg-emerald-50 text-[#043927] font-bold rounded-full text-xs shadow-sm transition-all flex items-center justify-center space-x-2 cursor-pointer"
                    >
                        <PlusCircle size={14} className="text-[#10B981]" />
                        <span>Add Appointment</span>
                    </button>
                </div>

                {/* Back to Walk-in Check-in */}
                <div className="flex justify-center pt-2">
                    <button 
                        onClick={handleRegisterNewWalkin}
                        className="flex items-center space-x-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition-all cursor-pointer border-0 bg-transparent"
                    >
                        <ArrowLeft size={14} />
                        <span>Register New Walk-in</span>
                    </button>
                </div>

                {/* Bottom toast notify info banner */}
                <div className="flex justify-center pt-8">
                    <div className="bg-[#EEF2F6]/60 border border-slate-100 text-slate-700 rounded-2xl px-6 py-3.5 max-w-lg w-full flex items-center justify-center space-x-2 text-xs font-bold shadow-xs">
                        <ClipboardCheck size={14} className="text-[#10B981] shrink-0" />
                        <span>Patient {info.pet_name} has been added to the system.</span>
                    </div>
                </div>
            </div>
        );
    };

    // Sub-view: Pet Database / Patients Management
    const renderUsers = () => {
        if (walkinCheckinActive) {
            return renderNewWalkinCheckin();
        }
        if (walkinSuccessActive) {
            return renderWalkinSuccess();
        }
        if (activePatientRecord) {
            if (patientSessionUploadActive) {
                return renderPatientSessionUpload(activePatientRecord);
            }
            return renderPatientDetailView(activePatientRecord);
        }

        const defaultMockPets = [
            { id: 1, name: 'Buddy', pet_id: 'PC-00124', breed: 'Golden Retrieverz', owner_name: 'Eleanor Shellstrop', last_visit: 'Oct 12, 2023', species: 'Dog', avatar: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=100', age: '4 Years', gender: 'Male', weight: '32.4 kg' },
            { id: 2, name: 'Luna', pet_id: 'PC-00142', breed: 'Siamese', owner_name: 'Chidi Anagonye', last_visit: 'Sep 05, 2023', species: 'Cat', avatar: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=100', age: '2 Years', gender: 'Female', weight: '4.2 kg' },
            { id: 3, name: 'Rex', pet_id: 'PC-00155', breed: 'German Shepherd', owner_name: 'Tahani Al-Jamil', last_visit: 'Nov 01, 2023', species: 'Dog', avatar: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=100', age: '3 Years', gender: 'Male', weight: '28.0 kg' },
            { id: 4, name: 'Snowball', pet_id: 'PC-00168', breed: 'Holland Lop', owner_name: 'Jason Mendoza', last_visit: 'Oct 28, 2023', species: 'Rabbit', avatar: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&q=80&w=100', age: '1 Year', gender: 'Female', weight: '1.8 kg' },
            { id: 5, name: 'Coco', pet_id: 'PC-00199', breed: 'Poodle', owner_name: 'Michael Dean', last_visit: 'Oct 30, 2023', species: 'Dog', avatar: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=100', age: '5 Years', gender: 'Female', weight: '7.5 kg' }
        ];

        // Format database pets if available
        const dbPets = pets.map(p => ({
            id: p.id,
            name: p.name,
            pet_id: `PC-${p.id.toString().padStart(5, '0')}`,
            breed: p.breed || 'Unknown Breed',
            owner_name: `${p.owner_first_name || 'Owner'} ${p.owner_last_name || ''}`,
            last_visit: 'Oct 29, 2023',
            species: p.species || 'Dog',
            avatar: p.species === 'Cat' 
                ? 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=100'
                : 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=100',
            age: p.age_years ? `${p.age_years} Years` : '1 Year',
            gender: p.gender || 'Male',
            weight: '15.0 kg'
        }));

        const listPets = dbPets.length > 0 ? [...dbPets, ...defaultMockPets] : defaultMockPets;

        // Apply filters
        const filteredPets = listPets.filter(p => {
            const matchesSearch = 
                p.name.toLowerCase().includes(petDbSearchQuery.toLowerCase()) ||
                p.breed.toLowerCase().includes(petDbSearchQuery.toLowerCase()) ||
                p.owner_name.toLowerCase().includes(petDbSearchQuery.toLowerCase());
            
            let matchesSpecies = true;
            if (petDbFilterType === 'Dogs') {
                matchesSpecies = p.species === 'Dog';
            } else if (petDbFilterType === 'Cats') {
                matchesSpecies = p.species === 'Cat';
            }

            return matchesSearch && matchesSpecies;
        });

        const handleExportCSV = () => {
            showToast('Pet database list exported as CSV successfully!', 'success');
        };

        const handleRegisterWalkinSubmit = async (e) => {
            e.preventDefault();
            try {
                // Register a new pet in the database using backend API
                const body = {
                    name: walkinForm.name,
                    species: walkinForm.species,
                    breed: walkinForm.breed || 'Mixed Breed',
                    age_years: walkinForm.age_years ? parseInt(walkinForm.age_years) : 2,
                    gender: 'Male',
                    owner_first_name: walkinForm.owner_first_name,
                    owner_last_name: walkinForm.owner_last_name,
                    owner_email: walkinForm.owner_email,
                    owner_phone: walkinForm.owner_phone
                };

                const res = await api.post('/pets', body);
                if (res.success) {
                    showToast('Walk-in patient registered successfully!', 'success');
                    setShowRegisterWalkin(false);
                    // Clear inputs
                    setWalkinForm({ name: '', species: 'Dog', breed: '', owner_first_name: '', owner_last_name: '', owner_email: '', owner_phone: '', age_years: '' });
                    loadAdminData(); // Refresh list from server
                }
            } catch (err) {
                showToast(err.message, 'error');
            }
        };

        return (
            <div className="space-y-6 text-left font-sans bg-[#FAF8F5] pb-8">
                {/* Search Header Row */}
                <div className="relative max-w-md w-full">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <Search size={16} />
                    </span>
                    <input 
                        type="text" 
                        placeholder="Search clinics, staff, or pet records..." 
                        value={petDbSearchQuery}
                        onChange={(e) => setPetDbSearchQuery(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-white rounded-2xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-700 shadow-sm"
                    />
                </div>

                {/* Dashboard Header Title Row */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                        <h1 className="text-3.5xl font-bold font-serif text-brand-olive tracking-tight">
                            Pet Database
                        </h1>
                        <p className="text-slate-400 text-xs sm:text-sm font-semibold">
                            Managing administrative records for 542 active patients across all local clinics.
                        </p>
                    </div>

                    <div className="flex items-center space-x-3.5">
                        <button 
                            onClick={() => setWalkinCheckinActive(true)}
                            className="px-5 py-2.5 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-xl text-xs shadow-md transition-all flex items-center space-x-1.5 cursor-pointer border-0"
                        >
                            <UserPlus size={14} />
                            <span>Register Walk-in</span>
                        </button>
                        <button 
                            onClick={handleExportCSV}
                            className="px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-750 font-bold rounded-xl text-xs shadow-sm border border-slate-200 transition-all flex items-center space-x-1.5 cursor-pointer"
                        >
                            <Download size={14} />
                            <span>Export</span>
                        </button>
                    </div>
                </div>

                {/* row of 3 stats cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Card 1: Total Patients */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex justify-between items-center h-24">
                        <div className="space-y-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">TOTAL PATIENTS</span>
                            <h3 className="text-3xl font-bold font-serif text-brand-olive leading-none">542</h3>
                        </div>
                        <span className="p-3 bg-[#EAF1ED] text-brand-olive rounded-2xl">
                            <PawPrint size={20} className="fill-current text-[#043927]" />
                        </span>
                    </div>

                    {/* Card 2: Active Appointments */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex justify-between items-center h-24">
                        <div className="space-y-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">ACTIVE APPOINTMENTS</span>
                            <h3 className="text-3xl font-bold font-serif text-brand-olive leading-none">86</h3>
                        </div>
                        <span className="p-3 bg-[#EAF1ED] text-brand-olive rounded-2xl">
                            <Calendar size={20} />
                        </span>
                    </div>

                    {/* Card 3: New Registrations */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex justify-between items-center h-24">
                        <div className="space-y-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">NEW REGISTRATIONS</span>
                            <h3 className="text-3xl font-bold font-serif text-brand-olive leading-none">24</h3>
                        </div>
                        <span className="p-3 bg-[#EAF1ED] text-brand-olive rounded-2xl">
                            <UserPlus size={20} />
                        </span>
                    </div>
                </div>

                {/* Table card list */}
                <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm flex flex-col justify-between">
                    
                    {/* Header controls inside card */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-50 pb-5 mb-3">
                        <div className="flex items-center space-x-2">
                            <h3 className="text-base sm:text-lg font-bold font-serif text-brand-olive">
                                Administrative Records
                            </h3>
                            <span className="bg-[#EEF2F6] text-slate-700 text-[8px] font-extrabold px-2.5 py-0.5 rounded-sm uppercase tracking-wider">
                                Live View
                            </span>
                        </div>

                        <div className="flex items-center space-x-3.5">
                            {/* Segmented controls */}
                            <div className="flex bg-slate-50 border border-slate-150 rounded-xl p-1 text-[11px] font-bold">
                                <button 
                                    onClick={() => setPetDbFilterType('All')}
                                    className={`px-4 py-1.5 rounded-lg border transition-all cursor-pointer ${
                                        petDbFilterType === 'All' 
                                            ? 'bg-white border-slate-200 text-slate-700 shadow-xs' 
                                            : 'border-transparent text-slate-400 hover:text-slate-650'
                                    }`}
                                >
                                    All
                                </button>
                                <button 
                                    onClick={() => setPetDbFilterType('Dogs')}
                                    className={`px-4 py-1.5 rounded-lg border transition-all cursor-pointer ${
                                        petDbFilterType === 'Dogs' 
                                            ? 'bg-white border-slate-200 text-slate-700 shadow-xs' 
                                            : 'border-transparent text-slate-400 hover:text-slate-650'
                                    }`}
                                >
                                    Dogs
                                </button>
                                <button 
                                    onClick={() => setPetDbFilterType('Cats')}
                                    className={`px-4 py-1.5 rounded-lg border transition-all cursor-pointer ${
                                        petDbFilterType === 'Cats' 
                                            ? 'bg-white border-slate-200 text-slate-700 shadow-xs' 
                                            : 'border-transparent text-slate-400 hover:text-slate-650'
                                    }`}
                                >
                                    Cats
                                </button>
                            </div>
                            <button className="p-1.5 bg-[#FAF8F5] hover:bg-slate-100 text-slate-550 rounded-xl border border-slate-150 cursor-pointer">
                                <SlidersHorizontal size={13} />
                            </button>
                        </div>
                    </div>

                    {/* Table view */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="text-[10px] font-extrabold text-slate-400 tracking-wider uppercase border-b border-slate-50">
                                    <th className="pb-3.5 pt-2">Pet Name</th>
                                    <th className="pb-3.5 pt-2">Breed</th>
                                    <th className="pb-3.5 pt-2">Owner</th>
                                    <th className="pb-3.5 pt-2">Last Visit</th>
                                    <th className="pb-3.5 pt-2 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
                                {filteredPets.length > 0 ? (
                                    filteredPets.map(p => (
                                        <tr key={p.id} className="hover:bg-slate-50/20">
                                            {/* Pet name & avatar */}
                                            <td className="py-4.5">
                                                <div 
                                                    onClick={() => setActivePatientRecord(p)}
                                                    className="flex items-center space-x-3.5 cursor-pointer group"
                                                >
                                                    <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-100 shadow-xs group-hover:scale-105 transition-all">
                                                        <img 
                                                            src={p.avatar} 
                                                            alt={p.name} 
                                                            className="w-full h-full object-cover"
                                                            onError={(e) => e.target.src = `https://api.dicebear.com/7.x/pixel-art/svg?seed=${p.name}`}
                                                        />
                                                    </div>
                                                    <div className="text-left font-sans">
                                                        <h4 className="font-bold text-slate-800 text-xs leading-tight group-hover:text-[#043927] transition-all">{p.name}</h4>
                                                        <p className="text-[10px] text-slate-400 font-semibold block mt-0.5 leading-none">
                                                            ID: {p.pet_id}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Breed */}
                                            <td className="py-4.5 text-slate-600 font-bold">
                                                {p.breed}
                                            </td>

                                            {/* Owner */}
                                            <td className="py-4.5 text-left font-sans">
                                                <span className="text-[#0D766E] hover:underline cursor-pointer font-bold">
                                                    {p.owner_name}
                                                </span>
                                            </td>

                                            {/* Last Visit */}
                                            <td className="py-4.5 text-slate-550">
                                                {p.last_visit}
                                            </td>

                                            {/* Action item (eye icon modal detail) */}
                                            <td className="py-4.5 text-right">
                                                <button 
                                                    onClick={() => setActivePatientRecord(p)}
                                                    className="p-2 text-slate-400 hover:text-[#043927] hover:bg-slate-50 rounded-xl cursor-pointer border-0 bg-transparent inline-flex items-center"
                                                >
                                                    <Eye size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="py-8 text-center text-slate-400 text-xs font-semibold">No patients found matching filters.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination footer */}
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-5 mt-3 border-t border-slate-50 text-[10px] font-bold text-slate-400">
                        <span>Showing {filteredPets.length} of 542 patients</span>
                        
                        <div className="flex items-center space-x-1.5 text-xs text-slate-600">
                            {/* Prev button */}
                            <button 
                                disabled={petDbCurrentPage === 1}
                                onClick={() => setPetDbCurrentPage(p => Math.max(1, p - 1))}
                                className="w-8 h-8 rounded-xl border border-slate-150 bg-white hover:bg-slate-50 flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                <ArrowLeft size={11} className="stroke-[3.5]" />
                            </button>

                            {/* Page buttons */}
                            <button 
                                onClick={() => setPetDbCurrentPage(1)}
                                className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold transition-all cursor-pointer ${
                                    petDbCurrentPage === 1 
                                        ? 'bg-[#043927] text-white shadow-sm' 
                                        : 'border border-slate-150 bg-white hover:bg-slate-50 text-slate-500'
                                }`}
                            >
                                1
                            </button>
                            
                            <button 
                                onClick={() => setPetDbCurrentPage(2)}
                                className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold transition-all cursor-pointer ${
                                    petDbCurrentPage === 2 
                                        ? 'bg-[#043927] text-white shadow-sm' 
                                        : 'border border-slate-150 bg-white hover:bg-slate-50 text-slate-500'
                                }`}
                            >
                                2
                            </button>

                            <button 
                                onClick={() => setPetDbCurrentPage(3)}
                                className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold transition-all cursor-pointer ${
                                    petDbCurrentPage === 3 
                                        ? 'bg-[#043927] text-white shadow-sm' 
                                        : 'border border-slate-150 bg-white hover:bg-slate-50 text-slate-500'
                                }`}
                            >
                                3
                            </button>

                            <span className="px-1 text-slate-400 font-semibold">&bull;&bull;&bull;</span>

                            <button 
                                onClick={() => setPetDbCurrentPage(109)}
                                className={`w-11 h-8 rounded-xl flex items-center justify-center font-bold transition-all cursor-pointer ${
                                    petDbCurrentPage === 109 
                                        ? 'bg-[#043927] text-white shadow-sm' 
                                        : 'border border-slate-150 bg-white hover:bg-slate-50 text-slate-500'
                                }`}
                            >
                                109
                            </button>

                            {/* Next button */}
                            <button 
                                onClick={() => setPetDbCurrentPage(p => p + 1)}
                                className="w-8 h-8 rounded-xl border border-slate-150 bg-white hover:bg-slate-50 flex items-center justify-center cursor-pointer"
                            >
                                <ChevronRight size={14} className="stroke-[3.5]" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Register Walk-in Modal Overlay */}
                {showRegisterWalkin && (
                    <div className="fixed inset-0 bg-slate-900/40 dark:bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in text-xs font-semibold text-slate-700">
                        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/60 shadow-xl max-w-md w-full p-6 sm:p-8 space-y-6 relative text-left">
                            {/* Close cross trigger */}
                            <button 
                                onClick={() => setShowRegisterWalkin(false)}
                                className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer border-0 bg-transparent"
                            >
                                <X size={16} />
                            </button>

                            <h3 className="text-xl font-bold font-serif text-brand-olive">
                                Register Walk-in Patient
                            </h3>

                            <form onSubmit={handleRegisterWalkinSubmit} className="space-y-4">
                                {/* Pet details */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Pet Name</label>
                                        <input 
                                            type="text" 
                                            required
                                            value={walkinForm.name} 
                                            onChange={(e) => setWalkinForm({ ...walkinForm, name: e.target.value })}
                                            placeholder="Pet's name"
                                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-olive text-slate-700"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Species</label>
                                        <select 
                                            value={walkinForm.species} 
                                            onChange={(e) => setWalkinForm({ ...walkinForm, species: e.target.value })}
                                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-olive cursor-pointer text-slate-700 font-bold"
                                        >
                                            <option value="Dog">Dog</option>
                                            <option value="Cat">Cat</option>
                                            <option value="Rabbit">Rabbit</option>
                                            <option value="Bird">Bird</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Breed</label>
                                        <input 
                                            type="text" 
                                            value={walkinForm.breed} 
                                            onChange={(e) => setWalkinForm({ ...walkinForm, breed: e.target.value })}
                                            placeholder="Breed"
                                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none text-slate-700"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Age (Years)</label>
                                        <input 
                                            type="number" 
                                            value={walkinForm.age_years} 
                                            onChange={(e) => setWalkinForm({ ...walkinForm, age_years: e.target.value })}
                                            placeholder="Age"
                                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none text-slate-700"
                                        />
                                    </div>
                                </div>

                                {/* Owner Details */}
                                <div className="border-t border-slate-100 pt-3 mt-1">
                                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-3">Owner Information</span>
                                    
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">First Name</label>
                                            <input 
                                                type="text" 
                                                required
                                                value={walkinForm.owner_first_name} 
                                                onChange={(e) => setWalkinForm({ ...walkinForm, owner_first_name: e.target.value })}
                                                placeholder="First name"
                                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none text-slate-700"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Last Name</label>
                                            <input 
                                                type="text" 
                                                required
                                                value={walkinForm.owner_last_name} 
                                                onChange={(e) => setWalkinForm({ ...walkinForm, owner_last_name: e.target.value })}
                                                placeholder="Last name"
                                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none text-slate-700"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Email Address</label>
                                    <input 
                                        type="email" 
                                        required
                                        value={walkinForm.owner_email} 
                                        onChange={(e) => setWalkinForm({ ...walkinForm, owner_email: e.target.value })}
                                        placeholder="owner@example.com"
                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none text-slate-700"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Phone Number</label>
                                    <input 
                                        type="tel" 
                                        value={walkinForm.owner_phone} 
                                        onChange={(e) => setWalkinForm({ ...walkinForm, owner_phone: e.target.value })}
                                        placeholder="Phone number"
                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none text-slate-700"
                                    />
                                </div>

                                <button 
                                    type="submit" 
                                    className="w-full py-3 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-xl shadow-md transition-all border-0 cursor-pointer text-center"
                                >
                                    Register Patient
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // Sub-view: Register Doctor
    const renderRegisterDoctorForm = () => {
        return (
            <div className="max-w-4xl mx-auto space-y-6 text-left font-sans pb-8">
                {/* Back button */}
                <button 
                    onClick={() => setVetSubView('main')}
                    className="flex items-center space-x-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition-all cursor-pointer border-0 bg-transparent mb-1"
                >
                    <ArrowLeft size={14} className="text-slate-550" />
                    <span>Back to Veterinarians</span>
                </button>

                {/* Header Title */}
                <div className="space-y-1">
                    <h1 className="text-3.5xl font-bold font-serif text-brand-olive tracking-tight">
                        Add New Doctor
                    </h1>
                    <p className="text-slate-400 text-xs sm:text-sm font-semibold">
                        Create a new clinical profile for the PawCare veterinary network.
                    </p>
                </div>

                <form onSubmit={handleCreateVet} className="space-y-6">
                    {/* Card 1: Professional Identity */}
                    <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm space-y-5">
                        <div className="flex items-center space-x-2.5 text-brand-olive font-extrabold text-sm border-b border-slate-50 pb-3">
                            <span className="p-1.5 bg-[#EAF1ED] rounded-lg">
                                <User size={16} />
                            </span>
                            <span className="font-serif font-bold text-base">Professional Identity</span>
                        </div>

                        <div className="flex flex-col md:flex-row gap-6 md:items-start">
                            {/* Photo Upload Zone */}
                            <div className="w-36 h-36 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 flex flex-col items-center justify-center p-4 text-center cursor-pointer hover:border-slate-350 transition-all shrink-0">
                                <Upload size={24} className="text-slate-400 mb-2" />
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Upload Photo</span>
                            </div>

                            {/* Inputs */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                                <div className="space-y-1">
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Full Name</label>
                                    <input 
                                        type="text" 
                                        required 
                                        placeholder="Dr. Sarah Johnson"
                                        value={vetForm.fullName} 
                                        onChange={(e) => setVetForm({ ...vetForm, fullName: e.target.value })} 
                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-olive" 
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Credentials</label>
                                    <input 
                                        type="text" 
                                        required 
                                        placeholder="BVSc, MVSc (Surgeon)"
                                        value={vetForm.credentials} 
                                        onChange={(e) => setVetForm({ ...vetForm, credentials: e.target.value })} 
                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-olive" 
                                    />
                                </div>
                                <div className="space-y-1 sm:col-span-2">
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Short Professional Bio</label>
                                    <textarea 
                                        rows="3" 
                                        placeholder="Briefly describe the doctor's focus and clinical philosophy..."
                                        value={vetForm.bio} 
                                        onChange={(e) => setVetForm({ ...vetForm, bio: e.target.value })} 
                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-olive"
                                    ></textarea>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Cards Row - 2 Columns grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Card 2: Clinical Expertise */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm space-y-5">
                            <div className="flex items-center space-x-2.5 text-brand-olive font-extrabold text-sm border-b border-slate-50 pb-3">
                                <span className="p-1.5 bg-[#EAF1ED] rounded-lg">
                                    <ShieldCheck size={16} />
                                </span>
                                <span className="font-serif font-bold text-base">Clinical Expertise</span>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Primary Specialty</label>
                                    <select 
                                        value={vetForm.specialty}
                                        onChange={(e) => setVetForm({ ...vetForm, specialty: e.target.value })}
                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 shadow-sm focus:outline-none cursor-pointer"
                                    >
                                        <option value="">Select Specialty</option>
                                        <option value="Surgery">Surgery</option>
                                        <option value="Exotic Pets">Exotic Pets</option>
                                        <option value="Small Animal">Small Animal</option>
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">SLVMC Reg. Number</label>
                                        <input 
                                            type="text" 
                                            required 
                                            placeholder="LMC-88291-V"
                                            value={vetForm.regNumber} 
                                            onChange={(e) => setVetForm({ ...vetForm, regNumber: e.target.value })} 
                                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-olive" 
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Years of Exp.</label>
                                        <input 
                                            type="number" 
                                            required 
                                            placeholder="8"
                                            value={vetForm.experienceYears} 
                                            onChange={(e) => setVetForm({ ...vetForm, experienceYears: e.target.value })} 
                                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-olive" 
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Card 3: Assignment & Schedule */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm space-y-5">
                            <div className="flex items-center space-x-2.5 text-brand-olive font-extrabold text-sm border-b border-slate-50 pb-3">
                                <span className="p-1.5 bg-[#EAF1ED] rounded-lg">
                                    <Calendar size={16} />
                                </span>
                                <span className="font-serif font-bold text-base">Assignment & Schedule</span>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Primary Clinic</label>
                                    <input 
                                        type="text" 
                                        required 
                                        placeholder="PawCare Central Hospital"
                                        value={vetForm.primaryClinic} 
                                        onChange={(e) => setVetForm({ ...vetForm, primaryClinic: e.target.value })} 
                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-olive" 
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1 relative">
                                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Consultation Fee</label>
                                        <div className="relative">
                                            <span className="absolute left-4 inset-y-0 flex items-center text-slate-400 text-xs font-bold">$</span>
                                            <input 
                                                type="text" 
                                                required 
                                                placeholder="120.00"
                                                value={vetForm.consultationFee} 
                                                onChange={(e) => setVetForm({ ...vetForm, consultationFee: e.target.value })} 
                                                className="w-full pl-8 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-olive" 
                                            />
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-1">
                                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wide mb-1">Shift Type</label>
                                        <div className="flex items-center space-x-1">
                                            {['FULL-TIME', 'PART-TIME', 'ON-CALL'].map(type => (
                                                <button
                                                    key={type}
                                                    type="button"
                                                    onClick={() => setVetForm({ ...vetForm, shiftType: type })}
                                                    className={`px-2.5 py-2.5 rounded-lg text-[8px] font-extrabold border transition-all cursor-pointer ${
                                                        vetForm.shiftType === type
                                                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                                            : 'bg-[#EEF2F6]/60 border-slate-100 hover:bg-slate-50 text-slate-500'
                                                    }`}
                                                >
                                                    {type.replace('-', '-\n')}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Card 4: Contact & Access */}
                    <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm space-y-5">
                        <div className="flex items-center space-x-2.5 text-brand-olive font-extrabold text-sm border-b border-slate-50 pb-3">
                            <span className="p-1.5 bg-[#EAF1ED] rounded-lg">
                                <Mail size={16} />
                            </span>
                            <span className="font-serif font-bold text-base">Contact & Access</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="space-y-1">
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Email Address</label>
                                <input 
                                    type="email" 
                                    required 
                                    placeholder="sarah.j@pawcare.com"
                                    value={vetForm.email} 
                                    onChange={(e) => setVetForm({ ...vetForm, email: e.target.value })} 
                                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-olive" 
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Phone Number</label>
                                <input 
                                    type="tel" 
                                    required 
                                    placeholder="+1 (555) 000-0000"
                                    value={vetForm.phone} 
                                    onChange={(e) => setVetForm({ ...vetForm, phone: e.target.value })} 
                                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-olive" 
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">System Role</label>
                                <input 
                                    type="text" 
                                    required 
                                    value={vetForm.systemRole} 
                                    onChange={(e) => setVetForm({ ...vetForm, systemRole: e.target.value })} 
                                    className="w-full px-4 py-3 bg-[#EEF2F6]/30 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 shadow-sm focus:outline-none" 
                                    readOnly
                                />
                            </div>
                        </div>
                    </div>

                    {/* Card 5: Security & Access */}
                    <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm space-y-5">
                        <div className="flex items-center space-x-2.5 text-brand-olive font-extrabold text-sm border-b border-slate-50 pb-3">
                            <span className="p-1.5 bg-[#EAF1ED] rounded-lg">
                                <ShieldAlert size={16} />
                            </span>
                            <span className="font-serif font-bold text-base">Security & Access</span>
                        </div>

                        <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Temporary Password</label>
                                    <input 
                                        type="password" 
                                        required 
                                        placeholder="********"
                                        value={vetForm.password} 
                                        onChange={(e) => setVetForm({ ...vetForm, password: e.target.value })} 
                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-olive" 
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Confirm Password</label>
                                    <input 
                                        type="password" 
                                        required 
                                        placeholder="********"
                                        value={vetForm.confirmPassword} 
                                        onChange={(e) => setVetForm({ ...vetForm, confirmPassword: e.target.value })} 
                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-olive" 
                                    />
                                </div>
                            </div>
                            <span className="block text-[10px] text-slate-400 font-semibold mt-1">
                                The doctor will be prompted to change this temporary password upon their first login.
                            </span>
                        </div>
                    </div>

                    {/* Cancel / Submit Buttons */}
                    <div className="flex justify-end items-center space-x-6 pt-4">
                        <button 
                            type="button"
                            onClick={() => setVetSubView('main')}
                            className="text-xs font-bold text-slate-500 hover:text-slate-800 transition-all cursor-pointer border-0 bg-transparent"
                        >
                            Cancel
                        </button>
                        
                        <button 
                            type="submit"
                            className="px-6 py-3 bg-[#043927] hover:bg-[#022A1D] text-white font-extrabold rounded-xl text-xs flex items-center space-x-2 transition-all cursor-pointer border-0 shadow-md"
                        >
                            <Save size={14} />
                            <span>Save Doctor Profile</span>
                        </button>
                    </div>

                </form>

            </div>
        );
    };

    // Sub-view: Veterinarians Directory list
    const renderVeterinariansList = () => {
        const defaultMockVets = [
            { id: 1, name: 'Dr. Julian Vance', credentials: 'BVSc, MRCVS', specialty: 'Surgery', clinic: 'Westside Medical Center', status: 'Active', rating: 4.9, avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=100' },
            { id: 2, name: 'Dr. Elena Rodriguez', credentials: 'DVM, Specialist (Avian)', specialty: 'Exotic Pets', clinic: 'Harbor Veterinary Hub', status: 'Active', rating: 4.7, avatar: 'https://images.unsplash.com/photo-1594824813573-246434e33963?auto=format&fit=crop&q=80&w=100' },
            { id: 3, name: 'Dr. Robert Sterling', credentials: 'PhD, BVSc (Hons)', specialty: 'Small Animal', clinic: 'Downtown Clinic', status: 'On Leave', rating: 5.0, avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=100' },
            { id: 4, name: 'Dr. Sarah Chen', credentials: 'MVSc (Radiology)', specialty: 'Surgery', clinic: 'Westside Medical Center', status: 'Active', rating: 4.8, avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=100' }
        ];

        // Format database vets if available
        const dbVets = vets.map(v => ({
            id: `db-${v.id}`,
            name: `Dr. ${v.first_name} ${v.last_name}`,
            credentials: v.qualification || 'DVM',
            specialty: v.specialization || 'Surgery',
            clinic: 'Westside Medical Center',
            status: 'Active',
            rating: 4.8,
            avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=100'
        }));

        const listVets = dbVets.length > 0 ? [...dbVets, ...defaultMockVets] : defaultMockVets;

        // Apply filters
        const filteredVets = listVets.filter(v => {
            const matchesSearch = 
                v.name.toLowerCase().includes(vetSearchQuery.toLowerCase()) ||
                v.specialty.toLowerCase().includes(vetSearchQuery.toLowerCase()) ||
                v.clinic.toLowerCase().includes(vetSearchQuery.toLowerCase());
            
            const matchesSpecialty = vetFilterSpecialty === 'All' || v.specialty.includes(vetFilterSpecialty);
            const matchesStatus = vetFilterStatus === 'All' || v.status === vetFilterStatus;
            const matchesClinic = vetFilterClinic === 'All' || v.clinic === vetFilterClinic;

            return matchesSearch && matchesSpecialty && matchesStatus && matchesClinic;
        });

        const handleClearFilters = () => {
            setVetSearchQuery('');
            setVetFilterSpecialty('All');
            setVetFilterStatus('All');
            setVetFilterClinic('All');
        };

        const renderStars = (rating) => {
            const fullStars = Math.floor(rating);
            const stars = [];
            for (let i = 0; i < 5; i++) {
                stars.push(
                    <Star 
                        key={i} 
                        size={11} 
                        className={i < fullStars ? "text-amber-400 fill-current" : "text-slate-200"} 
                    />
                );
            }
            return <div className="flex items-center space-x-0.5">{stars}</div>;
        };

        return (
            <div className="space-y-6 text-left font-sans bg-[#FAF8F5] pb-8">
                {/* Search Header Row */}
                <div className="relative max-w-md w-full">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <Search size={16} />
                    </span>
                    <input 
                        type="text" 
                        placeholder="Search practitioners, IDs or clinics..." 
                        value={vetSearchQuery}
                        onChange={(e) => setVetSearchQuery(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-white rounded-2xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-700 shadow-sm"
                    />
                </div>

                {/* Dashboard Header Title Row */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                        <h1 className="text-3.5xl font-bold font-serif text-brand-olive tracking-tight">
                            Veterinarians
                        </h1>
                        <p className="text-slate-400 text-xs sm:text-sm font-semibold">
                            Manage the clinical staff across all regional PawCare facilities.
                        </p>
                    </div>

                    <button 
                        onClick={() => setVetSubView('create-doctor')}
                        className="px-5 py-2.5 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-xl text-xs shadow-md transition-all flex items-center space-x-1.5 cursor-pointer border-0"
                    >
                        <PlusCircle size={14} />
                        <span>Add New Doctor</span>
                    </button>
                </div>

                {/* row of 4 stats cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                    {/* Card 1: Total Doctors */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="p-2 bg-[#EAF1ED] text-brand-olive rounded-xl">
                                <Users size={16} />
                            </span>
                            <span className="bg-emerald-50 text-emerald-700 text-[8px] font-extrabold px-2 py-0.5 rounded-sm uppercase tracking-wide leading-none">
                                +4% from last month
                            </span>
                        </div>
                        <div className="space-y-0.5">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Total Doctors</span>
                            <h3 className="text-2xl font-bold font-serif text-brand-olive leading-none">42</h3>
                        </div>
                    </div>

                    {/* Card 2: Active on Shift */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="p-2 bg-[#EAF1ED] text-brand-olive rounded-xl">
                                <FileText size={16} />
                            </span>
                            <span className="bg-emerald-50 text-emerald-700 text-[8px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wide leading-none flex items-center space-x-1">
                                <span className="w-1 h-1 rounded-full bg-emerald-500 inline-block"></span>
                                <span>On Shift</span>
                            </span>
                        </div>
                        <div className="space-y-0.5">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Active on Shift</span>
                            <h3 className="text-2xl font-bold font-serif text-brand-olive leading-none">12</h3>
                        </div>
                    </div>

                    {/* Card 3: Specialists */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="p-2 bg-[#EAF1ED] text-brand-olive rounded-xl">
                                <ShieldCheck size={16} />
                            </span>
                        </div>
                        <div className="space-y-0.5">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Specialists</span>
                            <h3 className="text-2xl font-bold font-serif text-brand-olive leading-none">18</h3>
                        </div>
                    </div>

                    {/* Card 4: Avg Rating */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="p-2 bg-rose-50 text-rose-500 rounded-xl">
                                <Star size={16} className="fill-current text-rose-500" />
                            </span>
                            <span className="bg-rose-50 border border-rose-100/60 text-rose-700 text-[8px] font-extrabold px-2.5 py-0.5 rounded-sm uppercase tracking-wide leading-none">
                                Top Tier
                            </span>
                        </div>
                        <div className="space-y-0.5">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Avg. Rating</span>
                            <h3 className="text-2xl font-bold font-serif text-brand-olive leading-none flex items-baseline space-x-1">
                                <span>4.8</span> <span className="text-xs font-serif font-bold text-slate-405">&bull;</span> <Star size={12} className="fill-current text-slate-700 inline self-center" />
                            </h3>
                        </div>
                    </div>
                </div>

                {/* Filter Controls Row */}
                <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm space-y-4 text-xs font-semibold text-slate-750">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {/* Specialty filter dropdown */}
                        <div className="space-y-1 text-left">
                            <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wide block">Specialty:</label>
                            <select 
                                value={vetFilterSpecialty}
                                onChange={(e) => setVetFilterSpecialty(e.target.value)}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-150 rounded-xl text-xs font-bold text-slate-750 focus:outline-none cursor-pointer"
                            >
                                <option value="All">All Specialties</option>
                                <option value="Surgery">Surgery</option>
                                <option value="Exotic Pets">Exotic Pets</option>
                                <option value="Small Animal">Small Animal</option>
                            </select>
                        </div>

                        {/* Status filter dropdown */}
                        <div className="space-y-1 text-left">
                            <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wide block">Status:</label>
                            <select 
                                value={vetFilterStatus}
                                onChange={(e) => setVetFilterStatus(e.target.value)}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-150 rounded-xl text-xs font-bold text-slate-755 focus:outline-none cursor-pointer"
                            >
                                <option value="All">Any Status</option>
                                <option value="Active">Active</option>
                                <option value="On Leave">On Leave</option>
                            </select>
                        </div>

                        {/* Clinic filter dropdown */}
                        <div className="space-y-1 text-left">
                            <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wide block">Clinic:</label>
                            <select 
                                value={vetFilterClinic}
                                onChange={(e) => setVetFilterClinic(e.target.value)}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-150 rounded-xl text-xs font-bold text-slate-755 focus:outline-none cursor-pointer"
                            >
                                <option value="All">All Locations</option>
                                <option value="Westside Medical Center">Westside Medical Center</option>
                                <option value="Harbor Veterinary Hub">Harbor Veterinary Hub</option>
                                <option value="Downtown Clinic">Downtown Clinic</option>
                            </select>
                        </div>
                    </div>

                    <button 
                        onClick={handleClearFilters}
                        className="px-4 py-2 bg-[#FAF8F5] border border-slate-150 hover:bg-slate-50 text-slate-755 rounded-xl font-bold flex items-center space-x-1.5 cursor-pointer border-0 mt-2"
                    >
                        <X size={12} className="text-slate-550 stroke-[3]" />
                        <span>Clear Filters</span>
                    </button>
                </div>

                {/* Table card list */}
                <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm flex flex-col justify-between">
                    {/* Table view */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="text-[10px] font-extrabold text-slate-400 tracking-wider uppercase border-b border-slate-50">
                                    <th className="pb-3.5 pt-2">Doctor Name & Credentials</th>
                                    <th className="pb-3.5 pt-2">Specialty</th>
                                    <th className="pb-3.5 pt-2">Primary Clinic</th>
                                    <th className="pb-3.5 pt-2">Status</th>
                                    <th className="pb-3.5 pt-2">Rating</th>
                                    <th className="pb-3.5 pt-2 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
                                {filteredVets.length > 0 ? (
                                    filteredVets.map(v => (
                                        <tr key={v.id} className="hover:bg-slate-50/20">
                                            {/* Doctor avatar & credentials */}
                                            <td className="py-4.5">
                                                <div className="flex items-center space-x-3.5">
                                                    <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-100 shrink-0 border border-slate-100 shadow-xs">
                                                        <img src={v.avatar} alt={v.name} className="w-full h-full object-cover" />
                                                    </div>
                                                    <div className="text-left font-sans">
                                                        <h4 className="font-bold text-slate-800 text-xs leading-tight">{v.name}</h4>
                                                        <p className="text-[10px] text-slate-400 font-semibold block mt-0.5 leading-none">
                                                            {v.credentials}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Specialty badge */}
                                            <td className="py-4.5">
                                                <span className={`inline-block text-[9px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider ${
                                                    v.specialty === 'Surgery' 
                                                        ? 'bg-emerald-50 text-emerald-700' 
                                                        : v.specialty === 'Exotic Pets'
                                                        ? 'bg-slate-105/90 text-emerald-800'
                                                        : 'bg-slate-100 text-slate-650'
                                                }`}>
                                                    {v.specialty}
                                                </span>
                                            </td>

                                            {/* Clinic location name */}
                                            <td className="py-4.5 text-slate-600 font-bold">
                                                {v.clinic}
                                            </td>

                                            {/* Status with green/grey dot */}
                                            <td className="py-4.5">
                                                <div className="flex items-center space-x-1.5 font-bold">
                                                    <span className={`w-2 h-2 rounded-full inline-block ${
                                                        v.status === 'Active' ? 'bg-emerald-500 shadow-sm' : 'bg-slate-400'
                                                    }`}></span>
                                                    <span className={v.status === 'Active' ? 'text-emerald-700' : 'text-slate-450'}>
                                                        {v.status}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Rating numeric and stars */}
                                            <td className="py-4.5">
                                                <div className="flex items-center space-x-2 text-slate-800 font-bold">
                                                    {renderStars(v.rating)}
                                                    <span>{v.rating}</span>
                                                </div>
                                            </td>

                                            {/* Action item buttons */}
                                            <td className="py-4.5 text-right">
                                                <div className="flex items-center justify-end space-x-1.5">
                                                    <button 
                                                        onClick={() => {
                                                            setSelectedDoctorForProfile(v);
                                                            setVetSubView('view-profile');
                                                        }}
                                                        className="p-2 text-slate-400 hover:text-brand-olive rounded-xl hover:bg-slate-50 cursor-pointer border-0 bg-transparent"
                                                    >
                                                        <Eye size={15} />
                                                    </button>
                                                    <button className="p-2 text-slate-400 hover:text-brand-olive rounded-xl hover:bg-slate-50 cursor-pointer border-0 bg-transparent">
                                                        <Edit3 size={14} />
                                                    </button>
                                                    <button className="p-2 text-slate-400 hover:text-brand-olive rounded-xl hover:bg-slate-50 cursor-pointer border-0 bg-transparent">
                                                        <Calendar size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="py-8 text-center text-slate-400 text-xs font-semibold">No veterinarians found matching filter query.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination footer */}
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-5 mt-3 border-t border-slate-50 text-[10px] font-bold text-slate-400">
                        <span>Showing 1 - {filteredVets.length} of 42 Veterinarians</span>
                        
                        <div className="flex items-center space-x-1.5 text-xs text-slate-655 font-bold">
                            {/* Prev page */}
                            <button 
                                disabled={vetCurrentPage === 1}
                                onClick={() => setVetCurrentPage(p => Math.max(1, p - 1))}
                                className="w-8 h-8 rounded-xl border border-slate-150 bg-white hover:bg-slate-50 flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                <ArrowLeft size={11} className="stroke-[3.5]" />
                            </button>

                            {/* Page buttons */}
                            <button 
                                onClick={() => setVetCurrentPage(1)}
                                className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold transition-all cursor-pointer ${
                                    vetCurrentPage === 1 
                                        ? 'bg-[#043927] text-white shadow-sm' 
                                        : 'border border-slate-150 bg-white hover:bg-slate-50 text-slate-500'
                                }`}
                            >
                                1
                            </button>
                            
                            <button 
                                onClick={() => setVetCurrentPage(2)}
                                className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold transition-all cursor-pointer ${
                                    vetCurrentPage === 2 
                                        ? 'bg-[#043927] text-white shadow-sm' 
                                        : 'border border-slate-150 bg-white hover:bg-slate-50 text-slate-500'
                                }`}
                            >
                                2
                            </button>

                            <button 
                                onClick={() => setVetCurrentPage(3)}
                                className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold transition-all cursor-pointer ${
                                    vetCurrentPage === 3 
                                        ? 'bg-[#043927] text-white shadow-sm' 
                                        : 'border border-slate-150 bg-white hover:bg-slate-50 text-slate-500'
                                }`}
                            >
                                3
                            </button>

                            <span className="px-1 text-slate-400 font-semibold">&bull;&bull;&bull;</span>

                            <button 
                                onClick={() => setVetCurrentPage(11)}
                                className={`w-11 h-8 rounded-xl flex items-center justify-center font-bold transition-all cursor-pointer ${
                                    vetCurrentPage === 11 
                                        ? 'bg-[#043927] text-white shadow-sm' 
                                        : 'border border-slate-150 bg-white hover:bg-slate-50 text-slate-500'
                                }`}
                            >
                                11
                            </button>

                            {/* Next page */}
                            <button 
                                onClick={() => setVetCurrentPage(p => p + 1)}
                                className="w-8 h-8 rounded-xl border border-slate-150 bg-white hover:bg-slate-50 flex items-center justify-center cursor-pointer"
                            >
                                <ChevronRight size={14} className="stroke-[3.5]" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Alerts widgets bottom row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left font-sans text-xs">
                    {/* Capacity alert card */}
                    <div className="bg-[#FAF8F5] hover:bg-[#EEF2F6]/30 border border-slate-150 rounded-3xl p-5 shadow-xs flex items-start space-x-4 min-h-[96px]">
                        <span className="p-3 bg-[#EEF2F6]/65 border border-slate-150 rounded-2xl text-slate-800 shrink-0">
                            <SlidersHorizontal size={18} className="text-slate-655" />
                        </span>
                        <div className="space-y-1 leading-relaxed">
                            <h4 className="font-extrabold text-slate-800 text-xs">Clinic Capacity Alert</h4>
                            <p className="text-[11px] text-slate-500 font-semibold">
                                Downtown Clinic is currently operating at 95% capacity with only 2 doctors on shift. Consider reassigning staff for the upcoming weekend rush.
                            </p>
                        </div>
                    </div>

                    {/* Verification card */}
                    <div className="bg-[#FAF8F5] hover:bg-[#EEF2F6]/30 border border-slate-150 rounded-3xl p-5 shadow-xs flex items-start space-x-4 min-h-[96px]">
                        <span className="p-3 bg-[#EAF1ED] text-[#043927] border border-emerald-100 rounded-2xl shrink-0">
                            <ShieldCheck size={18} className="text-[#10B981]" />
                        </span>
                        <div className="space-y-1 leading-relaxed">
                            <h4 className="font-extrabold text-slate-800 text-xs">Credential Verification</h4>
                            <p className="text-[11px] text-slate-500 font-semibold">
                                All 42 active practitioners have completed their annual certification review for 2024. System compliance: 100%.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    // Sub-view: Register Doctor Success screen
    const renderRegisterDoctorSuccess = () => {
        const doctor = lastCreatedDoctor || {
            name: 'Dr. Sarah Johnson',
            specialty: 'Surgery',
            idNumber: '#VET-2025-084'
        };

        const handleViewProfileDetail = () => {
            setSelectedDoctorForProfile(doctor);
            setVetSubView('view-profile');
        };

        return (
            <div className="max-w-3xl mx-auto font-sans text-left bg-white rounded-[2rem] border border-slate-100 shadow-xl overflow-hidden mt-4">
                {/* Green Header banner */}
                <div className="bg-[#E6FDF4] p-8 sm:p-12 text-center flex flex-col items-center justify-center space-y-4">
                    <span className="w-16 h-16 rounded-full bg-emerald-600 border-[5px] border-white shadow-md flex items-center justify-center text-white">
                        <Check size={32} className="stroke-[4]" />
                    </span>
                    <div className="space-y-1">
                        <h2 className="text-2.5xl font-bold font-serif text-[#043927] leading-tight">
                            Doctor Profile Created Successfully
                        </h2>
                        <p className="text-[#10B981] text-xs font-semibold max-w-md mx-auto leading-relaxed">
                            The administrative record for the new veterinarian has been securely added to the PawCare network database.
                        </p>
                    </div>
                </div>

                {/* Body Content */}
                <div className="p-8 sm:p-10 space-y-8">
                    
                    {/* Doctor Info card */}
                    <div className="border border-slate-150 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-6 bg-slate-50/20">
                        {/* Avatar */}
                        <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 bg-slate-100 border border-slate-100 shadow-xs">
                            <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150" alt={doctor.name} className="w-full h-full object-cover" />
                        </div>

                        {/* Fields grid */}
                        <div className="grid grid-cols-2 gap-x-8 gap-y-4 w-full text-xs">
                            <div className="space-y-0.5">
                                <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">FULL NAME</span>
                                <span className="font-extrabold text-slate-800 text-sm">{doctor.name}</span>
                            </div>
                            <div className="space-y-0.5">
                                <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">SPECIALTY</span>
                                <div>
                                    <span className="inline-block text-[9px] font-extrabold px-3 py-1 bg-[#E6FDF4] text-[#10B981] rounded-full uppercase tracking-wider mt-0.5">
                                        {doctor.specialty}
                                    </span>
                                </div>
                            </div>
                            <div className="space-y-0.5">
                                <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">ID NUMBER</span>
                                <span className="font-mono font-bold text-slate-700">{doctor.idNumber}</span>
                            </div>
                            <div className="space-y-0.5">
                                <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">STATUS</span>
                                <div className="flex items-center space-x-1.5 font-bold mt-0.5 text-emerald-700">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block shadow-sm"></span>
                                    <span>Active / Verified</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Recommended Actions */}
                    <div className="space-y-4 text-center">
                        <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none text-center">RECOMMENDED ACTIONS</span>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {/* Go to List */}
                            <button
                                onClick={() => setVetSubView('main')}
                                className="px-4 py-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-750 font-bold rounded-2xl text-xs flex flex-col items-center justify-center space-y-2 transition-all cursor-pointer shadow-xs"
                            >
                                <span className="p-2 bg-slate-50 border border-slate-100 rounded-xl text-slate-500">
                                    <FileText size={18} />
                                </span>
                                <span>Go to Veterinarians List</span>
                            </button>

                            {/* Add Another */}
                            <button
                                onClick={() => setVetSubView('create-doctor')}
                                className="px-4 py-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-750 font-bold rounded-2xl text-xs flex flex-col items-center justify-center space-y-2 transition-all cursor-pointer shadow-xs"
                            >
                                <span className="p-2 bg-slate-50 border border-slate-100 rounded-xl text-slate-500">
                                    <UserPlus size={18} />
                                </span>
                                <span>Add Another Doctor</span>
                            </button>

                            {/* View Profile */}
                            <button
                                onClick={handleViewProfileDetail}
                                className="px-4 py-4 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-2xl text-xs flex flex-col items-center justify-center space-y-2 transition-all cursor-pointer shadow-md border-0"
                            >
                                <span className="p-2 bg-emerald-800/40 rounded-xl text-emerald-100">
                                    <Eye size={18} />
                                </span>
                                <span>View Profile</span>
                            </button>
                        </div>
                    </div>

                </div>

                {/* Footer text log info */}
                <div className="bg-slate-50/50 border-t border-slate-100 px-8 py-4 flex items-center space-x-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <Clock size={12} className="stroke-[2.5]" />
                    <span>Logged by System Admin at 14:32 PM</span>
                </div>
            </div>
        );
    };

    // Sub-view: Doctor Profile details
    const renderRegisterDoctorProfileDetail = (doctor) => {
        const doc = doctor || {
            name: 'Dr. Sarah Johnson',
            specialty: 'Surgery',
            credentials: 'BVSc, MVSc (Equine Surgery)',
            idNumber: 'VET-2016-8842',
            experienceYears: 8,
            primaryClinic: 'PawCare Central Hospital',
            shiftType: 'Full-Time (Rotational)',
            consultationFee: '120.00',
            email: 's.johnson@pawcare.admin',
            phone: '+1 (555) 0123-998'
        };

        const handleEditProfile = () => {
            setEditingProfileForm({
                credentials: doc.credentials || 'BVSc, MVSc (Equine Surgery)',
                regNumber: doc.idNumber || 'VET-2016-8842',
                experienceYears: doc.experienceYears || '8',
                primaryClinic: doc.primaryClinic || 'PawCare Central Hospital',
                shiftType: doc.shiftType || 'Full-Time (Rotational)',
                consultationFee: doc.consultationFee || '120.00',
                email: doc.email || 's.johnson@pawcare.admin',
                phone: doc.phone || '+1 (555) 0123-998',
                systemRole: 'Practitioner'
            });
            setIsProfileEditing(true);
        };

        const handleSaveChanges = () => {
            const updated = {
                ...doc,
                credentials: editingProfileForm.credentials,
                idNumber: editingProfileForm.regNumber,
                experienceYears: parseInt(editingProfileForm.experienceYears) || 8,
                primaryClinic: editingProfileForm.primaryClinic,
                shiftType: editingProfileForm.shiftType,
                consultationFee: editingProfileForm.consultationFee,
                email: editingProfileForm.email,
                phone: editingProfileForm.phone
            };
            setSelectedDoctorForProfile(updated);
            showToast('Doctor profile changes saved successfully!', 'success');
            setIsProfileEditing(false);
        };

        const handleScheduleShift = () => {
            showToast(`Opening shift scheduling calendar for ${doc.name}...`, 'success');
        };

        const recentSessions = [
            { id: 1, name: 'Baily', species: 'Canine', type: 'Post-Op Checkup', date: 'Oct 24, 2023', status: 'Completed', avatar: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=100' },
            { id: 2, name: 'Luna', species: 'Feline', type: 'Emergency Trauma', date: 'Oct 23, 2023', status: 'Completed', avatar: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=100' },
            { id: 3, name: 'Silver', species: 'Equine', type: 'Surgical Consultation', date: 'Oct 22, 2023', status: 'Follow-Up', avatar: 'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&q=80&w=100' }
        ];

        return (
            <div className="space-y-6 text-left font-sans bg-[#FAF8F5] pb-8">
                {/* Search Bar header */}
                <div className="relative max-w-md w-full">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <Search size={16} />
                    </span>
                    <input 
                        type="text" 
                        placeholder="Search clinics, doctors, or records..." 
                        className="w-full pl-11 pr-4 py-3 bg-white rounded-2xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-700 shadow-sm"
                        readOnly
                    />
                </div>

                {/* Back Link */}
                <button 
                    onClick={() => {
                        setIsProfileEditing(false);
                        setVetSubView('main');
                    }}
                    className="flex items-center space-x-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition-all cursor-pointer border-0 bg-transparent"
                >
                    <ArrowLeft size={14} className="text-slate-550" />
                    <span>Back to Veterinarians</span>
                </button>

                {/* Header Information Profile panel */}
                <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="flex items-center space-x-5">
                        {/* Avatar verified box */}
                        <div className="relative shrink-0">
                            <div className="w-20 h-20 rounded-full overflow-hidden bg-slate-100 border border-slate-100 shadow-xs">
                                <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150" alt={doc.name} className="w-full h-full object-cover" />
                            </div>
                            <span className="absolute bottom-0 right-0 p-0.5 bg-emerald-500 text-white rounded-full border-2 border-white shadow-sm flex items-center justify-center translate-x-0.5 translate-y-0.5">
                                <Check size={10} className="stroke-[4.5]" />
                            </span>
                        </div>

                        {/* Name and specialty */}
                        <div className="space-y-1.5 text-left font-sans">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                                <h2 className="text-2.5xl font-bold font-serif text-brand-olive leading-none">
                                    {doc.name}
                                </h2>
                                <span className="bg-[#E6FDF4] text-[#10B981] text-[8px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider w-fit">
                                    Active / Verified
                                </span>
                            </div>
                            <div className="flex items-center space-x-2 text-xs text-slate-455 font-bold uppercase tracking-wide">
                                <Activity size={14} className="text-slate-405" />
                                <span>Specialist {doc.specialty || 'Surgeon'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Action buttons on the right */}
                    <div className="flex items-center space-x-3 w-full md:w-auto shrink-0">
                        {isProfileEditing ? (
                            <>
                                <button 
                                    onClick={handleSaveChanges}
                                    className="px-5 py-2.5 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer border-0 w-full md:w-auto flex items-center justify-center space-x-1.5"
                                >
                                    <Save size={14} />
                                    <span>Save Changes</span>
                                </button>
                                <button 
                                    type="button"
                                    onClick={() => setIsProfileEditing(false)}
                                    className="px-5 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs shadow-sm transition-all cursor-pointer w-full md:w-auto text-center"
                                >
                                    Cancel
                                </button>
                            </>
                        ) : (
                            <>
                                <button 
                                    onClick={handleEditProfile}
                                    className="px-5 py-2.5 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer border-0 w-full md:w-auto flex items-center justify-center space-x-1.5"
                                >
                                    <Edit3 size={14} />
                                    <span>Edit Profile</span>
                                </button>
                                <button 
                                    onClick={handleScheduleShift}
                                    className="px-5 py-2.5 bg-[#E6FDF4] hover:bg-[#D8FBEF] text-[#10B981] font-bold rounded-xl text-xs shadow-sm transition-all cursor-pointer border-0 w-full md:w-auto flex items-center justify-center space-x-1.5"
                                >
                                    <Calendar size={14} />
                                    <span>Schedule Shift</span>
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* stats row of 3 metrics cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Appointments */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm space-y-3">
                        <span className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl inline-block">
                            <Calendar size={16} />
                        </span>
                        <div className="space-y-0.5">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Total Appointments</span>
                            <h3 className="text-2xl font-bold font-serif text-brand-olive leading-none">142</h3>
                        </div>
                    </div>

                    {/* Patient Rating */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm space-y-3">
                        <span className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl inline-block">
                            <Star size={16} className="fill-current text-[#10B981]" />
                        </span>
                        <div className="space-y-0.5">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Patient Rating</span>
                            <h3 className="text-2xl font-bold font-serif text-brand-olive leading-none">
                                4.9 <span className="text-xs font-serif font-bold text-slate-405">/ 5</span>
                            </h3>
                        </div>
                    </div>

                    {/* Surgery Success */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm space-y-3">
                        <span className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl inline-block">
                            <Activity size={16} />
                        </span>
                        <div className="space-y-0.5">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Surgery Success</span>
                            <h3 className="text-2xl font-bold font-serif text-brand-olive leading-none">98%</h3>
                        </div>
                    </div>
                </div>

                {/* details cards grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Professional Identity */}
                    <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm space-y-5">
                        <h4 className="font-serif font-bold text-brand-olive text-base border-b border-slate-50 pb-3">Professional Identity</h4>
                        
                        {isProfileEditing ? (
                            <div className="space-y-4 text-xs font-semibold">
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Credentials</span>
                                    <input 
                                        type="text" 
                                        value={editingProfileForm.credentials}
                                        onChange={(e) => setEditingProfileForm({ ...editingProfileForm, credentials: e.target.value })}
                                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-705 shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-olive"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">SLVMC Reg Number</span>
                                    <input 
                                        type="text" 
                                        value={editingProfileForm.regNumber}
                                        onChange={(e) => setEditingProfileForm({ ...editingProfileForm, regNumber: e.target.value })}
                                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-705 shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-olive"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Years of Experience</span>
                                    <input 
                                        type="number" 
                                        value={editingProfileForm.experienceYears}
                                        onChange={(e) => setEditingProfileForm({ ...editingProfileForm, experienceYears: e.target.value })}
                                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-705 shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-olive"
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4 text-xs font-semibold">
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Credentials</span>
                                    <span className="text-slate-800 font-bold block">{doc.credentials}</span>
                                </div>
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">SLVMC Reg Number</span>
                                    <span className="text-slate-800 font-bold block">{doc.idNumber || 'VET-2016-8842'}</span>
                                </div>
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Years of Experience</span>
                                    <span className="text-slate-855 font-bold block">{doc.experienceYears} Years</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Clinical Assignment */}
                    <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm space-y-5">
                        <h4 className="font-serif font-bold text-brand-olive text-base border-b border-slate-50 pb-3">Clinical Assignment</h4>
                        
                        {isProfileEditing ? (
                            <div className="space-y-4 text-xs font-semibold">
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Primary Clinic</span>
                                    <input 
                                        type="text" 
                                        value={editingProfileForm.primaryClinic}
                                        onChange={(e) => setEditingProfileForm({ ...editingProfileForm, primaryClinic: e.target.value })}
                                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-705 shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-olive"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Shift Type</span>
                                    <select 
                                        value={editingProfileForm.shiftType}
                                        onChange={(e) => setEditingProfileForm({ ...editingProfileForm, shiftType: e.target.value })}
                                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-705 shadow-sm focus:outline-none cursor-pointer"
                                    >
                                        <option value="Full-Time (Rotational)">Full-Time (Rotational)</option>
                                        <option value="Part-Time (Rotational)">Part-Time (Rotational)</option>
                                        <option value="On-Call">On-Call</option>
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Consultation Fee</span>
                                    <div className="relative">
                                        <span className="absolute left-3 inset-y-0 flex items-center text-slate-400 text-xs font-bold">$</span>
                                        <input 
                                            type="text" 
                                            value={editingProfileForm.consultationFee}
                                            onChange={(e) => setEditingProfileForm({ ...editingProfileForm, consultationFee: e.target.value })}
                                            className="w-full pl-7 pr-3 py-2.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-705 shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-olive"
                                        />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4 text-xs font-semibold">
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Primary Clinic</span>
                                    <span className="text-slate-800 font-bold block">{doc.primaryClinic || 'PawCare Central Hospital'}</span>
                                </div>
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Shift Type</span>
                                    <span className="text-slate-800 font-bold block">{doc.shiftType || 'Full-Time (Rotational)'}</span>
                                </div>
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Consultation Fee</span>
                                    <span className="text-emerald-705 font-extrabold block">$ {doc.consultationFee || '120.00'}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Contact & Access */}
                    <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm space-y-5">
                        <h4 className="font-serif font-bold text-brand-olive text-base border-b border-slate-50 pb-3">Contact & Access</h4>
                        
                        {isProfileEditing ? (
                            <div className="space-y-4 text-xs font-semibold">
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Email Address</span>
                                    <input 
                                        type="email" 
                                        value={editingProfileForm.email}
                                        onChange={(e) => setEditingProfileForm({ ...editingProfileForm, email: e.target.value })}
                                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-705 shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-olive"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-450 uppercase tracking-widest leading-none">Phone Number</span>
                                    <input 
                                        type="text" 
                                        value={editingProfileForm.phone}
                                        onChange={(e) => setEditingProfileForm({ ...editingProfileForm, phone: e.target.value })}
                                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-705 shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-olive"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-450 uppercase tracking-widest leading-none">System Role</span>
                                    <select 
                                        value={editingProfileForm.systemRole}
                                        onChange={(e) => setEditingProfileForm({ ...editingProfileForm, systemRole: e.target.value })}
                                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-705 shadow-sm focus:outline-none cursor-pointer"
                                    >
                                        <option value="Practitioner">Practitioner</option>
                                        <option value="Administrator">Administrator</option>
                                    </select>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4 text-xs font-semibold">
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Email Address</span>
                                    <span className="text-slate-850 font-bold block lowercase">{doc.email}</span>
                                </div>
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Phone Number</span>
                                    <span className="text-slate-855 font-bold block">{doc.phone}</span>
                                </div>
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">System Role</span>
                                    <div className="mt-1">
                                        <span className="inline-block text-[9px] font-extrabold px-3 py-1 bg-emerald-850 text-white rounded-md uppercase tracking-wider">
                                            Practitioner
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Recent Patient Sessions table */}
                {!isProfileEditing && (
                    <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm space-y-6">
                        <div className="flex justify-between items-center border-b border-slate-50 pb-4">
                            <h3 className="text-base sm:text-lg font-bold font-serif text-brand-olive">
                                Recent Patient Sessions
                            </h3>
                            
                            {/* mini pagination */}
                            <div className="flex items-center space-x-1.5 text-[10px] font-bold text-slate-400">
                                <button className="w-6 h-6 rounded-lg border border-slate-150 bg-white flex items-center justify-center cursor-pointer">
                                    <ArrowLeft size={10} className="stroke-[3.5]" />
                                </button>
                                <button className="w-6 h-6 rounded-lg bg-[#043927] text-white flex items-center justify-center font-bold">1</button>
                                <button className="w-6 h-6 rounded-lg border border-slate-150 bg-white flex items-center justify-center text-slate-500 font-bold">2</button>
                                <button className="w-6 h-6 rounded-lg border border-slate-150 bg-white flex items-center justify-center text-slate-500 font-bold">3</button>
                                <span className="text-slate-400">&bull;&bull;&bull;</span>
                                <button className="w-8 h-6 rounded-lg border border-slate-150 bg-white flex items-center justify-center text-slate-500 font-bold">11</button>
                                <button className="w-6 h-6 rounded-lg border border-slate-150 bg-white flex items-center justify-center cursor-pointer">
                                    <ChevronRight size={12} className="stroke-[3.5]" />
                                </button>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="text-[10px] font-extrabold text-slate-400 tracking-wider uppercase border-b border-slate-50">
                                        <th className="pb-3.5">Patient Name</th>
                                        <th className="pb-3.5">Species</th>
                                        <th className="pb-3.5">Case Type</th>
                                        <th className="pb-3.5">Date</th>
                                        <th className="pb-3.5 text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
                                    {recentSessions.map(session => (
                                        <tr key={session.id} className="hover:bg-slate-50/20">
                                            <td className="py-4">
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-8 h-8 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-100 shadow-xs">
                                                        <img src={session.avatar} alt={session.name} className="w-full h-full object-cover" />
                                                    </div>
                                                    <span className="font-bold text-slate-800">{session.name}</span>
                                                </div>
                                            </td>
                                            <td className="py-4 text-slate-500">{session.species}</td>
                                            <td className="py-4 text-slate-655 font-bold">{session.type}</td>
                                            <td className="py-4 text-slate-500 font-bold">{session.date}</td>
                                            <td className="py-4 text-right">
                                                <span className={`inline-block text-[9px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider ${
                                                    session.status === 'Completed' 
                                                        ? 'bg-emerald-50 text-emerald-700' 
                                                        : 'bg-rose-50 text-rose-705'
                                                }`}>
                                                    {session.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // Sub-view: Modify Working Hours schedule view
    const renderModifyWorkingHours = (doctor) => {
        const doc = doctor || {
            name: 'Dr. Sarah Johnson',
            specialty: 'Surgery',
            credentials: 'BVSc, MVSc (Equine Surgery)',
            idNumber: 'VET-2016-8842',
            experienceYears: 8,
            primaryClinic: 'PawCare Central Hospital',
            shiftType: 'Full-Time (Rotational)',
            consultationFee: '120.00',
            email: 's.johnson@pawcare.admin',
            phone: '+1 (555) 0123-998'
        };

        const calculateTotalHours = () => {
            let total = 0;
            Object.keys(schedWeeklyAvailability).forEach(day => {
                const d = schedWeeklyAvailability[day];
                if (d.active) {
                    d.blocks.forEach(b => {
                        total += parseFloat(b.hrs) || 0;
                    });
                }
            });
            return total;
        };

        const handleToggleDay = (day) => {
            const updated = { ...schedWeeklyAvailability };
            updated[day] = {
                ...updated[day],
                active: !updated[day].active
            };
            if (updated[day].active && updated[day].blocks.length === 0) {
                updated[day].blocks = [{ start: '08:00 AM', end: '05:00 PM', hrs: 9.0 }];
            }
            setSchedWeeklyAvailability(updated);
        };

        const handleAddBlock = (day) => {
            const updated = { ...schedWeeklyAvailability };
            updated[day] = {
                ...updated[day],
                active: true,
                blocks: [...updated[day].blocks, { start: '08:00 AM', end: '05:00 PM', hrs: 9.0 }]
            };
            setSchedWeeklyAvailability(updated);
        };

        const handleRemoveBlock = (day, idx) => {
            const updated = { ...schedWeeklyAvailability };
            const filtered = updated[day].blocks.filter((_, i) => i !== idx);
            updated[day] = {
                ...updated[day],
                blocks: filtered
            };
            if (filtered.length === 0) {
                updated[day].active = false;
            }
            setSchedWeeklyAvailability(updated);
        };

        const handleBlockTimeChange = (day, idx, field, value) => {
            const updated = { ...schedWeeklyAvailability };
            const block = { ...updated[day].blocks[idx], [field]: value };
            updated[day].blocks[idx] = block;
            setSchedWeeklyAvailability(updated);
        };

        const handleApplyMondayToAll = () => {
            const mondayBlocks = schedWeeklyAvailability.Monday.blocks;
            const mondayActive = schedWeeklyAvailability.Monday.active;
            const updated = { ...schedWeeklyAvailability };
            ['Tuesday', 'Wednesday', 'Thursday', 'Friday'].forEach(day => {
                updated[day] = {
                    active: mondayActive,
                    blocks: mondayBlocks.map(b => ({ ...b }))
                };
            });
            setSchedWeeklyAvailability(updated);
            showToast('Applied Monday schedule to Tuesday - Friday!', 'success');
        };

        const handleSaveSchedulePattern = () => {
            showToast('Working hours schedule pattern saved successfully!', 'success');
            setVetSubView('view-profile');
        };

        const handleCancelSchedulePattern = () => {
            setVetSubView('view-profile');
        };

        const totalHours = calculateTotalHours();

        return (
            <div className="space-y-6 text-left font-sans bg-[#FAF8F5] pb-8">
                {/* Header title */}
                <div>
                    <h1 className="text-3xl font-bold font-serif text-brand-olive leading-tight">Modify Working Hours</h1>
                    <p className="text-slate-400 text-xs font-semibold mt-1">Configure clinical shifts, recurrence patterns, and custom exceptions.</p>
                </div>

                {/* Top two columns */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left: Doctor Summary Card */}
                    <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm flex items-start space-x-5">
                        <div className="relative shrink-0">
                            <div className="w-16 h-16 rounded-full overflow-hidden bg-slate-100 border border-slate-100">
                                <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150" alt={doc.name} className="w-full h-full object-cover" />
                            </div>
                        </div>
                        <div className="flex-1 space-y-3">
                            <div className="space-y-1">
                                <div className="flex items-center space-x-2">
                                    <h3 className="font-serif font-bold text-brand-olive text-lg leading-none">{doc.name}</h3>
                                    <span className="bg-[#E6FDF4] text-[#10B981] text-[8px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center space-x-1 shrink-0">
                                        <Check size={8} className="stroke-[4.5]" />
                                        <span>Clinic Verified</span>
                                    </span>
                                </div>
                                <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wide">Senior Veterinary Surgeon</p>
                            </div>
                            <div className="divide-y divide-slate-100 text-xs font-semibold text-slate-655 pt-1 space-y-2">
                                <div className="flex justify-between items-center pb-2">
                                    <span className="text-slate-400">Current Status</span>
                                    <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-md">Active</span>
                                </div>
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-slate-400">Dept.</span>
                                    <span className="text-slate-700 font-bold">Emergency & Surgical</span>
                                </div>
                                <div className="flex justify-between items-center pt-2 border-0">
                                    <span className="text-slate-400">Last Updated</span>
                                    <span className="text-slate-700 font-bold italic">Oct 24, 2023</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Shift Parameters Card */}
                    <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm space-y-4">
                        <h4 className="font-serif font-bold text-brand-olive text-base">Shift Parameters</h4>
                        
                        <div className="space-y-3">
                            <div className="space-y-1">
                                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">Shift Type</label>
                                <select 
                                    value={schedShiftType} 
                                    onChange={(e) => setSchedShiftType(e.target.value)}
                                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-olive cursor-pointer"
                                >
                                    <option value="Full-Time (40h/week)">Full-Time (40h/week)</option>
                                    <option value="Part-Time (20h/week)">Part-Time (20h/week)</option>
                                    <option value="On-Call / Variable">On-Call / Variable</option>
                                </select>
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">Recurring Logic</label>
                                <div className="grid grid-cols-3 gap-3">
                                    {['Weekly', 'Bi-Weekly', 'Monthly'].map(type => (
                                        <button 
                                            key={type}
                                            type="button"
                                            onClick={() => setSchedRecurringLogic(type)}
                                            className={`px-3 py-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-center space-x-1.5 transition-all cursor-pointer border-0 ${
                                                schedRecurringLogic === type 
                                                    ? 'bg-[#E6FDF4] border-[#10B981] text-[#043927]' 
                                                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                                            }`}
                                        >
                                            <span className={`w-3 h-3 rounded-full border flex items-center justify-center shrink-0 ${
                                                schedRecurringLogic === type ? 'border-[#10B981]' : 'border-slate-300'
                                            }`}>
                                                {schedRecurringLogic === type && <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>}
                                            </span>
                                            <span>{type}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Weekly Availability Card */}
                <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm space-y-6">
                    <div className="flex justify-between items-center border-b border-slate-50 pb-4">
                        <div className="text-left">
                            <h3 className="text-base sm:text-lg font-bold font-serif text-brand-olive leading-none">Weekly Availability</h3>
                            <p className="text-[11px] text-slate-400 font-semibold mt-1">Set the standard working hours for a typical week.</p>
                        </div>
                        <button 
                            type="button"
                            onClick={handleApplyMondayToAll}
                            className="text-xs font-bold text-[#10B981] hover:text-[#0b875d] transition-all flex items-center space-x-1.5 bg-transparent border-0 cursor-pointer"
                        >
                            <Save size={12} />
                            <span>Apply Monday to all days</span>
                        </button>
                    </div>

                    {/* Days List */}
                    <div className="divide-y divide-slate-100">
                        {Object.keys(schedWeeklyAvailability).map(day => {
                            const d = schedWeeklyAvailability[day];
                            return (
                                <div key={day} className="py-5 flex flex-col md:flex-row md:items-start justify-between gap-4 first:pt-0 last:pb-0 text-xs">
                                    {/* Toggle & Day Label */}
                                    <div className="flex items-center space-x-4 min-w-[120px] pt-2">
                                        <button 
                                            type="button"
                                            onClick={() => handleToggleDay(day)}
                                            className={`w-10 h-5 rounded-full p-0.5 transition-all flex items-center cursor-pointer border-0 ${
                                                d.active ? 'bg-[#10B981]' : 'bg-slate-200'
                                            }`}
                                        >
                                            <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-all transform ${
                                                d.active ? 'translate-x-5' : 'translate-x-0'
                                            }`} />
                                        </button>
                                        <span className={`font-bold ${d.active ? 'text-slate-800' : 'text-slate-400'}`}>{day}</span>
                                    </div>

                                    {/* Blocks List */}
                                    <div className="flex-1 space-y-3">
                                        {d.active ? (
                                            d.blocks.map((block, idx) => (
                                                <div key={idx} className="flex flex-wrap items-center gap-3">
                                                    {/* Start Time input */}
                                                    <div className="flex items-center space-x-2">
                                                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Start</span>
                                                        <input 
                                                            type="text" 
                                                            value={block.start}
                                                            onChange={(e) => handleBlockTimeChange(day, idx, 'start', e.target.value)}
                                                            className="w-28 px-3 py-2 bg-white border border-slate-250 rounded-lg text-xs font-bold text-slate-700 shadow-xs focus:outline-none focus:ring-1 focus:ring-[#10B981]"
                                                        />
                                                    </div>

                                                    {/* Arrow indicator */}
                                                    <span className="text-slate-400 font-extrabold">&rarr;</span>

                                                    {/* End Time input */}
                                                    <div className="flex items-center space-x-2">
                                                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">End</span>
                                                        <input 
                                                            type="text" 
                                                            value={block.end}
                                                            onChange={(e) => handleBlockTimeChange(day, idx, 'end', e.target.value)}
                                                            className="w-28 px-3 py-2 bg-white border border-slate-250 rounded-lg text-xs font-bold text-slate-700 shadow-xs focus:outline-none focus:ring-1 focus:ring-[#10B981]"
                                                        />
                                                    </div>

                                                    {/* Hours badge */}
                                                    <span className="text-[#10B981] font-bold text-xs shrink-0">{block.hrs.toFixed(1)} hrs</span>

                                                    {/* Delete button */}
                                                    <button 
                                                        type="button"
                                                        onClick={() => handleRemoveBlock(day, idx)}
                                                        className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg border-0 bg-transparent cursor-pointer"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            ))
                                        ) : (
                                            <span className="text-slate-400 italic leading-loose">Scheduled Off-Duty</span>
                                        )}

                                        {/* Add block button */}
                                        <div className="pt-1">
                                            <button 
                                                type="button"
                                                onClick={() => handleAddBlock(day)}
                                                className="text-[11px] font-bold text-[#10B981] hover:text-[#0b875d] flex items-center space-x-1 bg-transparent border-0 cursor-pointer"
                                            >
                                                <PlusCircle size={12} />
                                                <span>Add Shift Block</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Footer Weekly Summary */}
                    <div className="bg-[#FAF8F5] border border-dashed border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-bold">
                        <div className="flex items-center space-x-2 text-slate-700">
                            <Calendar size={16} className="text-[#10B981]" />
                            <span>Total Weekly Commitment: <span className="text-[#10B981]">{totalHours.toFixed(1)} Hours</span></span>
                        </div>
                        {totalHours > 40 && (
                            <span className="bg-rose-50 border border-rose-100 text-rose-705 px-3 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wide">
                                Overtime Possible
                            </span>
                        )}
                    </div>
                </div>

                {/* Exceptions & Time Off Card */}
                <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm space-y-6">
                    <div className="flex justify-between items-center border-b border-slate-50 pb-4">
                        <div className="text-left">
                            <h3 className="text-base sm:text-lg font-bold font-serif text-brand-olive leading-none">Exceptions & Time Off</h3>
                            <p className="text-[11px] text-slate-400 font-semibold mt-1">Manage specific date overrides, holidays, or one-time surgical shifts.</p>
                        </div>
                        <button 
                            type="button"
                            onClick={() => {
                                const newId = schedExceptions.length + 1;
                                setSchedExceptions([...schedExceptions, {
                                    id: newId,
                                    title: 'Custom surgical coverage shift',
                                    date: 'Jan 15, 2024 (08:00 - 16:00)',
                                    type: 'Overtime Shift'
                                }]);
                                showToast('Added a new schedule exception template!', 'success');
                            }}
                            className="px-3.5 py-1.5 bg-[#E6FDF4] hover:bg-[#D8FBEF] text-[#10B981] font-bold rounded-lg text-xs flex items-center space-x-1 border-0 cursor-pointer"
                        >
                            <PlusCircle size={12} />
                            <span>Add Exception</span>
                        </button>
                    </div>

                    {/* Exceptions List */}
                    <div className="space-y-3">
                        {schedExceptions.map(exc => (
                            <div key={exc.id} className="bg-[#FAF8F5] border border-slate-100 rounded-2xl p-4 flex items-center justify-between gap-4 hover:shadow-xs transition-all text-xs font-bold text-slate-700">
                                <div className="flex items-center space-x-4">
                                    <span className={`p-2.5 rounded-xl shrink-0 ${
                                        exc.type === 'Out of Office' 
                                            ? 'bg-rose-50 text-rose-700 border border-rose-100' 
                                            : 'bg-emerald-50 text-[#10B981] border border-emerald-100'
                                    }`}>
                                        <Calendar size={16} />
                                    </span>
                                    <div className="space-y-0.5 text-left">
                                        <h4 className="font-bold text-slate-800">{exc.title}</h4>
                                        <p className="text-[10px] text-slate-400 font-semibold">{exc.date}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3 shrink-0">
                                    <span className={`inline-block text-[9px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider ${
                                        exc.type === 'Out of Office' 
                                            ? 'bg-slate-100 text-slate-500' 
                                            : 'bg-[#E6FDF4] text-emerald-700 border border-emerald-100'
                                    }`}>
                                        {exc.type}
                                    </span>
                                    <button 
                                        type="button"
                                        onClick={() => {
                                            setSchedExceptions(schedExceptions.filter(e => e.id !== exc.id));
                                            showToast('Schedule exception removed.', 'success');
                                        }}
                                        className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg border-0 bg-transparent cursor-pointer"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom buttons */}
                <div className="flex justify-end items-center space-x-3">
                    <button 
                        type="button"
                        onClick={handleCancelSchedulePattern}
                        className="px-5 py-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs shadow-sm transition-all cursor-pointer w-full sm:w-auto text-center"
                    >
                        Cancel Changes
                    </button>
                    <button 
                        type="button"
                        onClick={handleSaveSchedulePattern}
                        className="px-5 py-3 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer border-0 w-full sm:w-auto text-center"
                    >
                        Save Schedule Pattern
                    </button>
                </div>
            </div>
        );
    };

    const renderCreateVet = () => {
        if (vetSubView === 'create-doctor') {
            return renderRegisterDoctorForm();
        }
        if (vetSubView === 'create-success') {
            return renderRegisterDoctorSuccess();
        }
        if (vetSubView === 'view-profile') {
            return renderRegisterDoctorProfileDetail(selectedDoctorForProfile);
        }
        if (vetSubView === 'modify-hours') {
            return renderModifyWorkingHours(selectedDoctorForProfile);
        }
        return renderVeterinariansList();
    };

    // Render Emergencies Console list
    const renderEmergencies = () => {
        const liveFeed = [
            {
                id: 'em-1',
                pet_name: 'Luna',
                breed: 'Golden Retriever',
                owner_name: 'Sarah Johnson',
                contact_number: '+1 (555) 902-3482',
                alert_time: '10:15 AM',
                clinic_location: 'Greenwood Specialty Clinic'
            },
            {
                id: 'em-2',
                pet_name: 'Milo',
                breed: 'Siamese Cat',
                owner_name: 'Mark Davies',
                contact_number: '+1 (555) 223-1190',
                alert_time: '11:02 AM',
                clinic_location: 'South Bay Vet Hospital'
            }
        ];

        const confirmedFeed = [
            {
                id: 'em-c1',
                pet_name: 'Cooper',
                breed: 'Beagle',
                confirmed_at: '09:45 AM',
                assigned_vet: 'Dr. Elena Vance',
                status: 'STABILIZED'
            },
            {
                id: 'em-c2',
                pet_name: 'Bella',
                breed: 'Poodle',
                confirmed_at: '08:20 AM',
                assigned_vet: 'Dr. Sarah Jenkins',
                status: 'STABILIZED'
            }
        ];

        // Filter feed lists
        const filteredLive = liveFeed.filter(e => 
            e.pet_name.toLowerCase().includes(emergencySearchQuery.toLowerCase()) ||
            e.breed.toLowerCase().includes(emergencySearchQuery.toLowerCase()) ||
            e.owner_name.toLowerCase().includes(emergencySearchQuery.toLowerCase())
        );

        const filteredConfirmed = confirmedFeed.filter(e => 
            e.pet_name.toLowerCase().includes(emergencySearchQuery.toLowerCase()) ||
            e.breed.toLowerCase().includes(emergencySearchQuery.toLowerCase()) ||
            e.assigned_vet.toLowerCase().includes(emergencySearchQuery.toLowerCase())
        );

        return (
            <div className="space-y-8 text-left font-sans bg-[#FAF8F5]">
                {/* Search & Action bar */}
                <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
                    <div className="relative flex-1">
                        <span className="absolute left-3.5 top-3.5 text-slate-400">
                            <Search size={16} />
                        </span>
                        <input 
                            type="text" 
                            placeholder="Search cases, patients, or owners..."
                            value={emergencySearchQuery}
                            onChange={(e) => setEmergencySearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-full text-xs focus:outline-none text-slate-700 font-medium shadow-sm"
                        />
                    </div>
                    <button 
                        type="button"
                        onClick={loadAdminData}
                        className="px-6 py-3 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-full text-xs shadow-md transition-all flex items-center justify-center space-x-1.5 cursor-pointer border-0 shrink-0"
                    >
                        <RefreshCw size={14} /> <span>Refresh Feed</span>
                    </button>
                </div>

                {/* Header title */}
                <div className="space-y-1">
                    <h1 className="text-3.5xl font-bold font-serif text-brand-olive tracking-tight">
                        Clinical Operational Dashboard
                    </h1>
                    <p className="text-slate-400 text-xs sm:text-sm font-semibold">
                        Emergency alert monitoring and clinical workflow management.
                    </p>
                </div>

                {/* Stats widgets */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Stat Card 1 */}
                    <div className="bg-white rounded-3xl border-l-4 border-l-rose-600 border border-slate-100 p-6 shadow-sm flex items-center justify-between h-32 relative overflow-hidden">
                        <div className="space-y-1">
                            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">TOTAL CURRENT EMERGENCIES</p>
                            <span className="text-5xl font-extrabold text-rose-600 font-serif block">04</span>
                        </div>
                        <span className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center font-extrabold text-2xl">
                            *
                        </span>
                    </div>

                    {/* Stat Card 2 */}
                    <div className="bg-white rounded-3xl border-l-4 border-l-emerald-600 border border-slate-100 p-6 shadow-sm flex items-center justify-between h-32 relative overflow-hidden">
                        <div className="space-y-1">
                            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">CONFIRMED TODAY</p>
                            <span className="text-5xl font-extrabold text-emerald-600 font-serif block">12</span>
                        </div>
                        <span className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center">
                            <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </span>
                    </div>
                </div>

                {/* Live Emergency Feed Card */}
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6 space-y-6">
                    <div className="flex justify-between items-center border-b border-slate-50 pb-4">
                        <h3 className="font-bold text-slate-800 text-base flex items-center space-x-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block animate-pulse shrink-0"></span>
                            <span>Live Emergency Feed</span>
                        </h3>
                        <span className="px-3 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-wide bg-[#FFF1F2] text-rose-600">
                            AWAITING TRIAGE
                        </span>
                    </div>

                    {/* Feed Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left border-collapse">
                            <thead>
                                <tr className="text-[10px] text-slate-400 font-bold uppercase tracking-wider border-b border-slate-50 pb-3">
                                    <th className="pb-4 pt-1 font-bold">PATIENT (SPECIES/BREED)</th>
                                    <th className="pb-4 pt-1 font-bold">OWNER CONTACT</th>
                                    <th className="pb-4 pt-1 font-bold">ALERT TIME</th>
                                    <th className="pb-4 pt-1 font-bold">CLINIC LOCATION</th>
                                    <th className="pb-4 pt-1 font-bold text-right pr-4">ACTION</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredLive.map((item) => (
                                    <tr key={item.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50">
                                        <td className="py-4">
                                            <div className="flex items-center space-x-3">
                                                <span className="w-8 h-8 rounded-full bg-rose-50 text-rose-650 flex items-center justify-center shrink-0">
                                                    <svg className="w-4 h-4 text-rose-600 fill-current" viewBox="0 0 24 24">
                                                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                                                    </svg>
                                                </span>
                                                <div>
                                                    <h4 className="font-bold text-slate-800 text-sm leading-snug">{item.pet_name}</h4>
                                                    <span className="text-[10px] text-slate-400 font-bold block">{item.breed}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4">
                                            <h4 className="font-bold text-slate-800 text-sm leading-snug">{item.owner_name}</h4>
                                            <span className="text-[10px] text-slate-400 font-bold block">{item.contact_number}</span>
                                        </td>
                                        <td className="py-4 font-bold text-rose-600 text-sm">
                                            {item.alert_time}
                                        </td>
                                        <td className="py-4 text-slate-500 font-medium">
                                            {item.clinic_location}
                                        </td>
                                        <td className="py-4 text-right pr-4">
                                            <button 
                                                type="button"
                                                onClick={() => showToast(`Triage processing started for ${item.pet_name}`, 'success')}
                                                className="px-5 py-2 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer border-0 shadow-sm"
                                            >
                                                Process
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Confirmed Alerts Today Card */}
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6 space-y-6">
                    <div className="flex justify-between items-center border-b border-slate-50 pb-4">
                        <h3 className="font-bold text-slate-800 text-base flex items-center space-x-2">
                            <span className="text-emerald-600 shrink-0">
                                <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </span>
                            <span>Confirmed Alerts (Today)</span>
                        </h3>
                        <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#059669]">
                            PROCESSED & LOGGED
                        </span>
                    </div>

                    {/* Confirmed Alerts Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left border-collapse">
                            <thead>
                                <tr className="text-[10px] text-slate-400 font-bold uppercase tracking-wider border-b border-slate-50 pb-3">
                                    <th className="pb-4 pt-1 font-bold">PATIENT</th>
                                    <th className="pb-4 pt-1 font-bold">CONFIRMED AT</th>
                                    <th className="pb-4 pt-1 font-bold">ASSIGNED VET</th>
                                    <th className="pb-4 pt-1 font-bold text-right pr-4">STATUS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredConfirmed.map((item) => (
                                    <tr key={item.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50">
                                        <td className="py-4 font-bold text-slate-850 text-sm">
                                            {item.pet_name} <span className="text-slate-400 font-semibold">({item.breed})</span>
                                        </td>
                                        <td className="py-4 text-slate-500 font-medium">
                                            {item.confirmed_at}
                                        </td>
                                        <td className="py-4 text-slate-500 font-semibold">
                                            {item.assigned_vet}
                                        </td>
                                        <td className="py-4 text-right pr-4">
                                            <span className="px-3 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-wide bg-[#EAF1ED] text-[#059669]">
                                                STABILIZED
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        );
    };

    // Render Audit logs search
    const renderAuditLogs = () => {
        const defaultMedicalRecords = [
            {
                id: 1,
                ref: 'PCR-2025-0782',
                pet_name: 'Buddy',
                breed: 'Golden Retriever',
                owner_name: 'Elena Ross',
                date: 'Oct 24, 2023',
                time: '10:30 AM',
                type: 'Vaccination',
                typeColor: 'bg-emerald-50 text-emerald-700 border-emerald-100/50',
                vet_name: 'Dr. Daniel Rivera',
                vet_initials: 'DR',
                avatar: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=100',
                notes: 'Administered yearly DHPP and Rabies vaccine. Patient reacted well, no immediate side effects observed. Recommended standard monitoring for 24 hours.',
                vitals: { weight: '32.4 kg', temp: '101.5°F', heartRate: '95 bpm' }
            },
            {
                id: 2,
                ref: 'PCR-2025-0811',
                pet_name: 'Luna',
                breed: 'Domestic Shorthair',
                owner_name: 'Marcus Chen',
                date: 'Oct 23, 2023',
                time: '02:15 PM',
                type: 'Surgery: Dental',
                typeColor: 'bg-rose-50 text-rose-700 border-rose-100/30',
                vet_name: 'Dr. Aisha Smith',
                vet_initials: 'AS',
                avatar: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=100',
                notes: 'Performed routine dental cleaning and prophylaxis. Extracted one premolar due to severe root exposure. Administered local nerve block and post-op pain management. Patient is stable.',
                vitals: { weight: '4.2 kg', temp: '100.8°F', heartRate: '120 bpm' }
            },
            {
                id: 3,
                ref: 'PCR-2025-0904',
                pet_name: 'Max',
                breed: 'French Bulldog',
                owner_name: 'Sarah Miller',
                date: 'Oct 23, 2023',
                time: '09:00 AM',
                type: 'Medical Issue: Skin Allergy',
                typeColor: 'bg-slate-100 text-slate-700 border-slate-200/50',
                vet_name: 'Dr. Liam Wong',
                vet_initials: 'LW',
                avatar: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=100',
                notes: 'Presented with severe pruritus and erythematous patches on belly and paws. Suspected seasonal pollen allergy. Prescribed Apoquel and weekly medicated baths. Recheck in two weeks.',
                vitals: { weight: '12.8 kg', temp: '102.1°F', heartRate: '110 bpm' }
            },
            {
                id: 4,
                ref: 'PCR-2025-0955',
                pet_name: 'Bella',
                breed: 'Siberian Husky',
                owner_name: 'Kevin Thorne',
                date: 'Oct 22, 2023',
                time: '04:45 PM',
                type: 'Routine Checkup',
                typeColor: 'bg-slate-100 text-slate-700 border-slate-200/50',
                vet_name: 'Dr. Sarah Jenkins',
                vet_initials: 'SJ',
                avatar: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&q=80&w=100',
                notes: 'Annual physical exam. Coat, teeth, and joints in excellent condition. Weight is stable. Discussed nutrition and joint supplements as she enters senior phase.',
                vitals: { weight: '24.5 kg', temp: '101.2°F', heartRate: '88 bpm' }
            }
        ];

        // Format database appointments as additional records if available
        const dbRecords = appointments.map((a, i) => {
            const initials = `${a.vet_first_name?.[0] || 'V'}${a.vet_last_name?.[0] || 'S'}`;
            return {
                id: `db-${a.id}`,
                ref: `PCR-2025-${(1000 + a.id)}`,
                pet_name: a.pet_name,
                breed: a.species || 'Patient',
                owner_name: `${a.owner_first_name} ${a.owner_last_name}`,
                date: 'Oct 21, 2023',
                time: a.appointment_time || '10:00 AM',
                type: a.appointment_type || 'General Checkup',
                typeColor: 'bg-slate-100 text-slate-700 border-slate-200/50',
                vet_name: `Dr. ${a.vet_first_name} ${a.vet_last_name}`,
                vet_initials: initials,
                avatar: a.species === 'Cat' 
                    ? 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=100'
                    : 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=100',
                notes: a.notes || 'Routine consult. Checked overall vital health metrics. Checked body weight and cardiovascular function.',
                vitals: { weight: '15.2 kg', temp: '101.1°F', heartRate: '92 bpm' }
            };
        });

        const listRecords = dbRecords.length > 0 ? [...dbRecords, ...defaultMedicalRecords] : defaultMedicalRecords;

        // Apply filters
        const filteredRecords = listRecords.filter(r => {
            const matchesSearch = 
                r.pet_name.toLowerCase().includes(recordsSearchQuery.toLowerCase()) ||
                r.owner_name.toLowerCase().includes(recordsSearchQuery.toLowerCase()) ||
                r.vet_name.toLowerCase().includes(recordsSearchQuery.toLowerCase()) ||
                r.type.toLowerCase().includes(recordsSearchQuery.toLowerCase());
            
            const matchesType = recordsFilterType === 'All' || r.type.includes(recordsFilterType);
            
            return matchesSearch && matchesType;
        });

        return (
            <div className="space-y-6 text-left font-sans bg-[#FAF8F5] pb-8">
                {/* Search Header Row */}
                <div className="relative max-w-md w-full">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <Search size={16} />
                    </span>
                    <input 
                        type="text" 
                        placeholder="Search records, pets, or clinics..." 
                        value={recordsSearchQuery}
                        onChange={(e) => setRecordsSearchQuery(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-white rounded-2xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-700 shadow-sm"
                    />
                </div>

                {/* Dashboard Header Title Row */}
                <div className="space-y-1">
                    <h1 className="text-3.5xl font-bold font-serif text-brand-olive tracking-tight">
                        Medical Records Archive
                    </h1>
                    <p className="text-slate-400 text-xs sm:text-sm font-semibold">
                        Platform-wide clinical history and patient documentation.
                    </p>
                </div>

                {/* 3 Metrics Cards row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Card 1: Total Records */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex items-center space-x-4 h-24">
                        <span className="p-3 bg-[#EAF1ED] text-brand-olive rounded-2xl">
                            <FileText size={20} />
                        </span>
                        <div className="space-y-0.5">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">TOTAL RECORDS</span>
                            <h3 className="text-2xl font-bold font-serif text-brand-olive leading-none">12,482</h3>
                            <span className="text-[9px] text-emerald-600 font-extrabold flex items-center space-x-0.5 pt-0.5">
                                <span>&bull;</span> <span>+4.2% this month</span>
                            </span>
                        </div>
                    </div>

                    {/* Card 2: Recently Updated */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex items-center space-x-4 h-24">
                        <span className="p-3 bg-[#EAF1ED] text-brand-olive rounded-2xl">
                            <RefreshCw size={20} />
                        </span>
                        <div className="space-y-0.5">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">RECENTLY UPDATED</span>
                            <h3 className="text-2xl font-bold font-serif text-brand-olive leading-none">142</h3>
                            <span className="text-[9px] text-slate-400 font-semibold block pt-0.5">In the last 24 hours</span>
                        </div>
                    </div>

                    {/* Card 3: Pending Reports */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex items-center space-x-4 h-24">
                        <span className="p-3 bg-rose-50 text-rose-500 rounded-2xl">
                            <ShieldAlert size={20} />
                        </span>
                        <div className="space-y-0.5">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">PENDING REPORTS</span>
                            <h3 className="text-2xl font-bold font-serif text-brand-olive leading-none">12</h3>
                            <span className="text-[9px] text-rose-500 font-bold block pt-0.5 uppercase tracking-wide">Requires attention</span>
                        </div>
                    </div>
                </div>

                {/* Filter Controls Row */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white rounded-[2rem] border border-slate-100 p-4 shadow-sm text-xs font-semibold text-slate-700">
                    <div className="flex flex-wrap items-center gap-3">
                        {/* Visit Type Button Picker */}
                        <div className="flex items-center space-x-2 border border-slate-150 rounded-xl p-1 text-[11px] font-bold bg-slate-50">
                            <button 
                                onClick={() => setRecordsFilterType('All')}
                                className={`px-4 py-1.5 rounded-lg border transition-all cursor-pointer ${
                                    recordsFilterType === 'All' 
                                        ? 'bg-white border-slate-200 text-slate-700 shadow-xs' 
                                        : 'border-transparent text-slate-400 hover:text-slate-650'
                                }`}
                            >
                                All Types
                            </button>
                            <button 
                                onClick={() => setRecordsFilterType('Vaccination')}
                                className={`px-4 py-1.5 rounded-lg border transition-all cursor-pointer ${
                                    recordsFilterType === 'Vaccination' 
                                        ? 'bg-white border-slate-200 text-slate-700 shadow-xs' 
                                        : 'border-transparent text-slate-400 hover:text-slate-650'
                                }`}
                            >
                                Vaccination
                            </button>
                            <button 
                                onClick={() => setRecordsFilterType('Surgery')}
                                className={`px-4 py-1.5 rounded-lg border transition-all cursor-pointer ${
                                    recordsFilterType === 'Surgery' 
                                        ? 'bg-white border-slate-200 text-slate-700 shadow-xs' 
                                        : 'border-transparent text-slate-400 hover:text-slate-650'
                                }`}
                            >
                                Surgery
                            </button>
                        </div>

                        {/* Date Range Selector Box */}
                        <button className="px-4 py-2.5 bg-slate-50 border border-slate-150 rounded-xl text-xs font-bold text-slate-750 flex items-center space-x-2.5 cursor-pointer">
                            <Calendar size={13} className="text-slate-400" />
                            <span>Oct 01 - Oct 31, 2023</span>
                        </button>

                        {/* Clinic Location dropdown */}
                        <select 
                            value={recordsFilterLocation}
                            onChange={(e) => setRecordsFilterLocation(e.target.value)}
                            className="px-4 py-2.5 bg-slate-50 border border-slate-150 rounded-xl text-xs font-bold text-slate-750 focus:outline-none cursor-pointer"
                        >
                            <option value="All">All Locations</option>
                            <option value="Suburban">Suburban Branch</option>
                            <option value="Downtown">Downtown HQ</option>
                        </select>
                    </div>

                    {/* Advanced Filters Trigger */}
                    <button className="px-4 py-2 bg-[#FAF8F5] border border-slate-150 hover:bg-slate-50 text-slate-750 rounded-xl font-bold flex items-center space-x-1.5 cursor-pointer">
                        <SlidersHorizontal size={13} className="text-slate-550" />
                        <span>Advanced Filters</span>
                    </button>
                </div>

                {/* Table of Records */}
                <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm flex flex-col justify-between">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="text-[10px] font-extrabold text-slate-400 tracking-wider uppercase border-b border-slate-50">
                                    <th className="pb-3.5 pt-2">Patient & Owner</th>
                                    <th className="pb-3.5 pt-2">Visit Date & Time</th>
                                    <th className="pb-3.5 pt-2">Type/Condition</th>
                                    <th className="pb-3.5 pt-2">Assigned Vet</th>
                                    <th className="pb-3.5 pt-2 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
                                {filteredRecords.length > 0 ? (
                                    filteredRecords.map(r => (
                                        <tr key={r.id} className="hover:bg-slate-55/15">
                                            {/* Patient info */}
                                            <td className="py-4.5">
                                                <div className="flex items-center space-x-3.5">
                                                    <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 shrink-0 shadow-xs">
                                                        <img 
                                                            src={r.avatar} 
                                                            alt={r.pet_name} 
                                                            className="w-full h-full object-cover"
                                                            onError={(e) => e.target.src = `https://api.dicebear.com/7.x/pixel-art/svg?seed=${r.pet_name}`}
                                                        />
                                                    </div>
                                                    <div className="text-left font-sans">
                                                        <h4 className="font-bold text-slate-800 text-xs leading-tight">{r.pet_name}</h4>
                                                        <p className="text-[10px] text-slate-400 font-semibold block mt-0.5 leading-none">
                                                            {r.breed} &bull; <span className="text-slate-500 font-bold">{r.owner_name}</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Visit Date & Time */}
                                            <td className="py-4.5 text-left font-sans">
                                                <h4 className="font-bold text-slate-800 text-xs leading-tight">{r.date}</h4>
                                                <p className="text-[10px] text-slate-400 font-semibold block mt-0.5 leading-none">{r.time}</p>
                                            </td>

                                            {/* Visit Type Badge */}
                                            <td className="py-4.5">
                                                <span className={`inline-block text-[9px] font-extrabold px-3 py-1 rounded-md uppercase tracking-wider border ${r.typeColor}`}>
                                                    {r.type}
                                                </span>
                                            </td>

                                            {/* Assigned Vet */}
                                            <td className="py-4.5">
                                                <div className="flex items-center space-x-2.5">
                                                    <span className="w-7 h-7 rounded-full bg-[#FAF8F5] text-slate-600 text-[10px] font-extrabold flex items-center justify-center border border-slate-200 shrink-0">
                                                        {r.vet_initials}
                                                    </span>
                                                    <span className="font-bold text-slate-700 text-xs">{r.vet_name}</span>
                                                </div>
                                            </td>

                                            {/* Action trigger */}
                                            <td className="py-4.5 text-right">
                                                <button 
                                                    onClick={() => setSelectedRecordForDetail(r)}
                                                    className="px-4 py-2 bg-[#043927] hover:bg-[#022A1D] text-white font-extrabold rounded-xl text-center text-[10px] transition-all cursor-pointer border-0 shadow-xs uppercase tracking-wide"
                                                >
                                                    View Full Record
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="py-8 text-center text-slate-400 text-xs font-semibold">No medical records found matching search query filters.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination controls footer */}
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-5 mt-3 border-t border-slate-50 text-[10px] font-bold text-slate-400">
                        <span>Showing 1 to {filteredRecords.length} of 12,482 records</span>
                        
                        <div className="flex items-center space-x-1.5 text-xs text-slate-600">
                            {/* Prev page */}
                            <button 
                                disabled={recordsCurrentPage === 1}
                                onClick={() => setRecordsCurrentPage(p => Math.max(1, p - 1))}
                                className="w-8 h-8 rounded-xl border border-slate-150 bg-white hover:bg-slate-50 flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                <ArrowLeft size={11} className="stroke-[3.5] rotate-0" />
                            </button>

                            {/* Page numbers */}
                            <button 
                                onClick={() => setRecordsCurrentPage(1)}
                                className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold transition-all cursor-pointer ${
                                    recordsCurrentPage === 1 
                                        ? 'bg-[#043927] text-white shadow-sm' 
                                        : 'border border-slate-150 bg-white hover:bg-slate-50 text-slate-500'
                                }`}
                            >
                                1
                            </button>
                            
                            <button 
                                onClick={() => setRecordsCurrentPage(2)}
                                className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold transition-all cursor-pointer ${
                                    recordsCurrentPage === 2 
                                        ? 'bg-[#043927] text-white shadow-sm' 
                                        : 'border border-slate-150 bg-white hover:bg-slate-50 text-slate-500'
                                }`}
                            >
                                2
                            </button>

                            <button 
                                onClick={() => setRecordsCurrentPage(3)}
                                className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold transition-all cursor-pointer ${
                                    recordsCurrentPage === 3 
                                        ? 'bg-[#043927] text-white shadow-sm' 
                                        : 'border border-slate-150 bg-white hover:bg-slate-50 text-slate-500'
                                }`}
                            >
                                3
                            </button>

                            <span className="px-1 text-slate-400 font-semibold">&bull;&bull;&bull;</span>

                            <button 
                                onClick={() => setRecordsCurrentPage(3121)}
                                className={`w-11 h-8 rounded-xl flex items-center justify-center font-bold transition-all cursor-pointer ${
                                    recordsCurrentPage === 3121 
                                        ? 'bg-[#043927] text-white shadow-sm' 
                                        : 'border border-slate-150 bg-white hover:bg-slate-50 text-slate-500'
                                }`}
                            >
                                3,121
                            </button>

                            {/* Next page */}
                            <button 
                                onClick={() => setRecordsCurrentPage(p => p + 1)}
                                className="w-8 h-8 rounded-xl border border-slate-150 bg-white hover:bg-slate-50 flex items-center justify-center cursor-pointer"
                            >
                                <ChevronRight size={14} className="stroke-[3.5]" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Medical Record Detail Modal Overlay */}
                {selectedRecordForDetail && (
                    <div className="fixed inset-0 bg-slate-900/40 dark:bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in text-xs font-semibold text-slate-700">
                        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/60 shadow-xl max-w-lg w-full p-6 sm:p-8 space-y-6 relative text-left">
                            {/* Close cross trigger */}
                            <button 
                                onClick={() => setSelectedRecordForDetail(null)}
                                className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer border-0 bg-transparent"
                            >
                                <X size={16} />
                            </button>

                            {/* Header details */}
                            <div className="space-y-1">
                                <span className="bg-[#E6FDF4] text-[#10B981] text-[9px] font-extrabold px-3 py-1 rounded-md uppercase tracking-wider inline-block">
                                    Archive Verified Case
                                </span>
                                <h3 className="text-xl font-bold font-serif text-brand-olive mt-1.5">
                                    Clinical Case Record Details
                                </h3>
                                <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">
                                    CASE REF: #{selectedRecordForDetail.ref}
                                </p>
                            </div>

                            {/* Patient details block */}
                            <div className="grid grid-cols-2 gap-4 bg-[#FAF8F5] border border-slate-100 rounded-2xl p-4">
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">PATIENT & BREED</span>
                                    <span className="font-extrabold text-slate-800 text-xs block mt-0.5">
                                        {selectedRecordForDetail.pet_name} ({selectedRecordForDetail.breed})
                                    </span>
                                </div>
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">PET OWNER</span>
                                    <span className="font-extrabold text-slate-800 text-xs block mt-0.5">
                                        {selectedRecordForDetail.owner_name}
                                    </span>
                                </div>
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">VISIT TIMELINE</span>
                                    <span className="font-extrabold text-slate-800 text-xs block mt-0.5">
                                        {selectedRecordForDetail.date} &bull; {selectedRecordForDetail.time}
                                    </span>
                                </div>
                                <div className="space-y-1">
                                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">ATTENDING CLINICIAN</span>
                                    <span className="font-extrabold text-slate-800 text-xs block mt-0.5">
                                        {selectedRecordForDetail.vet_name}
                                    </span>
                                </div>
                            </div>

                            {/* Vitals metrics */}
                            <div className="space-y-2">
                                <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">PATIENT VITALS</span>
                                <div className="grid grid-cols-3 gap-3 bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                                    <div className="space-y-0.5">
                                        <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wide">Weight</span>
                                        <span className="font-bold text-slate-700 text-xs">{selectedRecordForDetail.vitals.weight}</span>
                                    </div>
                                    <div className="space-y-0.5 border-x border-slate-200">
                                        <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wide">Temperature</span>
                                        <span className="font-bold text-slate-700 text-xs">{selectedRecordForDetail.vitals.temp}</span>
                                    </div>
                                    <div className="space-y-0.5">
                                        <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wide">Heart Rate</span>
                                        <span className="font-bold text-slate-700 text-xs">{selectedRecordForDetail.vitals.heartRate}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Notes */}
                            <div className="space-y-2">
                                <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">CLINICAL TREATMENT NOTES</span>
                                <div className="border border-slate-150 rounded-2xl p-4 text-xs font-medium text-slate-650 leading-relaxed bg-white">
                                    {selectedRecordForDetail.notes}
                                </div>
                            </div>

                            {/* Controls */}
                            <div className="pt-2 flex space-x-3.5">
                                <button 
                                    onClick={() => setSelectedRecordForDetail(null)}
                                    className="w-full py-3 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-xl shadow-md transition-all text-center border-0 cursor-pointer"
                                >
                                    Dismiss Detail Log
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // Render Testimonial Reviews Moderation
    const renderReviews = () => {
        return (
            <div className="space-y-6">
                <h2 className="text-2xl font-bold">Client Testimonials Moderation</h2>
                {pendingReviews.length === 0 ? (
                    <p className="text-slate-400 text-sm py-4 text-center">No pending testimonial reviews awaiting moderation.</p>
                ) : (
                    <div className="grid gap-4">
                        {pendingReviews.map(r => (
                            <div key={r.id} className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex justify-between items-center">
                                <div className="space-y-2 text-sm">
                                    <h4 className="font-bold">{r.reviewer_name} &bull; Rating: {r.rating}/5</h4>
                                    <p className="text-slate-500 italic">"{r.comment}"</p>
                                </div>
                                <div className="flex space-x-2">
                                    <button onClick={() => handleReviewModeration(r.id, 'approved')} className="p-2 bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white rounded-lg transition-all">
                                        <CheckCircle2 size={16} />
                                    </button>
                                    <button onClick={() => handleReviewModeration(r.id, 'rejected')} className="p-2 bg-rose-500/10 text-rose-600 border border-rose-500/20 hover:bg-rose-500 hover:text-white rounded-lg transition-all">
                                        <XCircle size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    // Sub-view: Notifications feed and settings
    const renderNotifications = () => {
        const handleUpdatePreferences = () => {
            showToast('Notification preferences updated successfully!', 'success');
        };

        return (
            <div className="space-y-6 text-left font-sans bg-[#FAF8F5] pb-8">
                {/* Search Bar header */}
                <div className="relative max-w-md w-full">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <Search size={16} />
                    </span>
                    <input 
                        type="text" 
                        placeholder="Search notifications..." 
                        className="w-full pl-11 pr-4 py-3 bg-white rounded-2xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-700 shadow-sm"
                        readOnly
                    />
                </div>

                {/* Urgent Actions Title Row */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <span className="text-rose-600">
                            <AlertTriangle size={18} className="fill-rose-600/10 stroke-[2.5]" />
                        </span>
                        <h2 className="text-xl font-bold font-serif text-brand-olive">Urgent Actions</h2>
                    </div>
                    <span className="bg-rose-700 text-white text-[8px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                        Immediate Attention Required
                    </span>
                </div>

                {/* Urgent alert card */}
                {!urgentAlertDismissed && (
                    <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm flex flex-col md:flex-row items-start justify-between p-6 md:p-8 gap-6 border-l-[6px] border-l-rose-600 text-xs text-slate-700 font-semibold text-left">
                        <div className="flex items-start space-x-5">
                            <span className="p-4 bg-rose-50 text-rose-600 border border-rose-100 rounded-2xl shrink-0 mt-1">
                                <AlertCircle size={22} className="stroke-[2.5]" />
                            </span>
                            <div className="space-y-2">
                                <h3 className="text-base font-serif font-bold text-brand-olive leading-tight">Emergency Queue Overload - Central Clinic</h3>
                                <p className="text-slate-450 leading-relaxed max-w-xl font-medium">
                                    Current wait times exceed 120 minutes at the Central Veterinary Hub. Automatic rerouting is partially active but manual intervention for critical transfers is required immediately.
                                </p>
                                <div className="flex items-center space-x-4 pt-1 text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">
                                    <span>ID: #EMG-9923</span>
                                    <span className="flex items-center space-x-1">
                                        <Clock size={11} />
                                        <span>14 mins ago</span>
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Card actions */}
                        <div className="flex items-center space-x-3 shrink-0 self-center md:self-start">
                            <button 
                                onClick={() => {
                                    setSubTab('emergencies');
                                    showToast('Navigated to Emergency Triage control.', 'success');
                                }}
                                className="px-5 py-3 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer border-0"
                            >
                                Manage Queue
                            </button>
                            <button 
                                onClick={() => {
                                    setUrgentAlertDismissed(true);
                                    showToast('Urgent alert dismissed.', 'success');
                                }}
                                className="px-5 py-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs shadow-sm transition-all cursor-pointer"
                            >
                                Dismiss
                            </button>
                        </div>
                    </div>
                )}

                {/* Two columns grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                    {/* Left: Feed list (Col span 2) */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Today Feed */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-bold font-serif text-brand-olive leading-none">Today</h3>
                                <button 
                                    onClick={() => showToast('All notifications marked as read.', 'success')}
                                    className="text-xs font-bold text-[#10B981] hover:text-[#0b875d] transition-all bg-transparent border-0 cursor-pointer"
                                >
                                    Mark all as read
                                </button>
                            </div>

                            <div className="space-y-3">
                                {/* Application row */}
                                <div className="bg-white rounded-[2rem] border border-slate-100 p-5 flex items-center justify-between gap-4 shadow-xs text-xs font-semibold text-slate-700 text-left">
                                    <div className="flex items-center space-x-4">
                                        <span className="p-3 bg-[#E6FDF4] text-[#10B981] rounded-2xl shrink-0">
                                            <UserPlus size={18} />
                                        </span>
                                        <div className="space-y-1">
                                            <h4 className="font-bold text-slate-800 leading-tight">New Doctor Application: Dr. Aruni Silva</h4>
                                            <p className="text-[11px] text-slate-400 font-medium leading-tight">Board-certified Specialist in Avian Medicine. Documentation verification pending.</p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end space-y-2 shrink-0">
                                        <span className="text-[10px] text-slate-400 font-extrabold uppercase">09:42 AM</span>
                                        <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
                                    </div>
                                </div>

                                {/* Integrity row */}
                                <div className="bg-white rounded-[2rem] border border-slate-100 p-5 flex items-center justify-between gap-4 shadow-xs text-xs font-semibold text-slate-700 text-left">
                                    <div className="flex items-center space-x-4">
                                        <span className="p-3 bg-sky-50 text-sky-600 border border-sky-100 rounded-2xl shrink-0">
                                            <Shield size={18} />
                                        </span>
                                        <div className="space-y-1">
                                            <h4 className="font-bold text-slate-800 leading-tight">Daily System Integrity Check &ndash; Passed</h4>
                                            <p className="text-[11px] text-slate-400 font-medium leading-tight">All 48 distributed clinical nodes responded successfully. No latency detected.</p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end space-y-2 shrink-0">
                                        <span className="text-[10px] text-slate-400 font-extrabold uppercase">04:00 AM</span>
                                        <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* This Week Feed */}
                        <div className="space-y-4 pt-2">
                            <h3 className="text-lg font-bold font-serif text-brand-olive leading-none">This Week</h3>

                            <div className="space-y-3">
                                {/* Pending reports row */}
                                <div className="bg-white rounded-[2rem] border border-slate-100 p-5 flex items-center justify-between gap-4 shadow-xs text-xs font-semibold text-slate-700 text-left">
                                    <div className="flex items-center space-x-4">
                                        <span className="p-3 bg-rose-50 text-rose-600 border border-rose-100 rounded-2xl shrink-0">
                                            <Clipboard size={18} />
                                        </span>
                                        <div className="space-y-1">
                                            <h4 className="font-bold text-slate-800 leading-tight">Pending Clinical Reports (&gt;48h)</h4>
                                            <p className="text-[11px] text-slate-400 font-medium leading-tight">6 reports remain in 'Draft' status across the Westside District clinics.</p>
                                        </div>
                                    </div>
                                    <span className="text-[10px] text-slate-405 font-extrabold uppercase shrink-0">Oct 24</span>
                                </div>

                                {/* Backup row */}
                                <div className="bg-white rounded-[2rem] border border-slate-100 p-5 flex items-center justify-between gap-4 shadow-xs text-xs font-semibold text-slate-700 text-left">
                                    <div className="flex items-center space-x-4">
                                        <span className="p-3 bg-purple-50 text-purple-600 border border-purple-100 rounded-2xl shrink-0">
                                            <Database size={18} />
                                        </span>
                                        <div className="space-y-1">
                                            <h4 className="font-bold text-slate-800 leading-tight">Database Backup Successful</h4>
                                            <p className="text-[11px] text-slate-400 font-medium leading-tight">Full encrypted backup stored at AWS-East cluster. Version 8.2.1-b.</p>
                                        </div>
                                    </div>
                                    <span className="text-[10px] text-slate-405 font-extrabold uppercase shrink-0">Oct 22</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Settings sidebar (Col span 1) */}
                    <div className="bg-white rounded-[2rem] border border-slate-105 p-6 shadow-sm space-y-6 text-left">
                        <div className="flex items-center space-x-3 pb-3 border-b border-slate-100">
                            <Sliders size={18} className="text-brand-olive" />
                            <h3 className="font-serif font-bold text-brand-olive text-lg leading-none">Notification Settings</h3>
                        </div>

                        <div className="divide-y divide-slate-100 space-y-4">
                            {/* Toggle 1: System Alerts */}
                            <div className="flex items-center justify-between pt-4 first:pt-0">
                                <div className="space-y-0.5 max-w-[180px]">
                                    <h4 className="text-xs font-bold text-slate-850">System Alerts</h4>
                                    <p className="text-[10px] text-slate-400 font-medium leading-tight">Real-time infrastructure health logs</p>
                                </div>
                                <button 
                                    onClick={() => setNotifSystemAlerts(!notifSystemAlerts)}
                                    className={`w-10 h-5 rounded-full p-0.5 transition-all flex items-center cursor-pointer border-0 ${
                                        notifSystemAlerts ? 'bg-[#10B981]' : 'bg-slate-205'
                                    }`}
                                >
                                    <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-all transform ${
                                        notifSystemAlerts ? 'translate-x-5' : 'translate-x-0'
                                    }`} />
                                </button>
                            </div>

                            {/* Toggle 2: Emergency Broadcasts */}
                            <div className="flex items-center justify-between pt-4">
                                <div className="space-y-0.5 max-w-[180px]">
                                    <h4 className="text-xs font-bold text-slate-850">Emergency Broadcasts</h4>
                                    <p className="text-[10px] text-slate-400 font-medium leading-tight">Mass messaging to all active staff</p>
                                </div>
                                <button 
                                    onClick={() => setNotifEmergBroadcasts(!notifEmergBroadcasts)}
                                    className={`w-10 h-5 rounded-full p-0.5 transition-all flex items-center cursor-pointer border-0 ${
                                        notifEmergBroadcasts ? 'bg-[#10B981]' : 'bg-slate-205'
                                    }`}
                                >
                                    <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-all transform ${
                                        notifEmergBroadcasts ? 'translate-x-5' : 'translate-x-0'
                                    }`} />
                                </button>
                            </div>

                            {/* Toggle 3: Appointment Reminders */}
                            <div className="flex items-center justify-between pt-4">
                                <div className="space-y-0.5 max-w-[180px]">
                                    <h4 className="text-xs font-bold text-slate-850">Appointment Reminders</h4>
                                    <p className="text-[10px] text-slate-400 font-medium leading-tight">Patient visit booking notifications</p>
                                </div>
                                <button 
                                    onClick={() => setNotifApptReminders(!notifApptReminders)}
                                    className={`w-10 h-5 rounded-full p-0.5 transition-all flex items-center cursor-pointer border-0 ${
                                        notifApptReminders ? 'bg-[#10B981]' : 'bg-slate-205'
                                    }`}
                                >
                                    <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-all transform ${
                                        notifApptReminders ? 'translate-x-5' : 'translate-x-0'
                                    }`} />
                                </button>
                            </div>

                            {/* Toggle 4: Clinical Report Status */}
                            <div className="flex items-center justify-between pt-4">
                                <div className="space-y-0.5 max-w-[180px]">
                                    <h4 className="text-xs font-bold text-slate-850">Clinical Report Status</h4>
                                    <p className="text-[10px] text-slate-400 font-medium leading-tight">Tracking report completion delays</p>
                                </div>
                                <button 
                                    onClick={() => setNotifReportStatus(!notifReportStatus)}
                                    className={`w-10 h-5 rounded-full p-0.5 transition-all flex items-center cursor-pointer border-0 ${
                                        notifReportStatus ? 'bg-[#10B981]' : 'bg-slate-205'
                                    }`}
                                >
                                    <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-all transform ${
                                        notifReportStatus ? 'translate-x-5' : 'translate-x-0'
                                    }`} />
                                </button>
                            </div>
                        </div>

                        {/* Settings save button */}
                        <div className="pt-2">
                            <button 
                                type="button"
                                onClick={handleUpdatePreferences}
                                className="w-full py-3 border border-[#10B981] hover:bg-emerald-50 text-[#043927] font-bold rounded-2xl text-xs transition-all flex items-center justify-center space-x-1.5 cursor-pointer shadow-sm"
                            >
                                <ClipboardCheck size={14} className="text-[#10B981]" />
                                <span>Update Preferences</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-8 text-left font-sans bg-[#FAF8F5]">
            
            {/* Top Search bar & Refresh ribbon */}
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                <div className="relative flex-1 max-w-md w-full">
                    <span className="absolute left-3.5 top-3 text-slate-400">
                        <Search size={16} />
                    </span>
                    <input 
                        type="text" 
                        placeholder="Search clinics, staff, or records..."
                        value={globalSearchQuery}
                        onChange={(e) => setGlobalSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-full text-xs focus:outline-none text-slate-700 font-semibold shadow-sm"
                    />
                </div>
                <button 
                    type="button" 
                    onClick={loadAdminData}
                    className="px-5 py-2.5 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 border-0 cursor-pointer shadow-sm shrink-0"
                >
                    <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                    <span>Refresh</span>
                </button>
            </div>

            {msg.text && (
                <div className={`p-4 rounded-xl border flex items-center space-x-2 text-sm font-semibold shadow-md ${
                    msg.type === 'error' ? 'bg-rose-500/10 border-rose-500 text-rose-600' : 'bg-emerald-500/10 border-emerald-500 text-emerald-600'
                }`}>
                    <span>{msg.text}</span>
                </div>
            )}

            {/* Render active dashboard panel */}
            {(() => {
                switch (subTab) {
                    case 'users': return renderUsers();
                    case 'create-vet': return renderCreateVet();
                    case 'appointments': return renderAppointments();
                    case 'emergencies': return renderEmergencies();
                    case 'audit-logs': return renderAuditLogs();
                    case 'reviews': return renderReviews();
                    case 'notifications': return renderNotifications();
                    default: return renderOverview();
                }
            })()}
        </div>
    );
}
