// frontend/src/pages/SymptomChecker.jsx
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { ShieldCheck, AlertTriangle, AlertOctagon, HelpCircle, Calendar, ShieldAlert } from 'lucide-react';

const SYMPTOM_OPTIONS = [
    { id: 'Seizures', category: 'Urgent/Critical', desc: 'Convulsions, fits, uncontrollable twitching' },
    { id: 'Unconsciousness', category: 'Urgent/Critical', desc: 'Fainting, unresponsive, collapsed state' },
    { id: 'Difficulty Breathing', category: 'Urgent/Critical', desc: 'Heavy panting, gasping, open-mouth breathing in cats' },
    { id: 'Severe Bleeding', category: 'Urgent/Critical', desc: 'Pulsing or continuous heavy loss of blood' },
    { id: 'Poison Ingestion', category: 'Urgent/Critical', desc: 'Eaten chemicals, chocolate, grapes, human drugs' },
    { id: 'Bloated Stomach', category: 'Urgent/Critical', desc: 'Swollen, hard abdomen, trying to vomit with no output' },
    { id: 'Vomiting (Repeated)', category: 'Moderate', desc: 'Vomiting multiple times within a few hours' },
    { id: 'Diarrhea (Repeated)', category: 'Moderate', desc: 'Frequent liquid stool, signs of blood flecks' },
    { id: 'Limping', category: 'Moderate', desc: 'Inability to bear weight on one or more limbs' },
    { id: 'Loss of Appetite', category: 'Moderate', desc: 'Refusing all food or treats for over 24 hours' },
    { id: 'Eye Discharge', category: 'Moderate', desc: 'Redness, swelling, thick yellow/green discharge' },
    { id: 'Ear Infection', category: 'Moderate', desc: 'Frequent head shaking, scratching, discharge, odour' },
    { id: 'Mild Coughing', category: 'Mild', desc: 'Occasional hacking sound, clearing throat' },
    { id: 'Sneezing', category: 'Mild', desc: 'Occasional nose sneezing, clear nasal discharge' },
    { id: 'Scratching', category: 'Mild', desc: 'Frequent itching, scratching skin, licking paws' },
    { id: 'Mild Lethargy', category: 'Mild', desc: 'Slightly less active than usual, sleeping more' },
    { id: 'Minor Scratch/Cut', category: 'Mild', desc: 'Small skin cut or scrape with no active bleeding' },
];

export default function SymptomChecker({ setCurrentTab, setSelectedSymptomTriage }) {
    const { user } = useAuth();
    const [selectedSymptoms, setSelectedSymptoms] = useState([]);
    const [duration, setDuration] = useState(1);
    const [frequency, setFrequency] = useState('Occasional');
    const [notes, setNotes] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const toggleSymptom = (symId) => {
        if (selectedSymptoms.includes(symId)) {
            setSelectedSymptoms(selectedSymptoms.filter(id => id !== symId));
        } else {
            setSelectedSymptoms([...selectedSymptoms, symId]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (selectedSymptoms.length === 0) return;
        
        setLoading(true);
        try {
            const data = await api.post('/symptoms/check', {
                symptoms: selectedSymptoms,
                duration,
                frequency,
                notes
            });
            if (data.success) {
                setResult(data);
            }
        } catch (err) {
            // Local fallback classification logic if backend is not active
            classifyLocalFallback();
        } finally {
            setLoading(false);
        }
    };

    const classifyLocalFallback = () => {
        const highTriggers = ['Seizures', 'Unconsciousness', 'Difficulty Breathing', 'Severe Bleeding', 'Poison Ingestion', 'Extreme Lethargy', 'Bloated Stomach'];
        const mediumTriggers = ['Vomiting (Repeated)', 'Diarrhea (Repeated)', 'Limping', 'Loss of Appetite', 'Skin Rash/Sores', 'Eye Discharge', 'Ear Infection'];
        
        let severity = 'Low';
        
        // Match symptoms
        for (const sym of selectedSymptoms) {
            if (highTriggers.includes(sym)) {
                severity = 'High';
                break;
            } else if (mediumTriggers.includes(sym)) {
                severity = 'Medium';
            }
        }
        
        // Adjust for duration/frequency
        if (severity === 'Low') {
            if (duration >= 3 || frequency === 'Constant') {
                severity = 'Medium';
            }
        } else if (severity === 'Medium') {
            if (duration >= 5 || frequency === 'Constant' || frequency === 'Frequent') {
                severity = 'High';
            }
        }
        
        const recommendations = {
            Low: 'Monitor at home for 24–48 hours. Ensure pet is eating, drinking and comfortable. If symptoms persist or worsen, book a veterinary evaluation.',
            Medium: 'Book a veterinary appointment within 2–3 days. The symptoms are not immediately life-threatening, but professional evaluation is recommended to prevent progression.',
            High: 'Seek emergency care immediately! These symptoms indicate a critical condition. Please call us or bring your pet to the nearest emergency veterinary facility right away.'
        };
        
        setResult({
            success: true,
            severity,
            recommendation: recommendations[severity],
            disclaimer: 'Medical Disclaimer: This symptom checker tool is for informational purposes only. It is not a diagnostic tool and does not replace professional veterinary consultation, examination, or treatment. If your pet is in severe distress, always contact a vet immediately.'
        });
    };

    const handleBookClick = () => {
        // Save triage outcome to share with booking page
        if (setSelectedSymptomTriage) {
            setSelectedSymptomTriage({
                symptoms: selectedSymptoms,
                severity: result.severity,
                notes: notes
            });
        }
        
        if (user) {
            setCurrentTab('book-appt');
        } else {
            setCurrentTab('login');
        }
    };

    const resetChecker = () => {
        setSelectedSymptoms([]);
        setDuration(1);
        setFrequency('Occasional');
        setNotes('');
        setResult(null);
    };

    const getSeverityStyles = (sev) => {
        switch (sev) {
            case 'High':
                return {
                    bg: 'bg-rose-500/10 dark:bg-rose-950/20 border-rose-500/30',
                    text: 'text-rose-700 dark:text-rose-400',
                    badge: 'bg-rose-600 text-white',
                    icon: AlertOctagon
                };
            case 'Medium':
                return {
                    bg: 'bg-amber-500/10 dark:bg-amber-950/20 border-amber-500/30',
                    text: 'text-amber-700 dark:text-amber-400',
                    badge: 'bg-amber-500 text-slate-900',
                    icon: AlertTriangle
                };
            default:
                return {
                    bg: 'bg-emerald-500/10 dark:bg-emerald-950/20 border-emerald-500/30',
                    text: 'text-emerald-700 dark:text-emerald-400',
                    badge: 'bg-emerald-600 text-white',
                    icon: ShieldCheck
                };
        }
    };

    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            <div className="space-y-6">
                <div className="text-center space-y-2">
                    <h1 className="text-3xl font-extrabold tracking-tight">Intelligent Symptom Triage</h1>
                    <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
                        Select your pet's symptoms and answers to help our system triage severity and provide immediate recommendations.
                    </p>
                </div>

                {!result ? (
                    <form onSubmit={handleSubmit} className="glass p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-8">
                        {/* Symptoms selection */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-bold text-slate-950 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                                1. Select Symptoms (Tick all that apply)
                            </h3>
                            <div className="grid sm:grid-cols-2 gap-4">
                                {SYMPTOM_OPTIONS.map((sym) => (
                                    <label
                                        key={sym.id}
                                        className={`flex items-start space-x-3 p-3 rounded-xl border cursor-pointer transition-all ${
                                            selectedSymptoms.includes(sym.id)
                                                ? 'bg-teal-500/10 border-teal-500 text-slate-900 dark:text-white'
                                                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-teal-500/30'
                                        }`}
                                    >
                                        <input
                                            type="checkbox"
                                            className="mt-1 rounded text-teal-600 focus:ring-teal-500"
                                            checked={selectedSymptoms.includes(sym.id)}
                                            onChange={() => toggleSymptom(sym.id)}
                                        />
                                        <div>
                                            <p className="text-sm font-semibold">{sym.id}</p>
                                            <p className="text-xs text-slate-400 mt-0.5">{sym.desc}</p>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Inquire Details */}
                        <div className="grid sm:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                                    2. Symptom Duration (Days): <span className="text-teal-600 dark:text-teal-400 font-bold">{duration}</span>
                                </label>
                                <input
                                    type="range"
                                    min="1"
                                    max="14"
                                    value={duration}
                                    onChange={(e) => setDuration(parseInt(e.target.value))}
                                    className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-teal-600"
                                />
                                <div className="flex justify-between text-xs text-slate-400">
                                    <span>1 Day</span>
                                    <span>7 Days</span>
                                    <span>14 Days</span>
                                </div>
                            </div>
                            
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                                    3. Symptom Frequency
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                    {['Occasional', 'Frequent', 'Constant'].map((f) => (
                                        <button
                                            key={f}
                                            type="button"
                                            onClick={() => setFrequency(f)}
                                            className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all ${
                                                frequency === f
                                                    ? 'bg-teal-600 text-white border-teal-600'
                                                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                                            }`}
                                        >
                                            {f}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                                4. Additional Observation Notes
                            </label>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Describe changes in behavior, gum color, appetite details, or breathing habits..."
                                rows="3"
                                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
                            ></textarea>
                        </div>

                        <button
                            type="submit"
                            disabled={selectedSymptoms.length === 0 || loading}
                            className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl shadow-lg shadow-teal-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm flex items-center justify-center space-x-2"
                        >
                            {loading ? (
                                <span className="inline-block animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                            ) : (
                                <span>Check Symptoms Severity</span>
                            )}
                        </button>
                    </form>
                ) : (
                    /* Display Results */
                    <div className="space-y-6">
                        {(() => {
                            const styles = getSeverityStyles(result.severity);
                            const Icon = styles.icon;
                            return (
                                <div className={`glass p-6 sm:p-8 rounded-3xl border shadow-xl flex flex-col items-center text-center space-y-6 ${styles.bg}`}>
                                    <div className={`p-4 rounded-full ${styles.text} bg-white dark:bg-slate-800 shadow-md`}>
                                        <Icon size={48} />
                                    </div>
                                    <div className="space-y-2">
                                        <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${styles.badge}`}>
                                            {result.severity} Priority
                                        </span>
                                        <h2 className="text-2xl font-bold mt-4">Triage Assessment</h2>
                                    </div>
                                    <p className="text-slate-800 dark:text-slate-200 text-lg font-medium max-w-xl">
                                        "{result.recommendation}"
                                    </p>
                                    
                                    <div className="flex flex-col sm:flex-row gap-4 w-full justify-center pt-4">
                                        {result.severity === 'High' ? (
                                            <button
                                                type="button"
                                                onClick={() => setCurrentTab(user ? 'emergencies' : 'login')}
                                                className="px-8 py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-lg shadow-rose-600/25 flex items-center justify-center space-x-2"
                                            >
                                                <ShieldAlert size={16} /> <span>File Emergency Priority Alert</span>
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={handleBookClick}
                                                className="px-8 py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-lg shadow-teal-500/25 flex items-center justify-center space-x-2"
                                            >
                                                <Calendar size={16} /> <span>Book Veterinary Appointment</span>
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={resetChecker}
                                            className="px-8 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-xl transition-all"
                                        >
                                            Reset Checker
                                        </button>
                                    </div>
                                </div>
                            );
                        })()}

                        {/* Medical Disclaimer card */}
                        <div className="p-4 bg-slate-100 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-start space-x-3 text-xs text-slate-500 dark:text-slate-400">
                            <HelpCircle size={18} className="shrink-0 text-slate-400 mt-0.5" />
                            <p>{result.disclaimer}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
