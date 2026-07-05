// frontend/src/pages/OwnerDashboard.jsx
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Heart, Calendar, Clock, Plus, Trash2, Edit2, ShieldAlert, Award, FileText, AlertTriangle, AlertOctagon, HelpCircle, CheckCircle, ArrowRight, Eye, Download, PawPrint, Bell, ChevronRight, LayoutDashboard, Scale, Search, AlertCircle, Mail } from 'lucide-react';
import EmergencyConfirmation from '../components/EmergencyConfirmation';

export default function OwnerDashboard({ currentTab, setCurrentTab, selectedSymptomTriage, setSelectedSymptomTriage }) {
    const { user } = useAuth();
    const [subTab, setSubTab] = useState('overview'); // overview, pets, book-appt, emergencies, records
    const [isRegistering, setIsRegistering] = useState(false);
    const [reportSearchQuery, setReportSearchQuery] = useState('');
    const [viewingMedicalHistory, setViewingMedicalHistory] = useState(false);
    const [historySearchQuery, setHistorySearchQuery] = useState('');
    const [historyFilter, setHistoryFilter] = useState('All');
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [reviewStars, setReviewStars] = useState(4);
    const [reviewNotes, setReviewNotes] = useState('');
    
    // States for data
    const [pets, setPets] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [vets, setVets] = useState([]);
    const [records, setRecords] = useState([]);
    const [emergencies, setEmergencies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState({ text: '', type: '' });
    const [confirmedAlert, setConfirmedAlert] = useState(null);

    // Forms states
    const [petForm, setPetForm] = useState({ name: '', species: '', breed: '', age_years: 0, age_months: 0, gender: 'Male', weight: '', medical_conditions: '' });
    const [petPhotos, setPetPhotos] = useState([]);
    const [selectedPetDetail, setSelectedPetDetail] = useState(null);
    const [editMode, setEditMode] = useState(false);
    
    const [apptForm, setApptForm] = useState({ pet_id: '', veterinarian_id: '', appointment_date: '', appointment_time: '', appointment_type: 'General Checkup', notes: '' });
    const [availableSlots, setAvailableSlots] = useState([]);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [reschedulingAppt, setReschedulingAppt] = useState(null);

    const [emergForm, setEmergForm] = useState({ pet_id: '', severity: 'Moderate', description: '', contact_number: '' });
    const [emergMedia, setEmergMedia] = useState([]);

    const mockPets = [
        { 
            id: 'pet-buddy', 
            name: 'Buddy', 
            species: 'Dog', 
            breed: 'Golden Retriever', 
            age_years: 3, 
            age_months: 0, 
            gender: 'Male', 
            weight: 32.0, 
            status: 'Healthy', 
            last_visit: 'Oct 12, 2023',
            avatar: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=200' 
        },
        { 
            id: 'pet-luna', 
            name: 'Luna', 
            species: 'Cat', 
            breed: 'Bombay Cat',
            age_years: 2, 
            age_months: 0, 
            gender: 'Female', 
            weight: 4.2, 
            status: 'Action Req.', 
            rabies_status: 'Overdue 3d',
            avatar: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=200' 
        },
        { 
            id: 'pet-coco', 
            name: 'Coco', 
            species: 'Rabbit', 
            breed: 'Holland Lop', 
            age_years: 1, 
            age_months: 0, 
            gender: 'Female', 
            weight: 1.8, 
            status: 'Healthy', 
            next_checkup: 'Dec 05, 2023',
            avatar: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&q=80&w=200' 
        }
    ];

    // Auto-prefill if redirected from Symptom Checker
    useEffect(() => {
        if (currentTab === 'book-appt' && selectedSymptomTriage) {
            setSubTab('book-appt');
            setApptForm(prev => ({
                ...prev,
                notes: `Triage Result: ${selectedSymptomTriage.severity} Severity. Selected Symptoms: ${selectedSymptomTriage.symptoms.join(', ')}. Details: ${selectedSymptomTriage.notes || ''}`
            }));
            // Clear once consumed
            setSelectedSymptomTriage(null);
        } else if (currentTab === 'emergencies') {
            setSubTab('emergencies');
        }
    }, [currentTab, selectedSymptomTriage]);

    // Load initial data
    const loadDashboardData = async () => {
        setLoading(true);
        try {
            // Load Pets
            const petRes = await api.get('/pets');
            if (petRes.success) setPets(petRes.pets);

            // Load Appointments
            const apptRes = await api.get('/appointments');
            if (apptRes.success) setAppointments(apptRes.appointments);

            // Load Medical Records
            const recRes = await api.get('/records');
            if (recRes.success) setRecords(recRes.records);

            // Load Emergencies
            const emRes = await api.get('/emergencies');
            if (emRes.success) setEmergencies(emRes.alerts || emRes.emergencies || []);

            // Load Vets list for booking dropdown
            // We can parse Vets from schedules endpoint
            const schRes = await api.get('/schedules');
            if (schRes.success) {
                // Get unique vets from schedule templates
                const uniqueVets = [];
                const seenVetIds = new Set();
                schRes.schedules.forEach(s => {
                    const vetId = s.veterinarian_id;
                    if (!seenVetIds.has(vetId)) {
                        seenVetIds.add(vetId);
                        uniqueVets.push({
                            id: vetId,
                            name: `Dr. ${s.first_name} ${s.last_name}`
                        });
                    }
                });
                setVets(uniqueVets);
            }
        } catch (err) {
            console.error('Error loading dashboard:', err);
            // Setup fallback mocks if backend not ready
            setPets([{ id: 'PET-204958', name: 'Max', species: 'Dog', breed: 'Golden Retriever', age_years: 2, age_months: 4, gender: 'Male', weight: 28.5, status: 'active' }]);
            setAppointments([{ id: 1, appointment_number: 'APPT-104958', pet_name: 'Max', vet_first_name: 'Sarah', vet_last_name: 'Smith', appointment_date: '2026-06-25', appointment_time: '10:00:00', appointment_type: 'General Checkup', status_name: 'Scheduled' }]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboardData();
    }, [subTab]);

    const showToast = (text, type = 'success') => {
        setMsg({ text, type });
        setTimeout(() => setMsg({ text: '', type: '' }), 4000);
    };

    // Load available slots when vet and date are selected
    useEffect(() => {
        const fetchSlots = async () => {
            if (!apptForm.veterinarian_id || !apptForm.appointment_date) return;
            setLoadingSlots(true);
            try {
                const res = await api.get(`/appointments/availability?veterinarian_id=${apptForm.veterinarian_id}&date=${apptForm.appointment_date}`);
                if (res.success) {
                    setAvailableSlots(res.slots);
                }
            } catch (err) {
                // Fallback slots
                setAvailableSlots([
                    { time: '09:00:00', formatted: '09:00 AM' },
                    { time: '10:00:00', formatted: '10:00 AM' },
                    { time: '11:00:00', formatted: '11:00 AM' },
                    { time: '14:00:00', formatted: '02:00 PM' },
                    { time: '15:00:00', formatted: '03:00 PM' }
                ]);
            } finally {
                setLoadingSlots(false);
            }
        };
        fetchSlots();
    }, [apptForm.veterinarian_id, apptForm.appointment_date]);

    // Pet Registration
    const handlePetRegister = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        Object.keys(petForm).forEach(key => formData.append(key, petForm[key]));
        
        for (let i = 0; i < petPhotos.length; i++) {
            formData.append('photos[]', petPhotos[i]);
        }

        try {
            if (editMode && selectedPetDetail) {
                const res = await api.post(`/pets/${selectedPetDetail.id}`, formData); // Using post for FormData updates in PHP
                if (res.success) {
                    showToast('Pet updated successfully!');
                    setEditMode(false);
                    setSelectedPetDetail(null);
                    setIsRegistering(false);
                    setCurrentTab('pets');
                    setSubTab('pets');
                }
            } else {
                const res = await api.post('/pets', formData);
                if (res.success) {
                    showToast('New pet registered successfully!');
                    setPetForm({ name: '', species: '', breed: '', age_years: 0, age_months: 0, gender: 'Male', weight: '', medical_conditions: '' });
                    setPetPhotos([]);
                    setIsRegistering(false);
                    setCurrentTab('pets');
                    setSubTab('pets');
                }
            }
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleDeactivatePet = async (petId) => {
        if (!window.confirm("Are you sure you want to deactivate this pet profile? This cannot be undone.")) return;
        try {
            const res = await api.delete(`/pets/${petId}`);
            if (res.success) {
                showToast('Pet profile deactivated successfully');
                loadDashboardData();
            }
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // Booking Submission
    const handleBookSubmit = async (e) => {
        e.preventDefault();
        try {
            if (reschedulingAppt) {
                const res = await api.put(`/appointments/${reschedulingAppt.id}`, {
                    appointment_date: apptForm.appointment_date,
                    appointment_time: apptForm.appointment_time,
                    notes: apptForm.notes
                });
                if (res.success) {
                    showToast('Appointment rescheduled successfully!');
                    setReschedulingAppt(null);
                    setApptForm({ pet_id: '', veterinarian_id: '', appointment_date: '', appointment_time: '', appointment_type: 'General Checkup', notes: '' });
                    setCurrentTab('overview');
                    setSubTab('overview');
                }
            } else {
                const res = await api.post('/appointments', apptForm);
                if (res.success) {
                    showToast('Appointment booked successfully!');
                    setApptForm({ pet_id: '', veterinarian_id: '', appointment_date: '', appointment_time: '', appointment_type: 'General Checkup', notes: '' });
                    setCurrentTab('overview');
                    setSubTab('overview');
                }
            }
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleCancelAppt = async (apptId) => {
        if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
        try {
            const res = await api.delete(`/appointments/${apptId}`);
            if (res.success) {
                showToast('Appointment cancelled.');
                loadDashboardData();
            }
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const startReschedule = (appt) => {
        setReschedulingAppt(appt);
        setApptForm({
            pet_id: appt.pet_id,
            veterinarian_id: appt.veterinarian_id,
            appointment_date: appt.appointment_date,
            appointment_time: appt.appointment_time,
            appointment_type: appt.appointment_type,
            notes: appt.notes || ''
        });
        setCurrentTab('book-appt');
        setSubTab('book-appt');
    };

    // Submit Emergency Alert
    const handleEmergSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        Object.keys(emergForm).forEach(key => {
            if (emergForm[key]) formData.append(key, emergForm[key]);
        });
        
        for (let i = 0; i < emergMedia.length; i++) {
            formData.append('media[]', emergMedia[i]);
        }

        try {
            const res = await api.post('/emergencies', formData);
            if (res.success) {
                // Find selected pet detail for the confirmation screen
                const selectedPet = (pets.length > 0 ? pets : mockPets).find(p => p.id === emergForm.pet_id);
                
                // Get current system time formatted as HH:mm:ss | Month DD, YYYY
                const timeString = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
                const dateString = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                
                // Select an assigned vet if available, else default to Dr. Sarah Jenkins
                const assignedDoctor = (vets && vets.length > 0) ? vets[0].name : 'Dr. Sarah Jenkins';

                setConfirmedAlert({
                    id: res.alert_id || '992381',
                    pet_name: selectedPet ? selectedPet.name : 'Luna',
                    pet_species: selectedPet ? (selectedPet.species || 'Feline') : 'Feline',
                    pet_breed: selectedPet ? (selectedPet.breed || 'Persian Cat') : 'Bombay Cat',
                    pet_age: selectedPet ? (selectedPet.age_years ? `${selectedPet.age_years}y` : '4y') : '4y',
                    severity: emergForm.severity || 'Critical',
                    description: emergForm.description || 'Acute Respiratory Distress',
                    time_logged: `${timeString} | ${dateString}`,
                    assigned_vet: assignedDoctor
                });

                showToast('Emergency Priority Alert logged successfully! Doctors notified.', 'success');
                setEmergForm({ pet_id: '', severity: 'Moderate', description: '', contact_number: '' });
                setEmergMedia([]);
            }
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // Render Sub Tab Overview (Dashboard)
    const renderOverview = () => {
        const activePets = pets.length > 0 ? pets : mockPets;
        
        return (
            <div className="space-y-8 text-left font-sans bg-[#FAF8F5]">
                {/* Header row */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                        <h1 className="text-3.5xl font-bold font-serif text-brand-olive tracking-tight">
                            Hello , {user?.first_name || 'Kavinda'}
                        </h1>
                        <p className="text-slate-400 text-xs sm:text-sm font-semibold">
                            Here is the latest on your furry family members.
                        </p>
                    </div>

                    <div className="flex items-center space-x-3.5">
                        <button 
                            type="button"
                            onClick={() => setCurrentTab('book-appt')}
                            className="px-6 py-3 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-full text-xs shadow-md transition-all flex items-center space-x-1.5 cursor-pointer border-0"
                        >
                            <span>+ Book Appointment</span>
                        </button>
                        <button 
                            type="button"
                            onClick={() => setCurrentTab('emergencies')}
                            className="px-6 py-3 bg-[#FF6B6B] hover:bg-[#E05A5A] text-white font-bold rounded-full text-xs shadow-md transition-all flex items-center space-x-1.5 cursor-pointer border-0"
                        >
                            <AlertTriangle size={14} className="stroke-[2.5] text-white" />
                            <span>Emergency</span>
                        </button>
                    </div>
                </div>

                {/* Statistics Cards Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-slate-700 font-semibold">
                    {/* Stat 1 */}
                    <div className="bg-white rounded-3xl border border-slate-105 p-5 shadow-sm flex flex-col justify-between h-32 relative overflow-hidden">
                        <div className="flex justify-between items-start">
                            <span className="p-2.5 bg-[#EAF1ED] text-brand-olive rounded-xl">
                                <PawPrint size={18} />
                            </span>
                            <span className="text-3.5xl font-extrabold text-brand-olive font-serif">{activePets.length}</span>
                        </div>
                        <p className="text-slate-405 text-[10px] font-bold uppercase tracking-wider">Registered Pets</p>
                    </div>
                    {/* Stat 2 */}
                    <div className="bg-white rounded-3xl border border-slate-105 p-5 shadow-sm flex flex-col justify-between h-32 relative overflow-hidden">
                        <div className="flex justify-between items-start">
                            <span className="p-2.5 bg-[#E0F2FE] text-sky-600 rounded-xl">
                                <Calendar size={18} />
                            </span>
                            <span className="text-3.5xl font-extrabold text-brand-olive font-serif">1</span>
                        </div>
                        <p className="text-slate-405 text-[10px] font-bold uppercase tracking-wider">Upcoming Appt</p>
                    </div>
                    {/* Stat 3 */}
                    <div className="bg-[#FFF5F5] rounded-3xl border border-[#FCA5A5] p-5 shadow-sm flex flex-col justify-between h-32 relative overflow-hidden">
                        <div className="flex justify-between items-start">
                            <span className="p-2.5 bg-rose-100 text-rose-600 rounded-xl">
                                <ShieldAlert size={18} />
                            </span>
                            <span className="text-3.5xl font-extrabold text-rose-600 font-serif">2</span>
                        </div>
                        <p className="text-rose-500 text-[10px] font-bold uppercase tracking-wider">Vaccines Due</p>
                    </div>
                    {/* Stat 4 */}
                    <div className="bg-white rounded-3xl border border-slate-105 p-5 shadow-sm flex flex-col justify-between h-32 relative overflow-hidden">
                        <div className="flex justify-between items-start">
                            <span className="p-2.5 bg-slate-100 text-slate-505 rounded-xl">
                                <Mail size={18} />
                            </span>
                            <span className="text-3.5xl font-extrabold text-brand-olive font-serif">1</span>
                        </div>
                        <p className="text-slate-405 text-[10px] font-bold uppercase tracking-wider">New Notification</p>
                    </div>
                </div>

                {/* Main section body split */}
                <div className="grid lg:grid-cols-12 gap-8 items-start">
                    
                    {/* Left main: span 8 */}
                    <div className="lg:col-span-8 space-y-6">
                        
                        {/* My Pets list */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center space-x-2">
                                    <h3 className="text-lg font-bold font-serif text-brand-olive">My Pets</h3>
                                    <button 
                                        type="button"
                                        onClick={() => {
                                            setCurrentTab('pets');
                                            setIsRegistering(true);
                                        }}
                                        className="w-5 h-5 bg-[#E6FDF4] hover:bg-brand-light-green text-[#10B981] font-extrabold text-xs rounded-full flex items-center justify-center border-0 cursor-pointer shrink-0"
                                    >
                                        +
                                    </button>
                                </div>
                                <button 
                                    type="button"
                                    onClick={() => setCurrentTab('pets')}
                                    className="text-[#10B981] hover:text-[#0b875d] text-xs font-bold tracking-wide border-0 bg-transparent cursor-pointer"
                                >
                                    View All
                                </button>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-6">
                                {activePets.slice(0, 2).map((pet) => {
                                    const isActionReq = pet.status === 'Action Req.' || pet.status === 'Vaccine Due';
                                    return (
                                        <div 
                                            key={pet.id} 
                                            className={`bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex items-center space-x-4 ${
                                                isActionReq ? 'border-l-4 border-l-[#FF8E29]' : ''
                                            }`}
                                        >
                                            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 shrink-0">
                                                <img 
                                                    src={pet.avatar || "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=150"} 
                                                    alt={pet.name} 
                                                    className="w-full h-full object-cover" 
                                                />
                                            </div>
                                            <div className="space-y-1.5 flex-1 min-w-0 text-left">
                                                <div className="flex items-center justify-between gap-2">
                                                    <h4 className="font-bold font-serif text-brand-olive truncate">{pet.name}</h4>
                                                    <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide shrink-0 ${
                                                        isActionReq
                                                            ? 'bg-[#FFF3E6] text-[#FF8E29]'
                                                            : 'bg-[#EAF1ED] text-[#059669]'
                                                    }`}>
                                                        {isActionReq ? 'Action Req.' : '• Healthy'}
                                                    </span>
                                                </div>
                                                <p className="text-[11px] text-slate-400 font-bold truncate">
                                                    {pet.breed} &bull; {pet.age_years} yrs
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Attention Required alert */}
                        <div className="space-y-4 pt-2 text-left">
                            <h3 className="text-lg font-bold font-serif text-brand-olive flex items-center space-x-1.5">
                                <span className="text-[#FF6B6B]"><AlertCircle size={20} className="fill-rose-500/10 shrink-0 stroke-[2.5]" /></span>
                                <span>Attention Required</span>
                            </h3>

                            <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm">
                                <div className="bg-[#FFF5F5] border border-[#FFE3E3] rounded-2xl p-5 flex flex-col sm:flex-row gap-5 items-start">
                                    <span className="p-3 bg-[#FFF3E6] text-[#FF8E29] border border-[#FFE3E3] rounded-2xl shrink-0 mt-1 flex items-center justify-center">
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-[#FF8E29]">
                                            <path d="M18 2v10M14 6h8M2 2v20M6 6h10" />
                                            <rect x="6" y="2" width="6" height="14" rx="2" />
                                            <path d="M9 16v6" />
                                        </svg>
                                    </span>
                                    <div className="space-y-4 flex-1">
                                        <div className="space-y-1">
                                            <h4 className="font-bold text-sm text-slate-850">Luna's FVRCP Vaccine is Overdue</h4>
                                            <p className="text-slate-500 text-xs sm:text-sm leading-relaxed font-semibold">
                                                Luna was due for her booster on May 1st. Please schedule an appointment to keep her protected.
                                            </p>
                                        </div>
                                        <button 
                                            type="button"
                                            onClick={() => setCurrentTab('book-appt')}
                                            className="px-5 py-2.5 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-[1.25rem] text-xs shadow-sm transition-all cursor-pointer border-0"
                                        >
                                            Schedule Now
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Right sidebar widget: span 4 */}
                    <div className="lg:col-span-4 space-y-6">
                        
                        {/* Upcoming Visit timeline container */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 space-y-6 shadow-sm">
                            <h3 className="text-lg font-bold font-serif text-brand-olive text-left">Upcoming Visit</h3>
                            
                            <div 
                                onClick={() => {
                                    setSelectedAppointment({
                                        id: 'appt-buddy-completed',
                                        type: 'completed',
                                        date: 'Tuesday, July 15th, 2025',
                                        time: '10:30 AM',
                                        pet: 'Buddy',
                                        doctor: 'Dr. Niluka Fernando',
                                        reason: 'General Annual Checkup'
                                    });
                                    setCurrentTab('book-appt');
                                }}
                                className="relative pl-6 border-l border-[#A7F3D0] py-1 text-left space-y-4 cursor-pointer hover:opacity-90 transition-opacity"
                            >
                                {/* Timeline Dot */}
                                <span className="absolute -left-[6px] top-[10px] w-3 h-3 rounded-full bg-[#10B981] border border-white"></span>
                                
                                <div className="space-y-1">
                                    <span className="text-[10px] font-extrabold text-[#10B981] uppercase tracking-wider block">
                                        MAY 7 &bull; 10:00 AM
                                    </span>
                                    <h4 className="font-bold font-serif text-brand-olive text-sm sm:text-base leading-snug">
                                        Annual Checkup for Buddy
                                    </h4>
                                </div>

                                {/* Doctor subcard */}
                                <div className="bg-slate-50 rounded-2xl p-3.5 flex items-center space-x-3 border border-slate-100">
                                    <img 
                                        src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150" 
                                        alt="Dr. Niluka" 
                                        className="w-10 h-10 rounded-full object-cover bg-slate-200" 
                                        onError={(e) => e.target.src = "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150"}
                                    />
                                    <div>
                                        <h5 className="text-xs font-bold text-slate-800">Dr. Niluka</h5>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Lead Veterinarian</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>

                </div>

                {/* Footer Ribbon */}
                <footer className="pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
                    <div className="flex items-center space-x-2">
                        <span className="p-1.5 bg-[#043927] text-white rounded-lg inline-block">
                            <PawPrint size={14} className="fill-current text-white" />
                        </span>
                        <span className="font-bold text-brand-olive font-serif">Pet Care Hub</span>
                        <span>&copy; 2024 Premium Pet Care Services</span>
                    </div>
                    <div className="flex space-x-4">
                        <a href="#" className="hover:text-brand-olive font-semibold transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-brand-olive font-semibold transition-colors">Terms of Service</a>
                        <a href="#" className="hover:text-brand-olive font-semibold transition-colors">Contact Support</a>
                    </div>
                </footer>

            </div>
        );
    };

    // Render New Pet Registration view
    const renderNewPetRegistration = () => {
        return (
            <div className="space-y-8 text-left font-sans bg-[#FAF8F5]">
                {/* Top Breadcrumb row */}
                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center space-x-2">
                    <button type="button" onClick={() => { setIsRegistering(false); }} className="hover:text-brand-olive cursor-pointer border-0 bg-transparent">My Pets</button>
                    <ChevronRight size={10} className="text-slate-300" />
                    <span className="text-brand-olive font-serif normal-case text-sm font-bold">New Pet Registration</span>
                </div>

                {/* Title info */}
                <div className="space-y-1">
                    <h1 className="text-3.5xl font-bold font-serif text-brand-olive tracking-tight">Register New Pet</h1>
                    <p className="text-slate-500 text-xs sm:text-sm leading-relaxed font-semibold">
                        Enter all your pet's details to create their digital medical profile.
                    </p>
                </div>

                {/* Form fields grid */}
                <form onSubmit={handlePetRegister} className="grid lg:grid-cols-12 gap-8 items-start">
                    
                    {/* Left Column: Photo picker & privacy card */}
                    <div className="lg:col-span-4 space-y-6">
                        
                        {/* Photo Box */}
                        <div className="bg-[#EAF1ED]/10 rounded-[2rem] border border-dashed border-slate-200 p-8 text-center flex flex-col items-center justify-center space-y-6">
                            <span className="w-20 h-20 bg-white rounded-full shadow-xs flex items-center justify-center text-emerald-700 relative border border-slate-100">
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-700">
                                    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                                    <circle cx="12" cy="13" r="3" />
                                    <line x1="19" y1="10" x2="19" y2="10" />
                                </svg>
                                <span className="absolute bottom-4 right-4 w-5 h-5 bg-[#E6FDF4] text-[#10B981] border border-white rounded-full flex items-center justify-center text-xs font-extrabold">+</span>
                            </span>
                            <div className="space-y-1">
                                <h4 className="font-bold text-slate-800 text-sm">Pet Photo</h4>
                            </div>
                            <input 
                                type="file" 
                                accept="image/*" 
                                id="pet-photo-upload"
                                className="hidden" 
                                onChange={(e) => {
                                    if(e.target.files && e.target.files.length > 0){
                                        setPetPhotos(e.target.files);
                                        showToast('Pet photo selected.');
                                    }
                                }}
                            />
                            <label 
                                htmlFor="pet-photo-upload"
                                className="px-6 py-2.5 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-xl text-xs shadow-sm cursor-pointer inline-block border-0"
                            >
                                Select Image
                            </label>
                        </div>

                        {/* Privacy Card */}
                        <div className="bg-slate-50 rounded-3xl border border-slate-200/50 p-6 space-y-3.5 text-left">
                            <div className="flex items-center space-x-2 text-xs font-bold text-emerald-900 uppercase tracking-wider">
                                <ShieldCheck size={16} className="text-emerald-700" />
                                <span className="font-bold">Confidential & Secure</span>
                            </div>
                            <p className="text-slate-500 text-[10px] leading-relaxed font-semibold">
                                Your pet's information is encrypted and stored securely in accordance with our strict data privacy policies. Access is limited to authorized veterinary professionals.
                            </p>
                        </div>

                    </div>

                    {/* Right Column: Text inputs cards */}
                    <div className="lg:col-span-8 space-y-6">
                        
                        {/* 1. Basic Information card */}
                        <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 space-y-6 text-left">
                            <div className="flex items-center space-x-2 border-b border-slate-50 pb-4">
                                <span className="p-1.5 bg-[#EAF1ED] text-brand-olive rounded-lg">
                                    <Info size={18} className="text-brand-olive stroke-[2.5]" />
                                </span>
                                <h3 className="font-bold text-base font-serif text-brand-olive">Basic Information</h3>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">Pet Name</label>
                                    <input 
                                        type="text" 
                                        required 
                                        placeholder="e.g. Luna"
                                        value={petForm.name} 
                                        onChange={(e) => setPetForm({ ...petForm, name: e.target.value })} 
                                        className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-705" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">Species</label>
                                    <select 
                                        required
                                        value={petForm.species} 
                                        onChange={(e) => setPetForm({ ...petForm, species: e.target.value })} 
                                        className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-705 cursor-pointer"
                                    >
                                        <option value="">Select Species</option>
                                        <option value="Dog">Dog</option>
                                        <option value="Cat">Cat</option>
                                        <option value="Rabbit">Rabbit</option>
                                        <option value="Bird">Bird</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">Breed</label>
                                    <input 
                                        type="text" 
                                        required
                                        placeholder="e.g. Golden Retriever"
                                        value={petForm.breed} 
                                        onChange={(e) => setPetForm({ ...petForm, breed: e.target.value })} 
                                        className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-705" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">Age (Years)</label>
                                    <input 
                                        type="number" 
                                        min="0"
                                        required
                                        value={petForm.age_years} 
                                        onChange={(e) => setPetForm({ ...petForm, age_years: parseInt(e.target.value) })} 
                                        className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-705" 
                                    />
                                </div>
                            </div>
                        </div>

                        {/* 2. Physical Characteristics card */}
                        <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 space-y-6 text-left">
                            <div className="flex items-center space-x-2 border-b border-slate-50 pb-4">
                                <span className="p-1.5 bg-[#EAF1ED] text-brand-olive rounded-lg">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-[#043927]">
                                        <rect x="2" y="7" width="20" height="10" rx="2" />
                                        <path d="M6 7v4M10 7v4M14 7v4M18 7v4" />
                                    </svg>
                                </span>
                                <h3 className="font-bold text-base font-serif text-brand-olive">Physical Characteristics</h3>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">Gender & Status</label>
                                    <select 
                                        required
                                        value={petForm.gender} 
                                        onChange={(e) => setPetForm({ ...petForm, gender: e.target.value })} 
                                        className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-705 cursor-pointer"
                                    >
                                        <option value="">Select Status</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Neutered Male">Neutered Male</option>
                                        <option value="Spayed Female">Spayed Female</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">Weight (kg)</label>
                                    <input 
                                        type="number" 
                                        step="0.1" 
                                        required 
                                        placeholder="0.0"
                                        value={petForm.weight} 
                                        onChange={(e) => setPetForm({ ...petForm, weight: e.target.value })} 
                                        className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-705" 
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">Microchip ID (Optional)</label>
                                    <input 
                                        type="text" 
                                        placeholder="15-digit code"
                                        className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-705" 
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">Color & Markings Description</label>
                                    <textarea 
                                        rows="3" 
                                        placeholder="Describe unique features, coat colors, or birthmarks..."
                                        value={petForm.medical_conditions} 
                                        onChange={(e) => setPetForm({ ...petForm, medical_conditions: e.target.value })} 
                                        className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-705"
                                    ></textarea>
                                </div>
                            </div>
                        </div>

                        {/* Submit bar buttons */}
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
                            <div className="flex items-center space-x-2">
                                <span className="w-5 h-5 rounded-full bg-[#E6FDF4] border border-[#A7F3D0] flex items-center justify-center text-[#10B981] font-bold text-xs shrink-0">✓</span>
                                <span className="text-[11px] text-slate-500 font-bold">All information entered is accurate</span>
                            </div>
                            <div className="flex space-x-3">
                                <button 
                                    type="button" 
                                    onClick={() => {
                                        setIsRegistering(false);
                                        setPetForm({ name: '', species: '', breed: '', age_years: 0, age_months: 0, gender: 'Male', weight: '', medical_conditions: '' });
                                    }}
                                    className="px-6 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer shadow-xs"
                                >
                                    Discard
                                </button>
                                <button 
                                    type="submit" 
                                    className="px-6 py-3.5 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer border-0 shadow-sm"
                                >
                                    Register Pet
                                </button>
                            </div>
                        </div>

                    </div>

                </form>
            </div>
        );
    };

    // Render Pets listing view (grid with bottom activities and summary)
    const renderPetsListing = () => {
        const activePets = pets.length > 0 ? pets : mockPets;

        return (
            <div className="space-y-8 text-left font-sans bg-[#FAF8F5]">
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                        <h1 className="text-3.5xl font-bold font-serif text-brand-olive tracking-tight">My Pets</h1>
                        <p className="text-slate-400 text-xs sm:text-sm font-semibold">
                            Manage health and records for your furry family. Keep track of vaccinations, appointments, and wellness charts.
                        </p>
                    </div>

                    <div className="flex items-center space-x-3">
                        <button 
                            type="button"
                            onClick={() => setCurrentTab('emergencies')}
                            className="px-6 py-3 bg-[#FF6B6B] hover:bg-[#E05A5A] text-white font-bold rounded-full text-xs shadow-md transition-all flex items-center space-x-1.5 cursor-pointer border-0"
                        >
                            <AlertTriangle size={14} className="stroke-[2.5] text-white" />
                            <span>Emergency</span>
                        </button>
                        <button type="button" className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-full text-xs shadow-sm flex items-center space-x-1.5 cursor-pointer">
                            <Sliders size={14} className="text-slate-400" />
                            <span>Filter</span>
                        </button>
                    </div>
                </div>

                {/* Pets grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {activePets.map((p) => {
                        const isVaccineDue = p.status === 'Vaccine Due' || p.status === 'Action Req.';
                        return (
                            <div key={p.id} className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6 flex flex-col justify-between space-y-6">
                                {/* Top row info */}
                                <div className="space-y-4">
                                    <div className="flex justify-between items-start">
                                        <div className="w-14 h-14 rounded-[1.25rem] overflow-hidden bg-slate-100 shrink-0 border border-slate-150">
                                            <img src={p.avatar || "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=200"} alt={p.name} className="w-full h-full object-cover" />
                                        </div>
                                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide flex items-center space-x-1 shrink-0 ${
                                            isVaccineDue
                                                ? 'bg-amber-100 text-[#D97706]'
                                                : 'bg-[#EAF1ED] text-[#059669]'
                                        }`}>
                                            {isVaccineDue ? (
                                                <span className="flex items-center space-x-1">
                                                    <AlertTriangle size={10} className="stroke-[2.5]" />
                                                    <span>Vaccine Due</span>
                                                </span>
                                            ) : (
                                                <span>• Healthy</span>
                                            )}
                                        </span>
                                    </div>

                                    <div className="space-y-1.5 text-left">
                                        <h3 className="text-xl font-bold font-serif text-brand-olive leading-tight">{p.name}</h3>
                                        <p className="text-[10px] text-slate-400 font-bold">
                                            {p.breed} &bull; {p.age_years} Year{p.age_years !== 1 ? 's' : ''} &bull; {p.gender}
                                        </p>
                                    </div>

                                    {/* Medical date info */}
                                    <div className="pt-1 text-left">
                                        {isVaccineDue ? (
                                            <div className="bg-[#FFF5F5] rounded-xl px-4 py-2.5 text-[9px] font-extrabold text-rose-500 uppercase tracking-widest flex items-center justify-between border border-[#FFE3E3]">
                                                <span>RABIES SHOT</span>
                                                <span className="font-extrabold text-rose-600">{p.rabies_status || 'Overdue 3d'}</span>
                                            </div>
                                        ) : (
                                            <div className="bg-slate-50 rounded-xl px-4 py-2.5 text-[9px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center justify-between border border-slate-100">
                                                <span>{p.next_checkup ? 'NEXT CHECKUP' : 'LAST VISIT'}</span>
                                                <span className="font-extrabold text-slate-800">{p.next_checkup || p.last_visit || 'Oct 12, 2023'}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* View Records / Book Online */}
                                <div className="grid grid-cols-2 gap-3">
                                    <button 
                                        type="button"
                                        onClick={async () => {
                                            setLoading(true);
                                            try {
                                                const res = await api.get(`/pets/${p.id}`);
                                                if (res.success) {
                                                    setSelectedPetDetail(res.pet);
                                                } else {
                                                    setSelectedPetDetail(p);
                                                }
                                            } catch(err) {
                                                setSelectedPetDetail(p);
                                            } finally {
                                                setLoading(false);
                                            }
                                        }}
                                        className="py-2.5 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer border-0 shadow-sm"
                                    >
                                        View Records
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => setCurrentTab('book-appt')}
                                        className="py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                                    >
                                        Book Now
                                    </button>
                                </div>
                            </div>
                        );
                    })}

                    {/* Register New Pet Card */}
                    <div 
                        onClick={() => {
                            setIsRegistering(true);
                        }}
                        className="bg-white hover:bg-[#EAF1ED]/10 rounded-[2rem] border-2 border-dashed border-slate-200 p-6 flex flex-col items-center justify-center space-y-4 cursor-pointer min-h-[220px] transition-colors text-center"
                    >
                        <span className="w-12 h-12 bg-slate-100 rounded-full border border-slate-200/50 flex items-center justify-center text-slate-400 text-xl font-bold shadow-xs">
                            +
                        </span>
                        <div className="space-y-1">
                            <h4 className="font-bold text-slate-800 text-sm">Add a New Pet</h4>
                            <p className="text-slate-400 text-[10px] font-semibold leading-relaxed max-w-[180px] mx-auto">
                                Register another furry friend to manage their records.
                             </p>
                        </div>
                    </div>
                </div>

                {/* Bottom Row: Activities & Family Summary */}
                <div className="grid lg:grid-cols-12 gap-8 pt-4">
                    
                    {/* Left: Upcoming Health Activities (span 8) */}
                    <div className="lg:col-span-8 space-y-4 text-left">
                        <h3 className="text-lg font-bold font-serif text-brand-olive">Upcoming Health Activities</h3>
                        
                        <div className="bg-[#022F20] text-white rounded-[2rem] p-6 space-y-4 shadow-sm">
                            {/* Activity 1 */}
                            <div className="flex items-center justify-between gap-4 py-2 first:pt-0 last:pb-0">
                                <div className="flex items-center space-x-3.5">
                                    <span className="p-2.5 bg-[#FFF3E6] text-[#FF8E29] border border-[#FFE3E3] rounded-xl shrink-0 flex items-center justify-center">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M18 2v10M14 6h8M2 2v20M6 6h10" />
                                            <rect x="6" y="2" width="6" height="14" rx="2" />
                                            <path d="M9 16v6" />
                                        </svg>
                                    </span>
                                    <div className="text-left space-y-0.5">
                                        <h4 className="font-bold text-sm text-white">Luna's Annual Rabies Vaccination</h4>
                                        <p className="text-[10px] text-emerald-100/70 font-semibold uppercase tracking-wider">Scheduled for Oct 28 at Central Vet Clinic</p>
                                    </div>
                                </div>
                                <button type="button" className="px-4 py-2 bg-white hover:bg-slate-50 border-0 text-slate-700 font-bold rounded-full text-[10px] cursor-pointer shadow-xs">
                                    Remind Me
                                </button>
                            </div>

                            {/* Divider line */}
                            <div className="border-t border-emerald-950/40"></div>

                            {/* Activity 2 */}
                            <div className="flex items-center justify-between gap-4 py-2 last:pb-0">
                                <div className="flex items-center space-x-3.5">
                                    <span className="p-2.5 bg-[#E0F2FE] text-sky-600 rounded-xl shrink-0 flex items-center justify-center">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M2 12h20M12 2v20" />
                                            <rect x="5" y="5" width="14" height="14" rx="2" />
                                        </svg>
                                    </span>
                                    <div className="text-left space-y-0.5">
                                        <h4 className="font-bold text-sm text-white">Buddy's Heartworm Pill</h4>
                                        <p className="text-[10px] text-emerald-100/70 font-semibold uppercase tracking-wider">Due in 2 days - 8:00 AM</p>
                                    </div>
                                </div>
                                <button type="button" className="px-4 py-2 bg-white hover:bg-slate-50 border-0 text-slate-700 font-bold rounded-full text-[10px] cursor-pointer shadow-xs">
                                    Done
                                </button>
                            </div>
                        </div>

                    </div>

                    {/* Right: Family Summary (span 4) */}
                    <div className="lg:col-span-4 bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm text-left space-y-5">
                        <h3 className="text-base font-bold font-serif text-brand-olive">Family Summary</h3>
                        
                        <div className="space-y-4">
                            <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                                <span className="text-xs font-semibold text-slate-400">Total Pets</span>
                                <span className="font-bold font-serif text-brand-olive text-2xl">3</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                                <span className="text-xs font-semibold text-slate-400">Records Saved</span>
                                <span className="font-bold font-serif text-brand-olive text-2xl">42</span>
                            </div>

                            <div className="space-y-2.5 pt-1">
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">
                                    RECENT ACTIVITY
                                </span>
                                <div className="space-y-2.5 text-xs font-semibold text-slate-650">
                                    <div className="flex items-center space-x-2">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
                                        <span>Buddy's weight updated to 32kg</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                                        <span>Lab report uploaded for Luna</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        );
    };

    // Render Medical History List page
    const renderMedicalHistory = () => {
        const activePet = selectedPetDetail.name === 'Buddy' || selectedPetDetail.id === 'pet-buddy' ? {
            name: 'Buddy',
            breed: 'Golden Retriever',
            age: '4 Years Old',
            weight: '32kg',
            avatar: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=200',
            history: [
                {
                    id: 'rec-1',
                    category: 'Visit Notes',
                    title: 'Annual Wellness Checkup',
                    tag: 'COMPLETED',
                    tagType: 'completed',
                    date: 'October 14, 2024',
                    vet: 'Dr. Elena Rodriguez',
                    header: 'CLINICAL NOTES',
                    desc: 'Buddy presented for his scheduled annual exam. Weight is stable at 32kg. Heart and lung sounds are clear. Coat condition is excellent. Noted a minor skin irritation on the left flank, possibly seasonal allergy. Prescribed mild topical ointment. Overall health remains excellent.',
                    files: [
                        { name: 'Wellness_Summary.pdf', size: '1.2 MB' },
                        { name: 'Blood_Work_Oct24.pdf', size: '2.4 MB' }
                    ]
                },
                {
                    id: 'rec-2',
                    category: 'Vaccines',
                    title: 'Rabies Vaccine (3 Year)',
                    tag: 'ROUTINE',
                    tagType: 'routine',
                    date: 'August 10, 2024',
                    vet: 'Dr. Michael Chen',
                    header: 'SUMMARY',
                    desc: 'Routine 3-year rabies booster administered. No adverse reactions observed during the 15-minute post-injection wait period. Owner advised to monitor for any lethargy or swelling.',
                    files: [
                        { name: 'Vaccine_Cert_Rabies.pdf', size: '450 KB' }
                    ]
                },
                {
                    id: 'rec-3',
                    category: 'Lab Reports',
                    title: 'Abdominal Ultrasound',
                    tag: 'URGENT FOLLOWUP',
                    tagType: 'urgent',
                    date: 'May 19, 2024',
                    vet: 'Dr. Elena Rodriguez',
                    header: 'IMAGING REPORT SUMMARY',
                    desc: 'Ultrasound performed due to intermittent vomiting reported by owner. All internal organs (liver, spleen, kidneys) appear normal in size and texture. No foreign objects detected in the GI tract. Diagnosis concluded as dietary indiscretion.',
                    files: [
                        { name: 'US_Scan_01.jpg', size: '4.1 MB' },
                        { name: 'US_Scan_02.jpg', size: '3.8 MB' },
                        { name: 'Radiology_Notes.pdf', size: '1.1 MB' }
                    ]
                }
            ]
        } : {
            name: selectedPetDetail.name || 'Luna',
            breed: selectedPetDetail.breed || 'Persian Cat',
            age: '2 Years Old',
            weight: `${selectedPetDetail.weight || '4.2'}kg`,
            avatar: selectedPetDetail.avatar || 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=200',
            history: [
                {
                    id: 'rec-luna-1',
                    category: 'Visit Notes',
                    title: 'Clinical Consultation',
                    tag: 'COMPLETED',
                    tagType: 'completed',
                    date: 'May 01, 2024',
                    vet: 'Dr. Elena Rodriguez',
                    header: 'CLINICAL NOTES',
                    desc: 'Routine wellness assessment. Checked ears and coat condition. Advised next booster vaccine scheduling.',
                    files: [
                        { name: 'Consultation_Notes.pdf', size: '320 KB' }
                    ]
                }
            ]
        };

        // Filter and Search logic
        const filteredHistory = activePet.history.filter(item => {
            // Pill filter
            if (historyFilter !== 'All' && item.category !== historyFilter) return false;
            
            // Search query text search
            if (historySearchQuery) {
                const query = historySearchQuery.toLowerCase();
                const matchesTitle = item.title.toLowerCase().includes(query);
                const matchesVet = item.vet.toLowerCase().includes(query);
                const matchesDesc = item.desc.toLowerCase().includes(query);
                const matchesDate = item.date.toLowerCase().includes(query);
                return matchesTitle || matchesVet || matchesDesc || matchesDate;
            }
            return true;
        });

        return (
            <div className="space-y-8 text-left font-sans bg-[#FAF8F5]">
                
                {/* Breadcrumbs */}
                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center space-x-2">
                    <button 
                        type="button" 
                        onClick={() => { setSelectedPetDetail(null); setViewingMedicalHistory(false); }} 
                        className="hover:text-brand-olive cursor-pointer border-0 bg-transparent text-slate-400 font-bold"
                    >
                        {activePet.name}
                    </button>
                    <ChevronRight size={10} className="text-slate-300" />
                    <button 
                        type="button" 
                        onClick={() => setViewingMedicalHistory(false)} 
                        className="hover:text-brand-olive cursor-pointer border-0 bg-transparent text-slate-400 font-bold"
                    >
                        Profile
                    </button>
                    <ChevronRight size={10} className="text-slate-300" />
                    <span className="text-brand-olive font-bold">Medical History</span>
                </div>

                {/* Profile Cover Header */}
                <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative overflow-hidden">
                    <div className="flex items-center space-x-5 shrink-0">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl overflow-hidden bg-slate-100 shrink-0 border-2 border-slate-50 shadow-sm">
                            <img src={activePet.avatar} alt={activePet.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="space-y-1">
                            <h2 className="text-2.5xl font-bold font-serif text-brand-olive leading-none">{activePet.name}</h2>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                {activePet.breed} &bull; {activePet.age} &bull; {activePet.weight}
                            </p>
                        </div>
                    </div>

                    <div className="w-full sm:w-auto">
                        <button 
                            type="button"
                            onClick={() => setCurrentTab('emergencies')}
                            className="w-full sm:w-auto px-5 py-2.5 bg-[#FF5A5F] hover:bg-[#e04f54] text-white font-bold rounded-full text-xs shadow-md border-0 cursor-pointer text-center"
                        >
                            <span>🚨 Emergency</span>
                        </button>
                    </div>
                </div>

                {/* Search & Filter Pills bar */}
                <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex flex-col md:flex-row md:items-center gap-4 justify-between">
                    {/* Search box */}
                    <div className="relative flex-1">
                        <span className="absolute left-3.5 top-3.5 text-slate-400">
                            <Search size={16} />
                        </span>
                        <input 
                            type="text" 
                            placeholder="Search records by date, vet, or keyword..."
                            value={historySearchQuery}
                            onChange={(e) => setHistorySearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none text-slate-700 font-semibold"
                        />
                    </div>

                    {/* Filter pills */}
                    <div className="flex flex-wrap gap-2.5">
                        {['All', 'Lab Reports', 'Vaccines', 'Visit Notes'].map(pill => {
                            const isActive = historyFilter === pill;
                            return (
                                <button
                                    key={pill}
                                    type="button"
                                    onClick={() => setHistoryFilter(pill)}
                                    className={`px-4.5 py-2.5 text-xs font-bold rounded-xl transition-all border ${
                                        isActive 
                                            ? 'bg-[#043927] border-[#043927] text-white' 
                                            : 'bg-[#FAF8F5] hover:bg-slate-50 text-slate-600 border-slate-200'
                                    }`}
                                >
                                    {pill}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Timeline node records list */}
                <div className="relative pl-6 sm:pl-8 border-l border-emerald-100 py-1 space-y-8">
                    {filteredHistory.length === 0 ? (
                        <p className="text-slate-400 text-xs py-8 text-center bg-white rounded-3xl border border-slate-100">No medical records match your criteria.</p>
                    ) : (
                        filteredHistory.map((item, index) => {
                            const isUrgent = item.tagType === 'urgent';
                            const isCompleted = item.tagType === 'completed';
                            const isRoutine = item.tagType === 'routine';
                            
                            return (
                                <div key={item.id} className="relative text-left space-y-4 bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm">
                                    {/* Vertical Timeline Dot indicator */}
                                    <span className="absolute -left-10 sm:-left-12 top-8 w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center border-2 border-white shadow-sm font-bold text-xs">
                                        ✓
                                    </span>

                                    {/* Title row */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div className="space-y-1">
                                            <h3 className="text-lg font-bold font-serif text-brand-olive leading-snug">{item.title}</h3>
                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                                                {item.date} &bull; {item.vet}
                                            </p>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-wide self-start sm:self-auto ${
                                            isUrgent 
                                                ? 'bg-rose-100 text-rose-600' 
                                                : isCompleted 
                                                ? 'bg-emerald-100 text-[#059669]' 
                                                : 'bg-[#EAF1ED] text-brand-olive'
                                        }`}>
                                            {item.tag}
                                        </span>
                                    </div>

                                    {/* Clinical Description text block */}
                                    <div className="space-y-2 pt-2 border-t border-slate-50">
                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">{item.header}</span>
                                        <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                                            {item.desc}
                                        </p>
                                    </div>

                                    {/* Document attachment files block */}
                                    {item.files && item.files.length > 0 && (
                                        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 pt-2">
                                            {item.files.map((file, fileIdx) => (
                                                <div key={fileIdx} className="p-3 border border-slate-100 bg-[#FAF8F5] rounded-2xl flex items-center justify-between gap-3">
                                                    <div className="flex items-center space-x-2.5 min-w-0">
                                                        <span className="p-2 bg-white text-slate-400 rounded-xl border border-slate-200 shrink-0">
                                                            <FileText size={16} />
                                                        </span>
                                                        <div className="min-w-0 text-left">
                                                            <h4 className="font-bold text-xs text-slate-800 truncate">{file.name}</h4>
                                                            <span className="text-[9px] text-slate-400 font-bold block">{file.size}</span>
                                                        </div>
                                                    </div>
                                                    <div className="flex space-x-1 shrink-0">
                                                        <button type="button" className="p-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 rounded-lg shadow-sm cursor-pointer">
                                                            <Eye size={12} />
                                                        </button>
                                                        <button type="button" className="p-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 rounded-lg shadow-sm cursor-pointer">
                                                            <Download size={12} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                </div>
                            );
                        })
                    )}
                </div>

            </div>
        );
    };

    // Render Pets Tab switcher
    const renderPetsTab = () => {
        if (viewingMedicalHistory && selectedPetDetail) {
            return renderMedicalHistory();
        }

        if (selectedPetDetail) {
            const activeDetail = selectedPetDetail.name === 'Buddy' || selectedPetDetail.id === 'pet-buddy' ? {
                name: 'Buddy',
                status: 'Healthy',
                breed: 'Golden Retriever',
                age: '3 yrs. old',
                gender: 'Male',
                avatar: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=200',
                weight: '28.5 kg',
                weightDiff: '+ 0.5kg',
                lastVisit: 'Jan 10',
                lastVisitReason: 'Rabies + DHPP',
                nextCheckup: 'May 07',
                nextCheckupSub: 'In 10 Days',
                activity: 'High',
                activitySub: 'Avg 65 mins/day',
                allergies: [
                    { text: 'Severe Allergy / Penicillin', badge: 'CRITICAL ALERT', type: 'critical' },
                    { text: 'Grain-Free Diet', badge: 'Dietary Requirement', type: 'dietary' },
                    { text: 'Beef Sensitivity', badge: 'Mild Sensitivity', type: 'mild' }
                ],
                timeline: [
                    { title: 'Annual Wellness Checkup', date: 'May 06, 2024 • Dr. Niluka', desc: 'Physical exam completed. Weight stable. Heart and lung sounds normal. Recommended starting daily supplements.', type: 'checkup' },
                    { title: 'Ear Infection Treatment', date: 'Feb 15, 2024 • Clinical Visit', desc: 'Otitis externa treatment. Posatex drops for 7 days. Follow-up confirmed clear.', type: 'visit' },
                    { title: 'Rabies Booster & DHPP', date: 'Jan 10, 2024 • Vaccination', desc: 'Routine immunizations administered.', type: 'vaccination' }
                ],
                reports: [
                    { name: 'Blood Test Results', date: 'May 06, 2024 • PDF', link: '#' },
                    { name: 'X-Ray Scan', date: 'Feb 14, 2024 • JPG', link: '#' }
                ],
                vaccinations: [
                    { name: 'Rabies (3-Year)', date: 'Next: Jan 2027', status: 'UP TO DATE', statusType: 'up-to-date' },
                    { name: 'DHPP', date: 'Next: Jan 2025', status: 'UP TO DATE', statusType: 'up-to-date' },
                    { name: 'Bordetella', date: 'Next: Jun 10, 2024', status: 'DUE SOON', statusType: 'due-soon' }
                ]
            } : {
                name: selectedPetDetail.name || 'Luna',
                status: selectedPetDetail.status || 'Vaccine Due',
                breed: selectedPetDetail.breed || 'Persian Cat',
                age: `${selectedPetDetail.age_years || 2} yrs. old`,
                gender: selectedPetDetail.gender || 'Female',
                avatar: selectedPetDetail.avatar || 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=200',
                weight: `${selectedPetDetail.weight || '4.2'} kg`,
                weightDiff: '- 0.1kg',
                lastVisit: 'May 01',
                lastVisitReason: 'Checkup',
                nextCheckup: 'May 12',
                nextCheckupSub: 'In 15 Days',
                activity: 'Moderate',
                activitySub: 'Avg 35 mins/day',
                allergies: [
                    { text: 'Dust Sensitivity', badge: 'Mild Sensitivity', type: 'mild' }
                ],
                timeline: [
                    { title: 'Clinical Consultation', date: 'May 01, 2024 • Dr. Niluka', desc: 'Routine evaluation. Identified overdue vaccine alert.', type: 'visit' }
                ],
                reports: [
                    { name: 'Lab Report', date: 'May 01, 2024 • PDF', link: '#' }
                ],
                vaccinations: [
                    { name: 'FVRCP', date: 'Next: May 01, 2024', status: 'OVERDUE', statusType: 'overdue' }
                ]
            };

            const filteredReports = activeDetail.reports.filter(r => 
                r.name.toLowerCase().includes(reportSearchQuery.toLowerCase())
            );

            return (
                <div className="space-y-8 text-left font-sans bg-[#FAF8F5]">
                    
                    {/* Action Bar / Back button */}
                    <div className="flex items-center justify-between">
                        <button 
                            type="button" 
                            onClick={() => setSelectedPetDetail(null)} 
                            className="text-slate-405 hover:text-slate-600 text-xs font-bold tracking-widest uppercase flex items-center space-x-2 border-0 bg-transparent cursor-pointer"
                        >
                            <span>&larr; Back to Pets</span>
                        </button>
                    </div>

                    {/* Pet Cover Card */}
                    <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative overflow-hidden">
                        <div className="flex items-center space-x-5 shrink-0">
                            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl overflow-hidden bg-slate-100 shrink-0 border-4 border-slate-50 shadow-sm">
                                <img src={activeDetail.avatar} alt={activeDetail.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="space-y-2 text-left">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide bg-[#EAF1ED] text-[#059669] flex items-center space-x-1">
                                        <span>• {activeDetail.status}</span>
                                    </span>
                                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide bg-[#E0F2FE] text-[#0284C7] flex items-center space-x-1">
                                        <CheckCircle size={10} className="fill-current text-[#0284C7]" />
                                        <span>Clinic Verified</span>
                                    </span>
                                </div>
                                <h2 className="text-3.5xl font-bold font-serif text-brand-olive leading-none">{activeDetail.name}</h2>
                                <div className="flex items-center space-x-3 text-xs font-bold text-slate-400">
                                    <span className="flex items-center space-x-1">
                                        <PawPrint size={14} /> <span>{activeDetail.breed}</span>
                                    </span>
                                    <span>&bull;</span>
                                    <span>{activeDetail.age}</span>
                                    <span>&bull;</span>
                                    <span>{activeDetail.gender}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center space-x-3.5 w-full sm:w-auto">
                            <button 
                                type="button"
                                onClick={() => setCurrentTab('emergencies')}
                                className="flex-1 sm:flex-initial px-6 py-3 bg-[#FF6B6B] hover:bg-[#E05A5A] text-white font-bold rounded-full text-xs shadow-md transition-all flex items-center space-x-1.5 cursor-pointer border-0"
                            >
                                <AlertTriangle size={14} className="stroke-[2.5] text-white" />
                                <span>Emergency</span>
                            </button>
                            <button 
                                type="button"
                                onClick={() => setCurrentTab('book-appt')}
                                className="flex-1 sm:flex-initial px-6 py-3 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-full text-xs shadow-md transition-all flex items-center justify-center space-x-1.5 cursor-pointer border-0"
                            >
                                <Calendar size={14} /> <span>Book Appointment</span>
                            </button>
                        </div>
                    </div>

                    {/* Stats grid */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-slate-700 font-semibold">
                        {/* Weight */}
                        <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex flex-col items-center justify-between text-center h-32 relative overflow-hidden">
                            <span className="p-2.5 bg-[#EAF1ED] text-brand-olive rounded-xl">
                                <Scale size={18} />
                            </span>
                            <div className="space-y-0.5">
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">WEIGHT</span>
                                <h4 className="text-xl sm:text-2xl font-bold font-serif text-brand-olive">{activeDetail.weight}</h4>
                            </div>
                            <span className="text-[10px] font-extrabold text-[#10B981]">{activeDetail.weightDiff}</span>
                        </div>

                        {/* Last Visit */}
                        <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex flex-col items-center justify-between text-center h-32 relative overflow-hidden">
                            <span className="p-2.5 bg-[#E0F2FE] text-sky-600 rounded-xl">
                                <FileText size={18} />
                            </span>
                            <div className="space-y-0.5">
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">LAST VISIT</span>
                                <h4 className="text-xl sm:text-2xl font-bold font-serif text-brand-olive">{activeDetail.lastVisit}</h4>
                            </div>
                            <span className="text-[10px] font-bold text-slate-400">{activeDetail.lastVisitReason}</span>
                        </div>

                        {/* Next Checkup */}
                        <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex flex-col items-center justify-between text-center h-32 relative overflow-hidden">
                            <span className="p-2.5 bg-[#FEF3C7] text-[#FF8E29] rounded-xl">
                                <Calendar size={18} />
                            </span>
                            <div className="space-y-0.5">
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">NEXT CHECKUP</span>
                                <h4 className="text-xl sm:text-2xl font-bold font-serif text-brand-olive">{activeDetail.nextCheckup}</h4>
                            </div>
                            <span className="text-[10px] font-extrabold text-[#FF8E29]">{activeDetail.nextCheckupSub}</span>
                        </div>

                        {/* Activity */}
                        <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex flex-col items-center justify-between text-center h-32 relative overflow-hidden">
                            <span className="p-2.5 bg-[#FEE2E2] text-rose-650 rounded-xl">
                                <Activity size={18} />
                            </span>
                            <div className="space-y-0.5">
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">ACTIVITY</span>
                                <h4 className="text-xl sm:text-2xl font-bold font-serif text-brand-olive">{activeDetail.activity}</h4>
                            </div>
                            <span className="text-[10px] font-extrabold text-[#10B981]">{activeDetail.activitySub}</span>
                        </div>
                    </div>

                    {/* Allergies & Sensitivities block */}
                    <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 space-y-6">
                        <div className="flex items-center space-x-2 border-b border-slate-50 pb-4 text-left">
                            <span className="p-1.5 bg-[#FFF5F5] text-rose-600 rounded-lg">
                                <AlertTriangle size={18} className="text-rose-500 fill-rose-500/10 shrink-0 stroke-[2.5]" />
                            </span>
                            <h3 className="font-bold text-lg font-serif text-brand-olive flex items-center space-x-1.5">
                                <span>Allergies & Sensitivities</span>
                            </h3>
                        </div>

                        <div className="space-y-4">
                            {activeDetail.allergies.map((allergy, i) => {
                                const isCritical = allergy.type === 'critical';
                                const isDietary = allergy.type === 'dietary';
                                return (
                                    <div 
                                        key={i} 
                                        className={`rounded-2xl p-4 flex items-center justify-between gap-4 border ${
                                            isCritical 
                                                ? 'bg-[#FFF5F5] border-[#FFE3E3] text-rose-905' 
                                                : isDietary 
                                                ? 'bg-slate-50 border-slate-105 text-slate-700'
                                                : 'bg-[#F0FDF4]/30 border-emerald-100 text-emerald-905'
                                        }`}
                                    >
                                        <div className="flex items-center space-x-3.5 text-left">
                                            <span className={`p-2 rounded-xl shrink-0 ${isCritical ? 'bg-rose-100 text-rose-600' : 'bg-white text-slate-500 shadow-sm border border-slate-200'}`}>
                                                {isCritical ? (
                                                    <AlertCircle size={16} className="text-rose-600" />
                                                ) : isDietary ? (
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-650">
                                                        <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5M12 18h5" />
                                                    </svg>
                                                ) : (
                                                    <AlertCircle size={16} className="text-sky-650" />
                                                )}
                                            </span>
                                            <span className="font-bold text-xs sm:text-sm">{allergy.text}</span>
                                        </div>
                                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide shrink-0 ${
                                            isCritical 
                                                ? 'bg-rose-600 text-white' 
                                                : isDietary 
                                                ? 'bg-slate-200 text-slate-600'
                                                : 'bg-sky-600 text-white'
                                        }`}>
                                            {allergy.badge}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Clinical Records timeline and reports */}
                    <div className="grid lg:grid-cols-12 gap-8 items-start">
                        {/* Left column timeline */}
                        <div className="lg:col-span-8 bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 space-y-6">
                            <div className="border-b border-slate-50 pb-4 text-left">
                                <h3 className="text-xl font-bold font-serif text-brand-olive">Clinical Records</h3>
                                <p className="text-slate-400 text-xs sm:text-sm leading-relaxed mt-1 font-semibold">
                                    Comprehensive history and diagnostic reports associated with your furry family member.
                                </p>
                            </div>
                            
                            <div className="space-y-6">
                                <h4 className="text-base font-bold font-serif text-brand-olive text-left">Medical Timeline</h4>
                                <div className="relative pl-8 border-l border-emerald-100 py-1 space-y-8">
                                    {activeDetail.timeline.map((item, index) => (
                                        <div key={index} className="relative text-left space-y-2">
                                            {/* Bullet Node */}
                                            <span className="absolute -left-11 top-1.5 w-6 h-6 rounded-full bg-[#E6FDF4] border border-[#A7F3D0] text-[#10B981] flex items-center justify-center border-2 border-white shadow-sm font-bold text-xs">
                                                ✓
                                            </span>
 
                                            <div className="space-y-1">
                                                <h4 className="font-bold text-slate-800 text-sm">{item.title}</h4>
                                                <span className="text-[10px] text-slate-400 font-bold block">{item.date}</span>
                                            </div>
 
                                            {item.desc && (
                                                <p className="bg-[#FAF8F5] rounded-2xl p-4 text-slate-550 text-xs sm:text-sm leading-relaxed border border-slate-100 font-semibold">
                                                    {item.desc}
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
 
                                <button 
                                    type="button" 
                                    onClick={() => setViewingMedicalHistory(true)}
                                    className="w-full sm:w-auto px-5 py-2.5 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-xl text-xs shadow-sm flex items-center justify-center space-x-1.5 border-0 cursor-pointer"
                                >
                                    <FileText size={14} /> <span>View Full History</span>
                                </button>
                            </div>
                        </div>
 
                        {/* Right column search and reminders */}
                        <div className="lg:col-span-4 space-y-6">
                            {/* Uploaded Reports list card */}
                            <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm space-y-5 text-left">
                                <div className="flex justify-between items-center border-b border-slate-50 pb-3">
                                    <h3 className="font-bold font-serif text-brand-olive text-sm">Uploaded Reports</h3>
                                    <button type="button" className="text-[10px] font-extrabold text-[#059669] hover:underline uppercase border-0 bg-transparent cursor-pointer">
                                        Download All
                                    </button>
                                </div>
 
                                {/* Search box */}
                                <div className="relative">
                                    <span className="absolute left-3 top-3.5 text-slate-400">
                                        <Search size={14} />
                                    </span>
                                    <input 
                                        type="text" 
                                        placeholder="Search for documents..."
                                        value={reportSearchQuery}
                                        onChange={(e) => setReportSearchQuery(e.target.value)}
                                        className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none text-slate-705 font-medium"
                                    />
                                </div>
 
                                {/* Report records listing */}
                                <div className="space-y-3">
                                    {filteredReports.map((report, i) => (
                                        <div key={i} className="p-3 border border-slate-100 bg-slate-50 rounded-2xl flex items-center justify-between gap-3">
                                            <div className="flex items-center space-x-2.5 min-w-0">
                                                <span className="p-2 bg-white text-slate-400 rounded-xl border border-slate-200 shrink-0">
                                                    <FileText size={16} />
                                                </span>
                                                <div className="text-left min-w-0">
                                                    <h4 className="font-bold text-xs text-slate-800 truncate">{report.name}</h4>
                                                    <span className="text-[9px] text-slate-400 font-bold block">{report.date}</span>
                                                </div>
                                            </div>
                                            <button type="button" className="px-3.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-lg text-[10px] cursor-pointer shadow-sm shrink-0">
                                                View
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
 
                            {/* Wellness Exam Card */}
                            <div className="bg-[#EAF1ED] rounded-3xl border border-emerald-100 p-5 flex items-center space-x-4 shadow-sm text-left">
                                <span className="p-3 bg-white text-emerald-600 rounded-2xl shadow-sm shrink-0 flex flex-col items-center justify-center font-serif border border-emerald-100 w-12 h-12">
                                    <span className="text-[8px] font-extrabold uppercase tracking-wider text-slate-400 block -mb-0.5">MAY</span>
                                    <span className="text-xl font-extrabold text-brand-olive leading-none">07</span>
                                </span>
                                <div className="space-y-0.5">
                                    <h4 className="font-bold text-xs sm:text-sm text-brand-olive">Wellness Exam</h4>
                                    <p className="text-[10px] text-[#059669] font-bold uppercase tracking-wide">10:00 AM &bull; Confirmed</p>
                                </div>
                            </div>
                        </div>
                    </div>
 
                    {/* Vaccination Status */}
                    <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 space-y-6">
                        <h3 className="text-xl font-bold font-serif text-brand-olive border-b border-slate-50 pb-4 text-left">Vaccination Status</h3>
                        
                        <div className="space-y-4">
                            {activeDetail.vaccinations.map((vac, i) => {
                                const isDueSoon = vac.statusType === 'due-soon';
                                return (
                                    <div key={i} className="p-4 border border-slate-55 bg-[#FAF8F5] rounded-2xl flex items-center justify-between gap-4">
                                        <div className="flex items-center space-x-3 text-left">
                                            <span className={`p-2 rounded-xl shrink-0 ${isDueSoon ? 'bg-[#FFF7ED] text-[#D97706]' : 'bg-emerald-50 text-[#059669]'}`}>
                                                {isDueSoon ? (
                                                    <AlertTriangle size={16} className="text-[#D97706]" />
                                                ) : (
                                                    <CheckCircle size={16} className="text-[#059669]" />
                                                )}
                                            </span>
                                            <div>
                                                <h4 className="font-bold text-xs sm:text-sm text-slate-850">{vac.name}</h4>
                                                <span className="text-[10px] text-slate-400 font-bold block">{vac.date}</span>
                                            </div>
                                        </div>
                                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide shrink-0 ${
                                            isDueSoon ? 'bg-amber-100 text-[#D97706]' : 'bg-emerald-100 text-[#059669]'
                                        }`}>
                                            {vac.status}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
 
                </div>
            );
        }

        if (isRegistering) {
            return renderNewPetRegistration();
        }

        return renderPetsListing();
    };

    // Render Appointment Details view
    const renderAppointmentDetails = () => {
        return (
            <div className="space-y-8 text-left font-sans bg-[#FAF8F5]">
                {/* Header row */}
                <div className="flex items-center justify-between">
                    <button 
                        type="button" 
                        onClick={() => setSelectedAppointment(null)} 
                        className="text-slate-400 hover:text-slate-600 text-xs font-bold tracking-widest uppercase flex items-center space-x-2 border-0 bg-transparent cursor-pointer"
                    >
                        <span>&larr; Back to Dashboard</span>
                    </button>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                        Appointment Details
                    </span>
                </div>

                {/* Main Header card with Title and Status */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200/60 pb-6">
                    <div className="space-y-1">
                        <h1 className="text-3.5xl font-bold font-serif text-brand-olive tracking-tight">
                            Completed Appointment
                        </h1>
                        <p className="text-slate-400 text-xs sm:text-sm font-semibold">
                            Tuesday, July 15th, 2025 &bull; 10:30 AM
                        </p>
                    </div>
                    <span className="px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wide bg-[#EAF1ED] text-[#059669] flex items-center space-x-1.5 shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#059669] inline-block animate-pulse"></span>
                        <span>Completed</span>
                    </span>
                </div>

                {/* Two Column Grid */}
                <div className="grid lg:grid-cols-12 gap-8 items-start">
                    
                    {/* Left Column (span 8) */}
                    <div className="lg:col-span-8 space-y-8">
                        {/* Visit Summary Card */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm space-y-6">
                            <div className="flex justify-between items-center border-b border-slate-50 pb-4">
                                <h3 className="text-xl font-bold font-serif text-brand-olive flex items-center space-x-2">
                                    <FileText size={20} className="text-brand-olive" />
                                    <span>Visit Summary</span>
                                </h3>
                                <button 
                                    type="button" 
                                    className="px-4 py-2 border border-[#043927] hover:bg-slate-50 text-[#043927] font-bold rounded-full text-xs transition-colors flex items-center space-x-1.5 cursor-pointer bg-white"
                                >
                                    <Download size={14} /> <span>Download Record</span>
                                </button>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-6">
                                <div>
                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">REASON FOR VISIT</span>
                                    <p className="text-slate-800 text-sm font-bold">General Checkup</p>
                                </div>
                                <div>
                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">LOCATION</span>
                                    <p className="text-slate-800 text-sm font-bold">PawCare Central Clinic</p>
                                </div>
                            </div>

                            <div className="space-y-3 pt-2">
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">CLINICAL NOTES</span>
                                <div className="border-l-4 border-l-[#059669] bg-[#FAF8F5] p-5 rounded-r-2xl space-y-3">
                                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                                        Buddy presented for his scheduled annual exam. Weight is stable at 32.4kg. Heart and lung sounds are clear. Coat condition is excellent. Noted a minor skin irritation on the left flank, possibly seasonal allergy. Prescribed mild topical ointment. Overall health remains excellent.
                                    </p>
                                    <p className="text-slate-800 text-xs sm:text-sm font-bold">
                                        Follow-up: Next annual checkup in July 2026.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Patient Profile Card */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm space-y-6">
                            <h3 className="text-xl font-bold font-serif text-brand-olive flex items-center space-x-2">
                                <PawPrint size={20} className="text-brand-olive" />
                                <span>Patient Profile</span>
                            </h3>

                            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pt-2">
                                <div className="w-28 h-28 rounded-3xl overflow-hidden bg-slate-100 shrink-0 border border-slate-100 shadow-sm">
                                    <img src="https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=200" alt="Buddy" className="w-full h-full object-cover" />
                                </div>

                                <div className="grid grid-cols-2 gap-x-8 gap-y-4 flex-1 w-full text-left">
                                    <div>
                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">NAME</span>
                                        <p className="text-slate-800 text-sm font-bold">Buddy</p>
                                    </div>
                                    <div>
                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">BREED</span>
                                        <p className="text-slate-800 text-sm font-bold">Golden Retriever</p>
                                    </div>
                                    <div>
                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">AGE</span>
                                        <p className="text-slate-800 text-sm font-bold">3 Years, 2 Months</p>
                                    </div>
                                    <div>
                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">WEIGHT</span>
                                        <p className="text-slate-800 text-sm font-bold">32.4 kg</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column (span 4) */}
                    <div className="lg:col-span-4 space-y-6">
                        {/* Primary Clinician Card */}
                        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-5 text-left">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">PRIMARY CLINICIAN</span>
                            
                            <div className="flex items-center space-x-3.5 pb-2">
                                <img 
                                    src="/dr_sarah_smith.png" 
                                    alt="Dr. Niluka Fernando" 
                                    className="w-12 h-12 rounded-full object-cover bg-slate-100"
                                    onError={(e) => e.target.src = "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150"}
                                />
                                <div>
                                    <h4 className="font-bold text-slate-800 text-sm sm:text-base leading-tight">Dr. Niluka Êernando</h4>
                                    <p className="text-[10px] text-emerald-600 font-extrabold uppercase tracking-wide">Senior Veterinary Surgeon</p>
                                </div>
                            </div>

                            <button 
                                type="button"
                                className="w-full py-2.5 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-full text-xs shadow-sm flex items-center justify-center space-x-1.5 border-0 cursor-pointer"
                            >
                                <span>☆ Review Doctor</span>
                            </button>
                        </div>

                        {/* Your Experience Card */}
                        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-5 text-left">
                            <h3 className="font-bold text-slate-800 text-base font-serif">Your Experience</h3>
                            <p className="text-slate-500 text-xs leading-relaxed -mt-2">
                                How was your visit with Dr. Fernando today?
                            </p>

                            {/* Stars rating */}
                            <div className="flex items-center space-x-1.5 py-1">
                                {[1, 2, 3, 4, 5].map((star) => {
                                    const isFilled = star <= reviewStars;
                                    return (
                                        <button 
                                            key={star}
                                            type="button"
                                            onClick={() => setReviewStars(star)}
                                            className="text-2xl cursor-pointer border-0 bg-transparent focus:outline-none transition-transform hover:scale-110"
                                        >
                                            <span className={isFilled ? 'text-amber-400' : 'text-slate-200'}>
                                                ★
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Textarea review */}
                            <textarea 
                                placeholder="Share your thoughts about the checkup..."
                                value={reviewNotes}
                                onChange={(e) => setReviewNotes(e.target.value)}
                                rows="3" 
                                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs focus:outline-none text-slate-700 font-medium"
                            />

                            {/* Submit Review */}
                            <button 
                                type="button"
                                onClick={() => {
                                    setMsg({ text: 'Thank you! Your experience review was submitted successfully.', type: 'success' });
                                    setReviewNotes('');
                                    setReviewStars(4);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                    setTimeout(() => setMsg({ text: '', type: '' }), 5000);
                                }}
                                className="w-full py-2.5 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-full text-xs shadow-sm border-0 cursor-pointer"
                            >
                                Submit Review
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        );
    };

    // Render Booking Form
    const renderBookAppt = () => {
        const mockPets = [
            { id: 'pet-buddy', name: 'Buddy', breed: 'Golden Retriever' },
            { id: 'pet-luna', name: 'Luna', breed: 'Bombay Cat' }
        ];

        return (
            <div className="max-w-2xl mx-auto space-y-6 text-left bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm">
                <h2 className="text-2.5xl font-bold font-serif text-brand-olive">
                    {reschedulingAppt ? 'Reschedule Appointment' : 'Book Online Consultation'}
                </h2>
                
                <form onSubmit={handleBookSubmit} className="space-y-6">
                    {!reschedulingAppt && (
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Select Pet</label>
                                <select required value={apptForm.pet_id} onChange={(e) => setApptForm({ ...apptForm, pet_id: e.target.value })} className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-700 cursor-pointer">
                                    <option value="">-- Choose Pet --</option>
                                    {(pets.length > 0 ? pets : mockPets).map(p => (
                                        <option key={p.id} value={p.id}>{p.name} ({p.breed})</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Consultation Type</label>
                                <select required value={apptForm.appointment_type} onChange={(e) => setApptForm({ ...apptForm, appointment_type: e.target.value })} className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-700 cursor-pointer">
                                    <option value="General Checkup">General Checkup</option>
                                    <option value="Vaccination">Vaccination</option>
                                    <option value="Surgery">Surgery</option>
                                    <option value="Emergency Care">Emergency Care</option>
                                    <option value="Grooming">Grooming</option>
                                    <option value="Laboratory Services">Laboratory Services</option>
                                </select>
                            </div>
                        </div>
                    )}

                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Select Doctor</label>
                            <select required disabled={!!reschedulingAppt} value={apptForm.veterinarian_id} onChange={(e) => setApptForm({ ...apptForm, veterinarian_id: e.target.value })} className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-700 disabled:opacity-50 cursor-pointer">
                                <option value="">-- Choose Veterinarian --</option>
                                {vets.length > 0 ? vets.map(v => (
                                    <option key={v.id} value={v.id}>{v.first_name} {v.last_name}</option>
                                )) : (
                                    <option value="1">Dr. Niluka Fernando</option>
                                )}
                            </select>
                        </div>
                        <div>
                            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Select Date</label>
                            <input type="date" required min={dateToday()} value={apptForm.appointment_date} onChange={(e) => setApptForm({ ...apptForm, appointment_date: e.target.value })} className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-700" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Select Available Time Slot</label>
                        <select required value={apptForm.appointment_time} onChange={(e) => setApptForm({ ...apptForm, appointment_time: e.target.value })} className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-700 cursor-pointer">
                            <option value="">-- Choose Time Slot --</option>
                            <option value="10:00:00">10:00 AM</option>
                            <option value="10:30:00">10:30 AM</option>
                            <option value="11:00:00">11:00 AM</option>
                            <option value="14:00:00">02:00 PM</option>
                            <option value="15:30:00">03:30 PM</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Observation Notes</label>
                        <textarea value={apptForm.notes} onChange={(e) => setApptForm({ ...apptForm, notes: e.target.value })} placeholder="Mention symptoms or reason for booking..." rows="3" className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-semibold text-slate-700"></textarea>
                    </div>

                    <div className="flex space-x-2">
                        <button type="submit" className="px-8 py-3 bg-[#043927] hover:bg-[#022A1D] text-white font-bold rounded-xl shadow text-sm border-0 cursor-pointer">
                            {reschedulingAppt ? 'Reschedule Now' : 'Confirm Booking'}
                        </button>
                        <button type="button" onClick={() => { setReschedulingAppt(null); setApptForm({ pet_id: '', veterinarian_id: '', appointment_date: '', appointment_time: '', appointment_type: 'General Checkup', notes: '' }); setCurrentTab('overview'); }} className="px-8 py-3 bg-slate-100 hover:bg-slate-200 font-semibold rounded-xl text-sm border-0 cursor-pointer">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        );
    };

    // Render Emergency Alert Form
    const renderEmergencies = () => {
        const mockPets = [
            { id: 'pet-buddy', name: 'Buddy', breed: 'Golden Retriever' },
            { id: 'pet-luna', name: 'Luna', breed: 'Bombay Cat' }
        ];

        return (
            <div className="grid md:grid-cols-3 gap-8 text-left font-sans bg-[#FAF8F5]">
                <div className="md:col-span-2 space-y-6">
                    <h2 className="text-2.5xl font-bold font-serif text-brand-olive">Report Emergency</h2>
                    
                    <form onSubmit={handleEmergSubmit} className="bg-white rounded-3xl border border-rose-100 p-6 sm:p-8 shadow-sm space-y-6">
                        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-700 rounded-xl flex items-start space-x-2 text-xs font-semibold">
                            <ShieldAlert className="shrink-0" size={18} />
                            <span>Warning: This logs a high-priority emergency triage ticket. Our staff receives instant email alerts and will stabilize clinical slots.</span>
                        </div>
                        
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Select Affected Pet</label>
                                <select value={emergForm.pet_id} onChange={(e) => setEmergForm({ ...emergForm, pet_id: e.target.value })} className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none font-semibold text-slate-700 cursor-pointer">
                                    <option value="">-- Unknown / Stray Pet --</option>
                                    {(pets.length > 0 ? pets : mockPets).map(p => (
                                        <option key={p.id} value={p.id}>{p.name} ({p.breed})</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Emergency Severity</label>
                                <select required value={emergForm.severity} onChange={(e) => setEmergForm({ ...emergForm, severity: e.target.value })} className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none font-bold text-rose-600 cursor-pointer">
                                    <option value="Moderate">Moderate Priority</option>
                                    <option value="High">High Priority</option>
                                    <option value="Critical">Critical Priority</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                            <div className="sm:col-span-2">
                                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Emergency Contact Phone</label>
                                <input type="tel" required value={emergForm.contact_number} onChange={(e) => setEmergForm({ ...emergForm, contact_number: e.target.value })} placeholder="Active number doctors can call back" className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none font-semibold text-slate-700" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Symptom Description / Details</label>
                            <textarea required value={emergForm.description} onChange={(e) => setEmergForm({ ...emergForm, description: e.target.value })} placeholder="Describe symptoms, visible wounds, or poisoning specifics..." rows="3" className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none font-semibold text-slate-700"></textarea>
                        </div>

                        <button type="submit" className="w-full py-3 bg-[#FF5A5F] hover:bg-red-700 text-white font-bold rounded-xl shadow-lg transition-all text-xs border-0 cursor-pointer">
                            Submit Emergency Alert Ticket
                        </button>
                    </form>
                </div>

                {/* Emergency history alerts */}
                <div className="space-y-4">
                    <h3 className="text-lg font-bold font-serif text-brand-olive">Alert Logs</h3>
                    <p className="text-slate-400 text-xs py-4 text-center bg-white rounded-2xl border border-slate-100 p-4">No reported emergency alerts logged.</p>
                </div>
            </div>
        );
    };

    const dateToday = () => {
        const today = new Date();
        const y = today.getFullYear();
        const m = String(today.getMonth() + 1).padStart(2, '0');
        const d = String(today.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    };

    // Render profile settings tab
    const renderProfileTab = () => {
        return (
            <div className="max-w-2xl text-left bg-white border border-slate-100 rounded-[2rem] p-6 sm:p-8 space-y-6 shadow-sm">
                <h1 className="text-2xl font-bold font-serif text-brand-olive">Owner Profile</h1>
                
                <div className="flex items-center space-x-4 border-b border-slate-100 pb-6">
                    <div className="w-16 h-16 rounded-full overflow-hidden bg-slate-100">
                        <img 
                            src={user?.avatar_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"} 
                            alt={user?.first_name}
                            className="w-full h-full object-cover"
                            onError={(e) => e.target.src = `https://api.dicebear.com/7.x/adventurer/svg?seed=${user?.first_name}`}
                        />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-slate-800">{user?.first_name} {user?.last_name || 'Kavinda'}</h2>
                        <span className="text-xs font-bold text-[#34A853] uppercase tracking-wider">{user?.role}</span>
                    </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-6 text-xs text-slate-600 font-semibold">
                    <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">First Name</label>
                        <input type="text" readOnly value={user?.first_name || 'Kavinda'} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none" />
                    </div>
                    <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Last Name</label>
                        <input type="text" readOnly value={user?.last_name || ''} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none" />
                    </div>
                    <div className="sm:col-span-2">
                        <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Email Address</label>
                        <input type="email" readOnly value={user?.email || 'kavinda@domain.com'} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none" />
                    </div>
                </div>
            </div>
        );
    };

    // Render notification list tab
    const renderNotificationsTab = () => {
        return (
            <div className="max-w-3xl text-left bg-white border border-slate-100 rounded-[2rem] p-6 sm:p-8 space-y-6 shadow-sm">
                <h1 className="text-2xl font-bold font-serif text-brand-olive">Notifications</h1>
                
                <div className="space-y-4">
                    <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex items-start space-x-3 text-xs font-semibold text-amber-800">
                        <span className="text-amber-500">🔔</span>
                        <div>
                            <h4 className="font-bold">Rabies vaccination overdue</h4>
                            <p className="text-slate-500 text-[10px] mt-0.5 font-normal">Luna is overdue for her vaccine by 3 days. Please schedule an appointment.</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    if (confirmedAlert) {
        return (
            <EmergencyConfirmation 
                alertId={confirmedAlert.id}
                petName={confirmedAlert.pet_name}
                petSpecies={confirmedAlert.pet_species}
                petBreed={confirmedAlert.pet_breed}
                petAge={confirmedAlert.pet_age}
                severity={confirmedAlert.severity}
                description={confirmedAlert.description}
                timeLogged={confirmedAlert.time_logged}
                assignedVet={confirmedAlert.assigned_vet}
                onClose={() => {
                    setConfirmedAlert(null);
                    setCurrentTab('emergencies');
                    setSubTab('emergencies');
                    loadDashboardData();
                }}
            />
        );
    }

    return (
        <div className="w-full text-left font-sans bg-[#FAF8F5] space-y-6">
            {/* Toast message display */}
            {msg.text && (
                <div className={`p-4 rounded-xl border flex items-center space-x-2 text-sm font-semibold shadow-md ${
                    msg.type === 'error' ? 'bg-rose-500/10 border-rose-500 text-rose-600' : 'bg-emerald-500/10 border-emerald-500 text-emerald-600'
                }`}>
                    <span>{msg.text}</span>
                </div>
            )}
            
            {(() => {
                switch (currentTab) {
                    case 'pets': return renderPetsTab();
                    case 'book-appt': return selectedAppointment ? renderAppointmentDetails() : renderBookAppt();
                    case 'emergencies': return renderEmergencies();
                    case 'profile': return renderProfileTab();
                    case 'notifications': return renderNotificationsTab();
                    default: return renderOverview();
                }
            })()}
        </div>
    );
}
