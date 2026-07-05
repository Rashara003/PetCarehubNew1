// frontend/src/pages/Login.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { 
    Mail, 
    Phone, 
    User, 
    CheckCircle2, 
    XCircle, 
    Eye, 
    EyeOff, 
    ShieldAlert, 
    Calendar, 
    Clipboard, 
    HeartPulse, 
    Shield, 
    ArrowRight, 
    Lock, 
    Sparkles 
} from 'lucide-react';

export default function Login({ setCurrentTab }) {
    const { login, sessionTimeoutAlert, setSessionTimeoutAlert } = useAuth();
    
    // Page modes: login, register, forgot-password, reset-password
    const [mode, setMode] = useState('login'); 
    
    // Form Inputs
    const [inputs, setInputs] = useState({
        email: '',
        password: '',
        confirm_password: '',
        first_name: '',
        last_name: '',
        phone: '',
        token: ''
    });
    
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState({ text: '', type: '' });
    const [agreedToTerms, setAgreedToTerms] = useState(true);

    // Read URL params for reset password mode
    useEffect(() => {
        const queryParams = new URLSearchParams(window.location.search);
        const token = queryParams.get('token');
        const email = queryParams.get('email');
        
        if (token && email) {
            setMode('reset-password');
            setInputs(prev => ({
                ...prev,
                token: token,
                email: email
            }));
            // Clear URL params to clean address bar
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }, []);

    const showToast = (text, type = 'success') => {
        setMsg({ text, type });
        setTimeout(() => setMsg({ text: '', type: '' }), 4000);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        
        // Prevent registration if terms not accepted
        if (mode === 'register' && !agreedToTerms) {
            showToast('You must agree to the Terms of Service and Privacy Policy.', 'error');
            return;
        }

        // Prevent password reset if confirm password does not match
        if (mode === 'reset-password' && inputs.password !== inputs.confirm_password) {
            showToast('Passwords do not match.', 'error');
            return;
        }

        setLoading(true);
        setSessionTimeoutAlert(false);

        try {
            if (mode === 'login') {
                const data = await api.post('/auth/login', {
                    email: inputs.email,
                    password: inputs.password
                });
                if (data.success) {
                    login(data.token, data.user);
                    setCurrentTab('overview');
                }
            } else if (mode === 'register') {
                const data = await api.post('/auth/register', {
                    email: inputs.email,
                    password: inputs.password,
                    first_name: inputs.first_name,
                    last_name: inputs.last_name,
                    phone: inputs.phone
                });
                if (data.success) {
                    showToast('Registration successful! Please sign in.');
                    setMode('login');
                }
            } else if (mode === 'forgot-password') {
                const data = await api.post('/auth/forgot-password', { email: inputs.email });
                if (data.success) {
                    showToast(data.message);
                    setMode('login');
                }
            } else if (mode === 'reset-password') {
                const data = await api.post('/auth/reset-password', {
                    email: inputs.email,
                    token: inputs.token,
                    password: inputs.password
                });
                if (data.success) {
                    showToast('Your password has been successfully reset. Log in with your new password.');
                    setMode('login');
                }
            }
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignIn = () => {
        showToast('Google Sign-In is simulated for this demo.', 'success');
    };

    // Password strength evaluator for register/reset modes
    const evaluatePasswordStrength = (pw) => {
        if (!pw) return [];
        return [
            { label: 'Minimum 8 characters', met: pw.length >= 8 },
            { label: 'At least one number', met: /[0-9]/.test(pw) },
            { label: 'At least one symbol', met: /[^A-Za-z0-9]/.test(pw) }
        ];
    };

    const passwordChecks = evaluatePasswordStrength(inputs.password);

    // Custom inline icons for high fidelity
    const PawIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-brand-olive">
            <circle cx="8" cy="6" r="2.5" />
            <circle cx="16" cy="6" r="2.5" />
            <circle cx="4.5" cy="11.5" r="2.5" />
            <circle cx="19.5" cy="11.5" r="2.5" />
            <path d="M12 21.5c3.038 0 5.5-2.239 5.5-5 0-1.62-1.222-3-3-3a1.458 1.458 0 0 0-1 .5c-.5.5-1 1-1.5 1s-1-.5-1.5-1a1.458 1.458 0 0 0-1-.5c-1.778 0-3 1.38-3 3 0 2.761 2.462 5 5.5 5z" />
        </svg>
    );

    const AtIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4.5 h-4.5 text-slate-400">
            <circle cx="12" cy="12" r="4" />
            <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
        </svg>
    );

    const GoogleIcon = () => (
        <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
        </svg>
    );

    const BackArrowIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 mr-1.5 text-brand-olive inline-block">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
        </svg>
    );

    const BoltIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5 text-[#34A853] inline-block">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
    );

    const MedicalBriefIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4.5 h-4.5 text-brand-light-green inline-block">
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
    );

    const LockRefreshIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4.5 h-4.5 text-slate-400">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            <path d="M12 14a2 2 0 1 0 2 2" />
            <path d="M14 13v3h-3" />
        </svg>
    );

    const ShieldCheckIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 text-slate-400 inline-block mr-1">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="m9 11 2 2 4-4" />
        </svg>
    );

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FAF8F5]">
            
            {/* LEFT COLUMN: BRAND SIDEBAR (ADAPTS TO LOGIN/REGISTER/FORGOT/RESET MODE) */}
            {mode === 'login' && (
                /* 1. SIGN IN LEFT PANEL: Phone Mockup */
                <div className="lg:col-span-5 bg-brand-olive text-white p-8 sm:p-16 flex flex-col justify-between relative overflow-hidden text-left min-h-[480px] lg:min-h-screen">
                    <div className="absolute top-0 left-0 -translate-y-1/3 -translate-x-1/4 w-80 h-80 rounded-full bg-brand-light-green/10 blur-3xl"></div>
                    <div className="absolute bottom-0 right-0 translate-y-1/3 translate-x-1/4 w-96 h-96 rounded-full bg-brand-light-green/5 blur-3xl"></div>
                    
                    <div className="space-y-4 relative z-10">
                        <div className="flex items-center space-x-2.5">
                            <span className="p-2 bg-white/10 text-white rounded-xl shadow-inner">
                                <HeartPulse size={26} />
                            </span>
                            <span className="text-3xl font-bold tracking-tight font-serif text-white">
                                Pet Care Hub
                            </span>
                        </div>
                    </div>

                    <div className="relative my-8 flex flex-col items-center justify-center z-10">
                        <div className="absolute top-5 bg-[#EAF1ED]/25 backdrop-blur-md px-4.5 py-1.5 rounded-full border border-white/20 text-[10px] font-bold uppercase tracking-wider text-brand-light-green z-20">
                            Premium Clinical Care
                        </div>
                        <div className="max-w-[270px] w-full aspect-[4/5] overflow-hidden rounded-[2rem] border-4 border-white/15 shadow-2xl relative bg-slate-900/40">
                            <img 
                                src="/login_phone.png" 
                                alt="PawCare app mockup" 
                                className="w-full h-full object-cover" 
                                onError={(e) => e.target.src = "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&q=80&w=400"}
                            />
                        </div>
                    </div>

                    <div className="space-y-3 relative z-10">
                        <h2 className="text-3xl sm:text-4xl font-bold font-serif leading-tight">
                            Your Pet's Health,<br />Our Priority.
                        </h2>
                        <p className="text-brand-light-green/75 text-xs sm:text-sm leading-relaxed max-w-sm">
                            Professional medical authority meets nurturing clinical warmth for your most loyal companions.
                        </p>
                    </div>
                </div>
            )}

            {mode === 'register' && (
                /* 2. REGISTER LEFT PANEL: Checklist value propositions & vectors */
                <div className="lg:col-span-5 bg-brand-olive text-white p-8 sm:p-16 flex flex-col justify-between relative overflow-hidden text-left min-h-[480px] lg:min-h-screen">
                    <div className="absolute top-0 left-0 -translate-y-1/3 -translate-x-1/4 w-80 h-80 rounded-full bg-brand-light-green/10 blur-3xl"></div>
                    <div className="absolute bottom-0 right-0 translate-y-1/3 translate-x-1/4 w-96 h-96 rounded-full bg-brand-light-green/5 blur-3xl"></div>
                    
                    <div className="space-y-10 relative z-10">
                        <div className="flex items-center space-x-2.5">
                            <span className="p-2 bg-white/10 text-white rounded-xl shadow-inner">
                                <HeartPulse size={26} />
                            </span>
                            <span className="text-3xl font-bold tracking-tight font-serif text-white">
                                Pet Care Hub
                            </span>
                        </div>

                        <div className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-bold font-serif leading-tight max-w-sm">
                                The sanctuary for your pet's health, where clinical expertise meets the warmth of home.
                            </h2>
                        </div>

                        {/* Checklist Details */}
                        <div className="space-y-6 pt-4 max-w-md">
                            <div className="flex items-start space-x-4">
                                <div className="p-3 bg-white/10 text-[#FAFBF9] rounded-2xl shrink-0 border border-white/5">
                                    <Calendar size={18} />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-white">Manage Appointments</h4>
                                    <p className="text-brand-light-green/70 text-xs leading-relaxed">
                                        Seamlessly schedule clinical visits and wellness checkups with top-tier veterinary specialists.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start space-x-4">
                                <div className="p-3 bg-white/10 text-[#FAFBF9] rounded-2xl shrink-0 border border-white/5">
                                    <Clipboard size={18} />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-white">Digital Health Records</h4>
                                    <p className="text-brand-light-green/70 text-xs leading-relaxed">
                                        A single, secure vault for all medical history, vaccinations, and imaging results accessible anywhere.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start space-x-4">
                                <div className="p-3 bg-white/10 text-[#FAFBF9] rounded-2xl shrink-0 border border-white/5">
                                    <Sparkles size={18} />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-white">AI-Powered Triage</h4>
                                    <p className="text-brand-light-green/70 text-xs leading-relaxed">
                                        Instant symptomatic guidance powered by our proprietary clinical veterinary intelligence model.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 mt-12 space-y-6">
                        <div className="flex items-center space-x-3">
                            <div className="flex -space-x-2">
                                <img className="w-8 h-8 rounded-full border border-brand-olive object-cover" src="/hero_dog.png" alt="Happy pet 1" onError={(e) => e.target.src = "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=100"} />
                                <img className="w-8 h-8 rounded-full border border-brand-olive object-cover" src="/blog_cat.png" alt="Happy pet 2" onError={(e) => e.target.src = "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=100"} />
                                <img className="w-8 h-8 rounded-full border border-brand-olive object-cover" src="/blog_puppy.png" alt="Happy pet 3" onError={(e) => e.target.src = "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=100"} />
                            </div>
                            <p className="text-xs text-brand-light-green/80 font-medium">
                                Join <span className="text-white font-bold">12,000+</span> happy pet owners & professionals
                            </p>
                        </div>

                        {/* Wavy bottom border */}
                        <div className="absolute -bottom-16 -left-16 right-0 h-40 opacity-15 pointer-events-none">
                            <svg className="w-full h-full text-brand-light-green" viewBox="0 0 100 100" preserveAspectRatio="none" fill="currentColor">
                                <path d="M0,80 Q25,50 50,80 T100,60 L100,100 L0,100 Z" />
                                <path d="M0,90 Q30,70 60,90 T100,80 L100,100 L0,100 Z" opacity="0.5" />
                            </svg>
                        </div>
                    </div>
                </div>
            )}

            {mode === 'forgot-password' && (
                /* 3. RECOVERY LEFT PANEL: Secure Access details */
                <div className="lg:col-span-5 bg-brand-olive text-white p-8 sm:p-16 flex flex-col justify-between relative overflow-hidden text-left min-h-[480px] lg:min-h-screen">
                    <div className="absolute top-0 left-0 -translate-y-1/3 -translate-x-1/4 w-80 h-80 rounded-full bg-brand-light-green/10 blur-3xl"></div>
                    <div className="absolute bottom-0 right-0 translate-y-1/3 translate-x-1/4 w-96 h-96 rounded-full bg-brand-light-green/5 blur-3xl"></div>
                    
                    <div className="space-y-4 relative z-10">
                        <div className="flex items-center space-x-2.5">
                            <span className="p-2 bg-white/10 text-white rounded-xl shadow-inner">
                                <HeartPulse size={26} />
                            </span>
                            <span className="text-3xl font-bold tracking-tight font-serif text-white">
                                Pet Care Hub
                            </span>
                        </div>
                    </div>

                    <div className="space-y-6 relative z-10 my-auto py-12">
                        <h2 className="text-4xl sm:text-5xl font-bold font-serif leading-tight">
                            Secure Access
                        </h2>
                        <p className="text-brand-light-green/75 text-sm sm:text-base leading-relaxed max-w-md">
                            We understand that clinical data security and personal accessibility are paramount. Our account recovery process is designed to return you to your pet's health dashboard with maximum speed and verified protection.
                        </p>
                        
                        <div className="flex flex-wrap gap-3 pt-2">
                            <div className="flex items-center space-x-1.5 px-4 py-1.5 bg-white/5 border border-white/10 rounded-full text-xs font-semibold text-brand-light-green">
                                <CheckCircle2 size={13} className="text-[#34A853]" />
                                <span>Encrypted Protocol</span>
                            </div>
                            <div className="flex items-center space-x-1.5 px-4 py-1.5 bg-white/5 border border-white/10 rounded-full text-xs font-semibold text-brand-light-green">
                                <BoltIcon />
                                <span>Rapid Recovery</span>
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 flex items-center space-x-3">
                        <span className="p-2.5 bg-white/10 text-brand-light-green rounded-full shadow-inner">
                            <MedicalBriefIcon />
                        </span>
                        <span className="text-xs text-brand-light-green/80 font-medium">
                            Trusted by 5,000+ Veterinary Professionals
                        </span>
                    </div>
                </div>
            )}

            {mode === 'reset-password' && (
                /* 4. RESET PASSWORD LEFT PANEL: Update Security Layout */
                <div className="lg:col-span-5 bg-brand-olive text-white p-8 sm:p-16 flex flex-col justify-between relative overflow-hidden text-left min-h-[480px] lg:min-h-screen">
                    <div className="absolute top-0 left-0 -translate-y-1/3 -translate-x-1/4 w-80 h-80 rounded-full bg-brand-light-green/10 blur-3xl"></div>
                    <div className="absolute bottom-0 right-0 translate-y-1/3 translate-x-1/4 w-96 h-96 rounded-full bg-brand-light-green/5 blur-3xl"></div>
                    
                    <div className="space-y-4 relative z-10">
                        <div className="flex items-center space-x-2.5">
                            <span className="p-2 bg-white/10 text-white rounded-xl shadow-inner">
                                <HeartPulse size={26} />
                            </span>
                            <span className="text-3xl font-bold tracking-tight font-serif text-white">
                                Pet Care Hub
                            </span>
                        </div>
                    </div>

                    <div className="space-y-4 relative z-10 mt-6 mb-4">
                        <h2 className="text-3xl sm:text-4xl font-bold font-serif leading-tight">
                            Update Your Security
                        </h2>
                        <p className="text-brand-light-green/75 text-xs sm:text-sm leading-relaxed max-w-sm">
                            Your pet's health records are sensitive clinical data. Maintaining a strong, updated password ensures their medical history and your consultation privacy remain protected under our clinical standards.
                        </p>
                    </div>

                    {/* Integrated monitor screens image card frame */}
                    <div className="relative border border-white/10 bg-white/5 rounded-3xl p-4.5 shadow-2xl relative z-10 mb-6">
                        <div className="flex items-center space-x-2.5 mb-3.5">
                            <span className="p-1.5 bg-[#34A853]/10 text-[#34A853] rounded-lg">
                                <CheckCircle2 size={16} className="fill-current text-brand-olive" />
                            </span>
                            <div>
                                <h4 className="text-[10px] font-extrabold uppercase tracking-widest leading-none text-white">Premium Protection</h4>
                                <span className="text-[8px] font-bold text-brand-light-green/60 tracking-wider">END-TO-END ENCRYPTED</span>
                            </div>
                        </div>
                        <div className="w-full aspect-[2/1] overflow-hidden rounded-2xl bg-slate-900/40 relative">
                            <img 
                                src="/reset_clinic.png" 
                                alt="Clinic hardware mockup illustration" 
                                className="w-full h-full object-cover"
                                onError={(e) => e.target.src = "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=400"}
                            />
                        </div>
                    </div>

                    <div className="relative z-10 flex items-center space-x-2 opacity-50">
                        <span className="text-[10px] text-brand-light-green/80 font-bold uppercase tracking-widest">
                            Verified Clinical Authority
                        </span>
                    </div>
                </div>
            )}

            {/* RIGHT COLUMN: ACTION FORMS (ADAPTS TO CORRESPONDING MODE) */}
            <div className="lg:col-span-7 p-8 sm:p-16 flex flex-col justify-center text-left max-w-2xl mx-auto w-full space-y-8 min-h-screen relative overflow-hidden">
                
                {/* Header text descriptions */}
                <div className="space-y-2">
                    <h2 className="text-3xl sm:text-4xl font-bold font-serif text-brand-olive leading-tight">
                        {mode === 'login' && 'Welcome back'}
                        {mode === 'register' && 'Join Pet Care Hub'}
                        {mode === 'forgot-password' && 'Forgot Password?'}
                        {mode === 'reset-password' && 'Reset Password'}
                    </h2>
                    <p className="text-slate-500 text-sm leading-relaxed">
                        {mode === 'login' && 'Enter your credentials to access clinical records and pet wellness tracking.'}
                        {mode === 'register' && 'Start your journey toward premium pet wellness today.'}
                        {mode === 'forgot-password' && "Enter the email address associated with your account and we'll send you a link to reset your password."}
                        {mode === 'reset-password' && 'Enter your new security credentials below to regain access to your clinical dashboard.'}
                    </p>
                </div>

                {/* Session Inactivity Timeout banner */}
                {sessionTimeoutAlert && (
                    <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-600 rounded-2xl flex items-start space-x-2 text-xs font-semibold">
                        <ShieldAlert className="shrink-0 text-rose-500 mt-0.5" size={16} />
                        <span>Your session has expired due to 30 minutes of inactivity. Please sign in again.</span>
                    </div>
                )}

                {/* Toast alerts */}
                {msg.text && (
                    <div className={`p-4 rounded-2xl border flex items-center space-x-2.5 text-xs font-bold shadow-sm ${
                        msg.type === 'error' ? 'bg-rose-500/10 border-rose-500/25 text-rose-700' : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700'
                    }`}>
                        {msg.type === 'error' ? <XCircle size={16} className="text-rose-600" /> : <CheckCircle2 size={16} className="text-emerald-600" />}
                        <span>{msg.text}</span>
                    </div>
                )}

                {/* Role selector badge (Register mode only) */}
                {mode === 'register' && (
                    <div className="space-y-2.5">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">I AM A...</label>
                        <div className="w-full max-w-md bg-[#FAFBF9] border-2 border-brand-olive p-4 rounded-2xl flex items-center justify-center space-x-2.5 shadow-sm">
                            <PawIcon />
                            <span className="text-sm font-bold text-brand-olive font-serif">Pet Owner</span>
                        </div>
                    </div>
                )}

                {/* Main forms container */}
                <form onSubmit={handleFormSubmit} className="space-y-5">
                    
                    {/* First & Last Name row inputs (Register mode only) */}
                    {mode === 'register' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">First Name</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="John"
                                    value={inputs.first_name}
                                    onChange={(e) => setInputs({ ...inputs, first_name: e.target.value })}
                                    className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-olive/30 focus:border-brand-olive transition-all font-medium"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Last Name</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Doe"
                                    value={inputs.last_name}
                                    onChange={(e) => setInputs({ ...inputs, last_name: e.target.value })}
                                    className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-olive/30 focus:border-brand-olive transition-all font-medium"
                                />
                            </div>
                        </div>
                    )}

                    {/* Email address field (Only for login, register, forgot-password modes) */}
                    {mode !== 'reset-password' && (
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Email Address</label>
                            <div className="relative">
                                <input
                                    type="email"
                                    required
                                    placeholder={
                                        mode === 'login' ? 'dr.smith@pawcare.com' :
                                        mode === 'forgot-password' ? 'name@clinical.com' : 'name@example.com'
                                    }
                                    value={inputs.email}
                                    onChange={(e) => setInputs({ ...inputs, email: e.target.value })}
                                    className="w-full pl-11 pr-4 py-3.5 bg-white rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-olive/30 focus:border-brand-olive transition-all font-medium"
                                />
                                <div className="absolute left-4 top-4">
                                    {mode === 'login' ? <AtIcon /> : <Mail className="text-slate-400" size={16} />}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Phone Number inputs (Register mode only) */}
                    {mode === 'register' && (
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Phone Number</label>
                            <div className="relative">
                                <input
                                    type="tel"
                                    required
                                    placeholder="+1 (555) 000-0000"
                                    value={inputs.phone}
                                    onChange={(e) => setInputs({ ...inputs, phone: e.target.value })}
                                    className="w-full pl-11 pr-4 py-3.5 bg-white rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-olive/30 focus:border-brand-olive transition-all font-medium"
                                />
                                <Phone className="absolute left-4 top-4 text-slate-400" size={16} />
                            </div>
                        </div>
                    )}

                    {/* Password field / New Password field */}
                    {mode !== 'forgot-password' && (
                        <div>
                            <div className="flex justify-between items-center mb-1.5">
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    {mode === 'reset-password' ? 'New Password' : 'Password'}
                                </label>
                                {mode === 'login' && (
                                    <button 
                                        type="button" 
                                        onClick={() => setMode('forgot-password')} 
                                        className="text-xs text-brand-olive font-bold hover:underline cursor-pointer"
                                    >
                                        Forgot password?
                                    </button>
                                )}
                            </div>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    placeholder="••••••••"
                                    value={inputs.password}
                                    onChange={(e) => setInputs({ ...inputs, password: e.target.value })}
                                    className="w-full pl-11 pr-11 py-3.5 bg-white rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-olive/30 focus:border-brand-olive transition-all font-medium"
                                />
                                <Lock className="absolute left-4 top-4 text-slate-400" size={16} />
                                <button 
                                    type="button" 
                                    onClick={() => setShowPassword(!showPassword)} 
                                    className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 cursor-pointer"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                            
                            {mode === 'register' && (
                                <p className="text-[10px] text-slate-400 mt-1.5 font-medium">
                                    Must be at least 8 characters with a number and symbol.
                                </p>
                            )}
                        </div>
                    )}

                    {/* Confirm New Password field (Reset mode only) */}
                    {mode === 'reset-password' && (
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Confirm New Password</label>
                            <div className="relative">
                                <input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    required
                                    placeholder="••••••••"
                                    value={inputs.confirm_password}
                                    onChange={(e) => setInputs({ ...inputs, confirm_password: e.target.value })}
                                    className="w-full pl-11 pr-11 py-3.5 bg-white rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-olive/30 focus:border-brand-olive transition-all font-medium"
                                />
                                <div className="absolute left-4 top-4">
                                    <LockRefreshIcon />
                                </div>
                                <button 
                                    type="button" 
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)} 
                                    className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 cursor-pointer"
                                >
                                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Password Strength Checklist / Requirements box (Register or Reset modes) */}
                    {(mode === 'register' || mode === 'reset-password') && (
                        <div className="bg-[#FAFBF9] p-5 rounded-2xl border border-slate-100 text-left max-w-md mt-4">
                            <div className="flex items-center space-x-1.5 text-slate-700 mb-3">
                                <ShieldAlert size={14} className="text-slate-400" />
                                <span className="text-xs font-bold text-slate-900 font-serif">Password Requirements</span>
                            </div>
                            <div className="space-y-2">
                                {passwordChecks.map((chk, i) => (
                                    <div key={i} className="flex items-center space-x-2 text-xs font-medium text-slate-500">
                                        <span className={`p-0.5 rounded-full shrink-0 ${chk.met ? 'bg-emerald-500/10 text-emerald-600' : 'bg-slate-100 text-slate-300'}`}>
                                            <CheckCircle2 size={12} className="fill-current text-white" />
                                        </span>
                                        <span className={chk.met ? 'text-emerald-700' : 'text-slate-400'}>{chk.label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Terms Agreement Checkbox (Register mode only) */}
                    {mode === 'register' && (
                        <div className="flex items-start space-x-2.5 pt-2">
                            <input
                                type="checkbox"
                                id="terms"
                                required
                                checked={agreedToTerms}
                                onChange={(e) => setAgreedToTerms(e.target.checked)}
                                className="w-4.5 h-4.5 rounded border-slate-300 text-brand-olive focus:ring-brand-olive mt-0.5 cursor-pointer accent-brand-olive"
                            />
                            <label htmlFor="terms" className="text-xs text-slate-500 font-medium leading-relaxed">
                                I agree to the{' '}
                                <button type="button" className="text-brand-olive font-bold hover:underline">Terms of Service</button>{' '}
                                and{' '}
                                <button type="button" className="text-brand-olive font-bold hover:underline">Privacy Policy</button>.
                            </label>
                        </div>
                    )}

                    {/* Submit action button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-brand-olive hover:bg-brand-olive-hover text-white font-bold rounded-full shadow-lg shadow-brand-olive/10 transition-all text-sm flex items-center justify-center space-x-1.5 cursor-pointer"
                    >
                        {loading ? (
                            <span className="inline-block animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                        ) : (
                            <>
                                <span>
                                    {mode === 'login' && 'Sign In'}
                                    {mode === 'register' && 'Create Account'}
                                    {mode === 'forgot-password' && 'Send Reset Link'}
                                    {mode === 'reset-password' && 'Reset Password'}
                                </span>
                                <ArrowRight size={15} />
                            </>
                        )}
                    </button>
                </form>

                {/* Divider continuation line */}
                {mode !== 'forgot-password' && mode !== 'reset-password' && (
                    <div className="relative flex py-2 items-center">
                        <div className="flex-grow border-t border-slate-200"></div>
                        <span className="flex-shrink mx-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            {mode === 'login' ? 'OR CONTINUE WITH' : 'OR'}
                        </span>
                        <div className="flex-grow border-t border-slate-200"></div>
                    </div>
                )}

                {/* Third party auth integrations (Login only) */}
                {mode === 'login' ? (
                    <button 
                        onClick={handleGoogleSignIn}
                        className="w-full py-3.5 bg-white hover:bg-slate-50 text-slate-600 font-semibold rounded-full border border-slate-200 text-sm flex items-center justify-center shadow-sm cursor-pointer transition-all"
                    >
                        <GoogleIcon />
                        <span>Sign in with Google</span>
                    </button>
                ) : null}

                {/* Recovery / Reset Mode navigation link toggles */}
                {mode === 'forgot-password' && (
                    <>
                        <div className="border-t border-slate-100 pt-4"></div>
                        <div className="text-center pt-2">
                            <button 
                                onClick={() => setMode('login')} 
                                className="text-brand-olive hover:text-brand-olive-hover font-bold text-sm cursor-pointer inline-flex items-center"
                            >
                                <BackArrowIcon />
                                <span>Back to Sign In</span>
                            </button>
                        </div>
                    </>
                )}

                {mode === 'reset-password' && (
                    <div className="text-center pt-4">
                        <button 
                            onClick={() => setMode('login')} 
                            className="text-[#264D3B] hover:text-brand-olive-hover font-bold text-sm cursor-pointer"
                        >
                            Back to login
                        </button>
                    </div>
                )}

                {/* Page mode redirects */}
                <div className="text-center text-sm font-medium">
                    {mode === 'login' && (
                        <p className="text-slate-500">
                            Don't have an account?{' '}
                            <button 
                                onClick={() => setMode('register')} 
                                className="text-brand-olive font-bold hover:underline cursor-pointer"
                            >
                                Register your pet
                            </button>
                        </p>
                    )}
                    {mode === 'register' && (
                        <p className="text-slate-500">
                            Already have an account?{' '}
                            <button 
                                onClick={() => setMode('login')} 
                                className="text-brand-olive font-bold hover:underline cursor-pointer"
                            >
                                Sign in
                            </button>
                        </p>
                    )}
                </div>

                {/* Footer certifications / disclaimers */}
                {mode === 'login' ? (
                    <div className="pt-8 text-[10px] text-slate-400 leading-relaxed text-center max-w-sm mx-auto">
                        © {new Date().getFullYear()} Pet Care Hub Clinical Services. All data is encrypted and handled according to pet health privacy standards.
                    </div>
                ) : mode === 'forgot-password' ? (
                    <div className="pt-8 text-[11px] text-slate-400 flex items-center justify-center space-x-6">
                        <button type="button" className="hover:text-brand-olive hover:underline">Privacy Policy</button>
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                        <button type="button" className="hover:text-brand-olive hover:underline">Contact Support</button>
                    </div>
                ) : mode === 'reset-password' ? (
                    <div className="pt-8 text-[10px] text-slate-400 font-bold flex items-center justify-center space-x-1.5">
                        <ShieldCheckIcon />
                        <span>Secure Health Data Gateway • Clinical Grade Security</span>
                    </div>
                ) : (
                    <div className="pt-8 border-t border-slate-100 flex items-center justify-center space-x-8 text-[10px] font-bold text-slate-400 tracking-wider">
                        <div className="flex items-center space-x-1.5">
                            <Shield size={12} className="text-slate-400 fill-current opacity-60" />
                            <span>HIPAA COMPLIANT</span>
                        </div>
                        <div className="h-3 w-px bg-slate-200"></div>
                        <div className="flex items-center space-x-1.5">
                            <Shield size={12} className="text-slate-400 fill-current opacity-60" />
                            <span>SSL SECURE</span>
                        </div>
                    </div>
                )}

                {/* Overlapping Cert overlay badge (login mode only) */}
                {mode === 'login' && (
                    <div className="absolute -bottom-6 -right-6 z-15 bg-white p-3.5 rounded-2xl shadow-xl border border-slate-100 flex items-center space-x-3 max-w-[230px] pointer-events-none transition-all hidden sm:flex">
                        <span className="p-2 bg-emerald-500/10 text-emerald-600 rounded-full shrink-0">
                            <CheckCircle2 size={18} className="fill-current text-white" />
                        </span>
                        <div>
                            <p className="text-[11px] font-extrabold text-brand-olive leading-tight">Encrypted Access</p>
                            <p className="text-[9px] text-slate-400 font-bold leading-tight">HIPAA-ready clinical storage</p>
                        </div>
                    </div>
                )}

                {/* Decorative bottom-right vector curves */}
                {mode === 'forgot-password' && (
                    <div className="absolute bottom-0 right-0 w-36 h-18 bg-[#EAF1ED]/40 rounded-tl-full pointer-events-none"></div>
                )}

            </div>
        </div>
    );
}
