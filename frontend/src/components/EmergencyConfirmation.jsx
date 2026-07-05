import React from 'react';
import { 
    Check, 
    FileText, 
    Phone, 
    User, 
    ShieldCheck, 
    ArrowRight, 
    PawPrint 
} from 'lucide-react';

export default function EmergencyConfirmation({ 
    alertId = '992381', 
    petName = 'Luna', 
    petSpecies = 'Feline', 
    petBreed = 'Bombay Cat', 
    petAge = '4y', 
    severity = 'Critical', 
    description = 'Acute Respiratory Distress', 
    timeLogged = '14:22:05 | Oct 24, 2023',
    clinicName = 'Northside Clinic',
    clinicDistance = '4.2 miles from patient location',
    clinicPhone = '+1 (555) 092-2311',
    assignedVet = 'Dr. Sarah Jenkins',
    vetEta = '12m',
    onClose
}) {
    // Generate incident case code
    const caseId = `#PC-${alertId.toString().padStart(6, '0')}-EM`;

    // Map severity to dynamic protocols
    const getProtocols = () => {
        if (severity === 'Critical') {
            return ['Level 1 Triage', 'Vet Notification Sent', 'ER Room Prep'];
        } else if (severity === 'High') {
            return ['Level 2 Triage', 'Vet Notification Sent', 'Priority Room Prep'];
        } else {
            return ['Standard Triage', 'Staff Alerted', 'Consultation Prep'];
        }
    };

    const protocols = getProtocols();

    return (
        <div className="min-h-screen bg-[#F4F9F6] dark:bg-slate-900/60 font-sans flex flex-col justify-between p-6 md:p-12 transition-colors duration-200">
            {/* Top Empty Space / Balance for centering */}
            <div className="hidden md:block"></div>

            {/* Success Banner */}
            <div className="max-w-5xl mx-auto w-full text-center space-y-6 mt-4 mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#50E3C2] text-[#043927] shadow-lg shadow-teal-500/20 scale-100 animate-pulse duration-2000">
                    <Check size={28} className="stroke-[3.5]" />
                </div>
                
                <h1 className="text-3xl md:text-5xl font-bold font-serif text-[#043927] dark:text-teal-400 tracking-tight">
                    Emergency Alert Confirmed
                </h1>
                
                <p className="text-slate-500 dark:text-slate-400 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
                    The alert has been logged and the rapid response protocols are now active for <span className="font-bold text-[#043927] dark:text-teal-300">{petName}</span>.
                </p>
            </div>

            {/* Two-Column Cards Grid */}
            <div className="max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-8 my-4">
                
                {/* Left Card: Confirmed Incident Summary */}
                <div className="bg-white dark:bg-slate-800 rounded-3xl border border-[#E2ECE7] dark:border-slate-700/80 p-6 sm:p-8 shadow-sm flex flex-col justify-between">
                    <div className="space-y-6">
                        {/* Card Header */}
                        <div className="flex items-center space-x-2.5">
                            <FileText className="text-[#043927] dark:text-teal-400" size={20} />
                            <h2 className="text-base sm:text-lg font-bold font-serif text-[#043927] dark:text-teal-400">
                                Confirmed Incident Summary
                            </h2>
                        </div>

                        {/* Summary Details Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-4 pt-4 border-t border-slate-100 dark:border-slate-700/40">
                            <div>
                                <span className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">
                                    CASE ID
                                </span>
                                <span className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-200">
                                    {caseId}
                                </span>
                            </div>
                            
                            <div>
                                <span className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">
                                    PATIENT IDENTITY
                                </span>
                                <span className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-200">
                                    {petName} ({petSpecies}, {petAge})
                                </span>
                            </div>

                            <div>
                                <span className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">
                                    INCIDENT TYPE
                                </span>
                                <span className="flex items-center text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-200">
                                    <span className="w-2 h-2 rounded-full bg-rose-500 mr-2 shrink-0 animate-ping"></span>
                                    <span className="w-2 h-2 rounded-full bg-rose-500 mr-2 shrink-0 absolute"></span>
                                    {description}
                                </span>
                            </div>

                            <div>
                                <span className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">
                                    TIME LOGGED
                                </span>
                                <span className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-200">
                                    {timeLogged}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Active Protocols Section */}
                    <div className="pt-8 mt-6 border-t border-slate-100 dark:border-slate-700/40 font-sans">
                        <span className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">
                            ACTIVE PROTOCOLS
                        </span>
                        <div className="flex flex-wrap gap-2">
                            {protocols.map((protocol, i) => (
                                <span 
                                    key={i} 
                                    className="bg-[#E6FDF4] dark:bg-emerald-950/40 text-[#10B981] dark:text-emerald-400 border border-[#A7F3D0]/60 dark:border-emerald-800/40 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all hover:bg-[#D1FAE5]"
                                >
                                    {protocol}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Card: Facility Map Card */}
                <div className="bg-white dark:bg-slate-800 rounded-3xl border border-[#E2ECE7] dark:border-slate-700/80 overflow-hidden shadow-sm flex flex-col justify-between">
                    {/* SVG Map Section */}
                    <div className="relative h-44 bg-[#DCEEE3] dark:bg-slate-700 overflow-hidden">
                        {/* Grid Map Styling */}
                        <svg className="absolute inset-0 w-full h-full opacity-60" xmlns="http://www.w3.org/2000/svg">
                            {/* Blocks of city layout */}
                            <rect x="10" y="10" width="80" height="50" rx="4" fill="#A8D5BA" opacity="0.5" />
                            <rect x="100" y="10" width="120" height="70" rx="4" fill="#A8D5BA" opacity="0.5" />
                            <rect x="230" y="10" width="90" height="40" rx="4" fill="#A8D5BA" opacity="0.5" />
                            <rect x="330" y="15" width="140" height="80" rx="4" fill="#A8D5BA" opacity="0.5" />
                            
                            <rect x="10" y="70" width="50" height="90" rx="4" fill="#A8D5BA" opacity="0.5" />
                            <rect x="70" y="90" width="110" height="60" rx="4" fill="#A8D5BA" opacity="0.5" />
                            <rect x="190" y="90" width="130" height="60" rx="4" fill="#A8D5BA" opacity="0.5" />
                            <rect x="330" y="105" width="140" height="50" rx="4" fill="#A8D5BA" opacity="0.5" />

                            {/* Streets / Lines */}
                            <line x1="0" y1="65" x2="600" y2="65" stroke="white" strokeWidth="8" />
                            <line x1="0" y1="100" x2="600" y2="100" stroke="white" strokeWidth="12" />
                            
                            <line x1="95" y1="0" x2="95" y2="200" stroke="white" strokeWidth="10" />
                            <line x1="225" y1="0" x2="225" y2="200" stroke="white" strokeWidth="12" />
                            <line x1="325" y1="0" x2="325" y2="200" stroke="white" strokeWidth="10" />

                            {/* Street Marks */}
                            <line x1="225" y1="30" x2="225" y2="150" stroke="#FAF8F5" strokeWidth="2" strokeDasharray="5,5" />
                            <line x1="50" y1="100" x2="450" y2="100" stroke="#FAF8F5" strokeWidth="2" strokeDasharray="5,5" />
                        </svg>

                        {/* Pulsing Map Marker */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                            {/* Pulse background rings */}
                            <span className="absolute inline-flex h-12 w-12 rounded-full bg-teal-500/30 dark:bg-teal-400/40 animate-ping"></span>
                            <span className="absolute inline-flex h-8 w-8 rounded-full bg-teal-500/40 dark:bg-teal-400/50 animate-ping"></span>
                            
                            {/* Pin Icon */}
                            <div className="relative z-10 p-2.5 bg-[#043927] text-white rounded-full border-2 border-white shadow-lg flex items-center justify-center">
                                <PawPrint size={18} className="fill-current text-teal-300" />
                            </div>
                            
                            {/* Pointer triangle */}
                            <div className="w-0 h-0 border-t-8 border-t-[#043927] border-x-8 border-x-transparent -mt-1 shadow-md"></div>
                        </div>

                        {/* Assigned Facility Tag */}
                        <span className="absolute bottom-3 left-3 bg-[#043927] text-[#93F5C3] text-[9px] font-bold tracking-widest px-2.5 py-1.5 rounded-md uppercase shadow-md border border-[#022A1B]/20">
                            ASSIGNED FACILITY
                        </span>
                    </div>

                    {/* Facility Info Section */}
                    <div className="p-6 sm:p-8 space-y-5 text-left">
                        <div className="space-y-1 font-sans">
                            <h3 className="text-xl font-bold font-serif text-[#043927] dark:text-teal-400">
                                {clinicName}
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {clinicDistance}
                            </p>
                        </div>

                        <div className="space-y-3 pt-3 text-xs text-slate-700 dark:text-slate-300 font-semibold font-sans">
                            <div className="flex items-center space-x-3.5">
                                <span className="p-2 bg-slate-50 dark:bg-slate-700 rounded-lg text-[#043927] dark:text-teal-300">
                                    <Phone size={14} />
                                </span>
                                <span>{clinicPhone}</span>
                            </div>
                            <div className="flex items-center space-x-3.5">
                                <span className="p-2 bg-slate-50 dark:bg-slate-700 rounded-lg text-[#043927] dark:text-teal-300">
                                    <User size={14} />
                                </span>
                                <span>{assignedVet} (ETA {vetEta})</span>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            {/* Bottom Controls / Badge Container */}
            <div className="max-w-5xl mx-auto w-full flex flex-col sm:flex-row justify-between items-center gap-6 mt-6 pt-6 border-t border-[#E2ECE7] dark:border-slate-800">
                {/* Integrity Shield Alert */}
                <div className="bg-sky-50 dark:bg-sky-950/20 text-[#0369A1] dark:text-sky-400 px-4 py-2.5 rounded-2xl text-[11px] sm:text-xs font-bold border border-sky-100 dark:border-sky-900/40 flex items-center space-x-2.5 w-full sm:w-auto shadow-sm">
                    <ShieldCheck size={16} className="text-sky-500 shrink-0" />
                    <span>System integrity verified. Response sequence 001 established.</span>
                </div>

                {/* Continue button */}
                <button
                    onClick={onClose}
                    className="w-full sm:w-auto px-7 py-3.5 border-2 border-[#043927] dark:border-teal-500 text-[#043927] dark:text-teal-400 hover:bg-[#043927] hover:text-white dark:hover:bg-teal-500 dark:hover:text-slate-900 font-extrabold rounded-2xl text-xs transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-sm active:scale-98"
                >
                    <span>Continue to Emergency Alerts</span>
                    <ArrowRight size={14} />
                </button>
            </div>

            {/* Footer */}
            <footer className="max-w-5xl mx-auto w-full mt-16 pt-8 border-t border-[#E2ECE7] dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6 text-[11px] text-slate-400 dark:text-slate-500 font-semibold pb-4">
                {/* Logo */}
                <div className="flex items-center space-x-2 text-[#043927] dark:text-teal-400">
                    <span className="p-1 bg-[#043927] text-white rounded-lg">
                        <PawPrint size={14} className="fill-current text-teal-300" />
                    </span>
                    <span className="font-bold text-xs tracking-tight font-serif">Pet Care Hub</span>
                </div>

                {/* Copyright */}
                <div>
                    &copy; 2024 Premium Pet Care Services
                </div>

                {/* Utility Links */}
                <div className="flex space-x-4">
                    <a href="#privacy" className="hover:text-[#043927] dark:hover:text-teal-400 transition-colors">Privacy Policy</a>
                    <a href="#terms" className="hover:text-[#043927] dark:hover:text-teal-400 transition-colors">Terms of Service</a>
                    <a href="#support" className="hover:text-[#043927] dark:hover:text-teal-400 transition-colors">Contact Support</a>
                </div>
            </footer>
        </div>
    );
}
