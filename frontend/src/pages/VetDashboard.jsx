// frontend/src/pages/VetDashboard.jsx
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Clipboard, Calendar, ShieldAlert, Clock, Search, Plus, Trash2, Edit, Save, PlusCircle, CheckCircle, FileText } from 'lucide-react';

export default function VetDashboard() {
    const [subTab, setSubTab] = useState('overview'); // overview, appointments, patients, emergencies, my-schedule
    
    // States for data
    const [todayAppts, setTodayAppts] = useState([]);
    const [assignedEmergencies, setAssignedEmergencies] = useState([]);
    const [pendingRecordsCount, setPendingRecordsCount] = useState(0);
    const [allAppts, setAllAppts] = useState([]);
    const [patients, setPatients] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState({ text: '', type: '' });

    // Forms states
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [activeRecord, setActiveRecord] = useState(null); // For editing or updating existing records
    
    const [recordForm, setRecordForm] = useState({
        appointment_id: '',
        examination_findings: '',
        diagnosis: '',
        treatment_plan: '',
        notes: '',
        prescriptions: []
    });
    
    const [newPrescription, setNewPrescription] = useState({ medication_name: '', dosage: '', frequency: '', duration: '', instructions: '' });

    const [vaccineForm, setVaccineForm] = useState({
        vaccine_name: '',
        manufacturer: '',
        batch_number: '',
        administered_date: '',
        next_due_date: '',
        injection_site: ''
    });

    const [blockForm, setBlockForm] = useState({ blocked_date: '', reason: '' });
    const [mySchedules, setMySchedules] = useState([]);

    const showToast = (text, type = 'success') => {
        setMsg({ text, type });
        setTimeout(() => setMsg({ text: '', type: '' }), 4000);
    };

    // Load initial data
    const loadVetData = async () => {
        setLoading(true);
        try {
            // Load dashboard counters
            const dashRes = await api.get('/dashboards/veterinarian');
            if (dashRes.success) {
                setTodayAppts(dashRes.today_appointments || []);
                setAssignedEmergencies(dashRes.assigned_emergencies || []);
                setPendingRecordsCount(dashRes.pending_records_count || 0);
            }

            // Load All Appointments
            const apptRes = await api.get('/appointments');
            if (apptRes.success) setAllAppts(apptRes.appointments);

            // Load Pets (Patients Directory)
            const petRes = await api.get('/pets');
            if (petRes.success) setPatients(petRes.pets);

            // Load personal schedule templates
            const schRes = await api.get('/schedules');
            if (schRes.success) setMySchedules(schRes.schedules || []);

        } catch (err) {
            console.error('Error loading Vet dashboard:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadVetData();
    }, [subTab]);

    const dateToday = () => {
        const today = new Date();
        const y = today.getFullYear();
        const m = String(today.getMonth() + 1).padStart(2, '0');
        const d = String(today.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    };

    // Add Prescription item to the record list
    const addPrescriptionItem = () => {
        if (!newPrescription.medication_name) return;
        setRecordForm(prev => ({
            ...prev,
            prescriptions: [...prev.prescriptions, newPrescription]
        }));
        setNewPrescription({ medication_name: '', dosage: '', frequency: '', duration: '', instructions: '' });
    };

    const removePrescriptionItem = (index) => {
        setRecordForm(prev => ({
            ...prev,
            prescriptions: prev.prescriptions.filter((_, i) => i !== index)
        }));
    };

    // Submit Medical Record
    const handleRecordSubmit = async (e) => {
        e.preventDefault();
        try {
            if (activeRecord) {
                // Update (create new version)
                const res = await api.put(`/records/${activeRecord.id}`, recordForm);
                if (res.success) {
                    showToast('Medical record updated (new version logged)');
                    setActiveRecord(null);
                    setSelectedPatient(null);
                    setSubTab('patients');
                }
            } else {
                // Create new
                const res = await api.post('/records', {
                    pet_id: selectedPatient.id,
                    ...recordForm
                });
                if (res.success) {
                    showToast('Medical record created successfully!');
                    setSelectedPatient(null);
                    setSubTab('patients');
                }
            }
            // Clear form
            setRecordForm({ appointment_id: '', examination_findings: '', diagnosis: '', treatment_plan: '', notes: '', prescriptions: [] });
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // Submit Vaccine Record
    const handleVaccineSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/vaccinations', {
                pet_id: selectedPatient.id,
                ...vaccineForm
            });
            if (res.success) {
                showToast(res.message);
                setVaccineForm({ vaccine_name: '', manufacturer: '', batch_number: '', administered_date: '', next_due_date: '', injection_site: '' });
                setSelectedPatient(null);
                setSubTab('patients');
            }
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // Update Emergency Case Status
    const handleUpdateEmergStatus = async (alertId, newStatus) => {
        try {
            const res = await api.put(`/emergencies/${alertId}`, { status: newStatus });
            if (res.success) {
                showToast(`Emergency alert status set to '${newStatus}'`);
                loadVetData();
            }
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // Block Date
    const handleBlockSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/schedules/block', blockForm);
            if (res.success) {
                showToast(res.message);
                setBlockForm({ blocked_date: '', reason: '' });
                loadVetData();
            }
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleSelectPatientForRecord = async (patient) => {
        setLoading(true);
        try {
            // Load patient complete records history
            const res = await api.get(`/records?pet_id=${patient.id}`);
            if (res.success) {
                patient.medical_records = res.records;
            }
            
            // Load vaccinations
            const vacRes = await api.get(`/vaccinations?pet_id=${patient.id}`);
            if (vacRes.success) {
                patient.vaccinations = vacRes.vaccinations;
            }
            
            setSelectedPatient(patient);
            setActiveRecord(null);
            setRecordForm({ appointment_id: '', examination_findings: '', diagnosis: '', treatment_plan: '', notes: '', prescriptions: [] });
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleSelectRecordForUpdate = (rec) => {
        setActiveRecord(rec);
        setRecordForm({
            appointment_id: rec.appointment_id || '',
            examination_findings: rec.examination_findings,
            diagnosis: rec.diagnosis,
            treatment_plan: rec.treatment_plan,
            notes: rec.notes || '',
            prescriptions: rec.prescriptions || []
        });
    };

    const renderOverview = () => {
        return (
            <div className="space-y-8">
                {/* Dashboard stats panels */}
                <div className="grid sm:grid-cols-3 gap-6">
                    <div className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center space-x-4">
                        <span className="p-3 bg-teal-500/10 text-teal-600 dark:text-teal-400 rounded-xl"><Calendar size={24} /></span>
                        <div>
                            <h4 className="text-sm font-semibold text-slate-400">Today's Appointments</h4>
                            <p className="text-2xl font-extrabold">{todayAppts.length}</p>
                        </div>
                    </div>
                    <div className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center space-x-4">
                        <span className="p-3 bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-xl"><ShieldAlert size={24} /></span>
                        <div>
                            <h4 className="text-sm font-semibold text-slate-400">Active Emergencies</h4>
                            <p className="text-2xl font-extrabold text-rose-500">{assignedEmergencies.length}</p>
                        </div>
                    </div>
                    <div className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center space-x-4">
                        <span className="p-3 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl"><Clipboard size={24} /></span>
                        <div>
                            <h4 className="text-sm font-semibold text-slate-400">Pending Medical Files</h4>
                            <p className="text-2xl font-extrabold">{pendingRecordsCount}</p>
                        </div>
                    </div>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {/* Today's appointments schedule list */}
                    <div className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800 md:col-span-2 space-y-4">
                        <h3 className="text-lg font-bold">Today's Appointment Log</h3>
                        {todayAppts.length === 0 ? (
                            <p className="text-slate-400 text-sm py-4 text-center">No scheduled outpatients booked for today.</p>
                        ) : (
                            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                {todayAppts.map(appt => (
                                    <div key={appt.id} className="py-3.5 flex items-center justify-between">
                                        <div className="space-y-1">
                                            <h4 className="font-bold">{appt.pet_name} <span className="text-xs text-slate-400 font-normal">({appt.species} &bull; {appt.breed})</span></h4>
                                            <p className="text-xs text-slate-400">Owner: {appt.owner_first_name} {appt.owner_last_name} &bull; Phone: {appt.owner_phone}</p>
                                            <p className="text-xs text-slate-500">Appt: {appt.appointment_number} &bull; {appt.appointment_type}</p>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <span className="text-xs text-slate-400 flex items-center space-x-1"><Clock size={12} /> <span>{appt.appointment_time}</span></span>
                                            <button onClick={() => {
                                                const matchedPatient = patients.find(p => p.id === appt.pet_id);
                                                if (matchedPatient) {
                                                    handleSelectPatientForRecord(matchedPatient);
                                                    setRecordForm(prev => ({ ...prev, appointment_id: appt.id }));
                                                    setSubTab('patients');
                                                }
                                            }} className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold shadow">
                                                Add Diagnosis
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Assigned Emergencies wing panel */}
                    <div className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                        <h3 className="text-lg font-bold text-rose-500">Emergency Desk</h3>
                        {assignedEmergencies.length === 0 ? (
                            <p className="text-slate-400 text-xs py-4 text-center">No active emergency ticket assignments.</p>
                        ) : (
                            <div className="space-y-4">
                                {assignedEmergencies.map(e => (
                                    <div key={e.id} className="p-4 border border-rose-500/20 bg-rose-500/[0.02] rounded-xl space-y-3 text-xs">
                                        <div className="flex justify-between items-center">
                                            <span className={`px-2 py-0.5 rounded font-bold text-[9px] ${
                                                e.severity === 'Critical' ? 'bg-rose-600 text-white' : 'bg-amber-500 text-slate-900'
                                            }`}>{e.severity}</span>
                                            <span className="text-slate-400">#EM-{e.id}</span>
                                        </div>
                                        <p className="font-semibold">{e.pet_name || 'Stray/Unknown'}</p>
                                        <p className="text-slate-500 leading-normal">{e.description}</p>
                                        
                                        {/* Status updates buttons */}
                                        <div className="border-t border-slate-200/40 pt-2 flex flex-wrap gap-1.5">
                                            {['Acknowledged', 'In Progress', 'Resolved'].map(st => (
                                                <button
                                                    key={st}
                                                    type="button"
                                                    disabled={e.status === st}
                                                    onClick={() => handleUpdateEmergStatus(e.id, st)}
                                                    className={`px-2 py-1 rounded text-[9px] font-bold ${
                                                        e.status === st
                                                            ? 'bg-indigo-600 text-white'
                                                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                                    }`}
                                                >
                                                    {st}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    // Render Patients Directory
    const renderPatients = () => {
        const filtered = patients.filter(p => 
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.species.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.breed.toLowerCase().includes(searchQuery.toLowerCase())
        );

        if (selectedPatient) {
            return (
                <div className="space-y-6">
                    <button onClick={() => setSelectedPatient(null)} className="text-slate-500 hover:text-slate-700 text-sm font-semibold">&larr; Back to Directory</button>
                    
                    <div className="grid md:grid-cols-3 gap-8">
                        {/* Patient metadata sidebar */}
                        <div className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6 self-start">
                            <div>
                                <h3 className="text-2xl font-bold">{selectedPatient.name}</h3>
                                <p className="text-xs text-slate-400">{selectedPatient.id}</p>
                            </div>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/50 pb-2"><strong>Species:</strong> <span>{selectedPatient.species}</span></div>
                                <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/50 pb-2"><strong>Breed:</strong> <span>{selectedPatient.breed}</span></div>
                                <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/50 pb-2"><strong>Gender:</strong> <span>{selectedPatient.gender}</span></div>
                                <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/50 pb-2"><strong>Weight:</strong> <span>{selectedPatient.weight} kg</span></div>
                            </div>
                        </div>

                        {/* Interactive panel: add medical record or vaccinations */}
                        <div className="md:col-span-2 space-y-8">
                            {/* Create/Update Medical Record */}
                            <div className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6">
                                <h3 className="text-lg font-bold">{activeRecord ? `Edit Record MR-${activeRecord.id} (Creates New Version)` : 'Log Diagnostic Record'}</h3>
                                <form onSubmit={handleRecordSubmit} className="space-y-4">
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Link Appointment ID (Optional)</label>
                                            <input type="number" value={recordForm.appointment_id} onChange={(e) => setRecordForm({ ...recordForm, appointment_id: e.target.value })} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Diagnosis Title</label>
                                            <input type="text" required value={recordForm.diagnosis} onChange={(e) => setRecordForm({ ...recordForm, diagnosis: e.target.value })} placeholder="e.g. Canine Parvovirus Infection" className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none" />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Clinical Findings</label>
                                        <textarea required value={recordForm.examination_findings} onChange={(e) => setRecordForm({ ...recordForm, examination_findings: e.target.value })} placeholder="Write observations, temperature, respiration, cardiovascular checks..." rows="3" className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none"></textarea>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Treatment Plan</label>
                                        <textarea required value={recordForm.treatment_plan} onChange={(e) => setRecordForm({ ...recordForm, treatment_plan: e.target.value })} placeholder="Describe fluids administered, surgeries, care steps..." rows="2" className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none"></textarea>
                                    </div>

                                    {/* Prescriptions checklist builder */}
                                    <div className="space-y-3 bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200/50 dark:border-slate-800">
                                        <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Prescriptions Items</h4>
                                        
                                        {/* List currently added items */}
                                        <div className="space-y-2">
                                            {recordForm.prescriptions.map((pres, idx) => (
                                                <div key={idx} className="flex justify-between items-center text-xs bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200/50">
                                                    <span><strong>{pres.medication_name}</strong> - {pres.dosage} &bull; {pres.frequency} &bull; {pres.duration}</span>
                                                    <button type="button" onClick={() => removePrescriptionItem(idx)} className="text-red-500 font-semibold hover:underline">Remove</button>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Input fields for new prescription */}
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                                            <input type="text" placeholder="Drug Name" value={newPrescription.medication_name} onChange={(e) => setNewPrescription({ ...newPrescription, medication_name: e.target.value })} className="px-3 py-1.5 bg-white dark:bg-slate-850 rounded border text-xs focus:outline-none" />
                                            <input type="text" placeholder="Dosage" value={newPrescription.dosage} onChange={(e) => setNewPrescription({ ...newPrescription, dosage: e.target.value })} className="px-3 py-1.5 bg-white dark:bg-slate-850 rounded border text-xs focus:outline-none" />
                                            <input type="text" placeholder="Frequency" value={newPrescription.frequency} onChange={(e) => setNewPrescription({ ...newPrescription, frequency: e.target.value })} className="px-3 py-1.5 bg-white dark:bg-slate-850 rounded border text-xs focus:outline-none" />
                                            <input type="text" placeholder="Duration" value={newPrescription.duration} onChange={(e) => setNewPrescription({ ...newPrescription, duration: e.target.value })} className="px-3 py-1.5 bg-white dark:bg-slate-850 rounded border text-xs focus:outline-none" />
                                        </div>
                                        <button type="button" onClick={addPrescriptionItem} className="text-xs font-bold text-teal-600 flex items-center space-x-1 hover:underline pt-1">
                                            <PlusCircle size={14} /> <span>Add Drug Item</span>
                                        </button>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Additional Notes</label>
                                        <textarea value={recordForm.notes} onChange={(e) => setRecordForm({ ...recordForm, notes: e.target.value })} placeholder="Follow-up warnings, diet controls..." rows="2" className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none"></textarea>
                                    </div>

                                    <div className="flex space-x-2">
                                        <button type="submit" className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs flex items-center space-x-1 shadow">
                                            <Save size={14} /> <span>{activeRecord ? 'Update Record' : 'Save Diagnostic Entry'}</span>
                                        </button>
                                        {activeRecord && (
                                            <button type="button" onClick={() => { setActiveRecord(null); setRecordForm({ appointment_id: '', examination_findings: '', diagnosis: '', treatment_plan: '', notes: '', prescriptions: [] }); }} className="px-6 py-2.5 bg-slate-100 hover:bg-slate-250 text-slate-700 dark:bg-slate-800 dark:text-slate-300 font-bold rounded-xl text-xs">
                                                Cancel Edit
                                            </button>
                                        )}
                                    </div>
                                </form>
                            </div>

                            {/* Record History Version List */}
                            <div className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                                <h3 className="text-lg font-bold">Medical History Archives</h3>
                                {!selectedPatient.medical_records || selectedPatient.medical_records.length === 0 ? (
                                    <p className="text-slate-400 text-xs py-2">No historical diagnostic statements logged.</p>
                                ) : (
                                    <div className="space-y-4">
                                        {selectedPatient.medical_records.map(rec => (
                                            <div key={rec.id} className="p-4 border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl space-y-2">
                                                <div className="flex justify-between items-center text-xs">
                                                    <h4 className="font-bold text-teal-600 dark:text-teal-400">MR-{rec.id} (Version: {rec.version}) &bull; {rec.diagnosis}</h4>
                                                    <div className="flex items-center space-x-2">
                                                        <button onClick={() => handleSelectRecordForUpdate(rec)} className="text-teal-600 font-bold flex items-center space-x-0.5 hover:underline">
                                                            <Edit size={12} /> <span>Modify</span>
                                                        </button>
                                                    </div>
                                                </div>
                                                <div className="text-xs space-y-1 text-slate-500 pt-1">
                                                    <p><strong>Findings:</strong> {rec.examination_findings}</p>
                                                    <p><strong>Treatment:</strong> {rec.treatment_plan}</p>
                                                    {rec.notes && <p><strong>Notes:</strong> {rec.notes}</p>}
                                                </div>
                                                
                                                {/* If record has history versions */}
                                                {rec.history && rec.history.length > 0 && (
                                                    <div className="pt-2 border-t border-slate-200/40">
                                                        <span className="text-[10px] uppercase font-bold text-slate-400">Previous Versions:</span>
                                                        <div className="space-y-2 mt-1">
                                                            {rec.history.map(h => (
                                                                <div key={h.id} className="p-2 bg-white dark:bg-slate-800 rounded border border-slate-200/50 text-[11px] text-slate-400">
                                                                    <p className="font-semibold text-slate-500">Version: {h.version} &bull; Diagnosis: {h.diagnosis} (Modified: {h.created_at})</p>
                                                                    <p className="mt-1">Findings: {h.examination_findings}</p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Record Immunization (Vaccine) */}
                            <div className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6">
                                <h3 className="text-lg font-bold">Administer & Log Vaccination</h3>
                                <form onSubmit={handleVaccineSubmit} className="space-y-4">
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Vaccine Name</label>
                                            <input type="text" required value={vaccineForm.vaccine_name} onChange={(e) => setVaccineForm({ ...vaccineForm, vaccine_name: e.target.value })} placeholder="e.g. Rabies, DHPP" className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Manufacturer</label>
                                            <input type="text" required value={vaccineForm.manufacturer} onChange={(e) => setVaccineForm({ ...vaccineForm, manufacturer: e.target.value })} placeholder="e.g. Zoetis" className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none" />
                                        </div>
                                    </div>
                                    <div className="grid sm:grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Batch Number</label>
                                            <input type="text" required value={vaccineForm.batch_number} onChange={(e) => setVaccineForm({ ...vaccineForm, batch_number: e.target.value })} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Injection Site</label>
                                            <input type="text" required value={vaccineForm.injection_site} onChange={(e) => setVaccineForm({ ...vaccineForm, injection_site: e.target.value })} placeholder="e.g. Right Rear Leg" className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Administered Date</label>
                                            <input type="date" required value={vaccineForm.administered_date} onChange={(e) => setVaccineForm({ ...vaccineForm, administered_date: e.target.value })} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Next Due Date (Leave blank to auto-calculate)</label>
                                        <input type="date" value={vaccineForm.next_due_date} onChange={(e) => setVaccineForm({ ...vaccineForm, next_due_date: e.target.value })} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none" />
                                    </div>

                                    <button type="submit" className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs flex items-center space-x-1 shadow">
                                        <PlusCircle size={14} /> <span>Administer & Log Vaccine</span>
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold">Patient Registry Directory</h2>
                    <div className="relative max-w-sm w-full">
                        <input
                            type="text"
                            placeholder="Search pet ID, name, breed..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none"
                        />
                        <Search className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
                    </div>
                </div>

                <div className="glass rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-850">
                                <th className="p-4">Pet ID</th>
                                <th className="p-4">Pet Name</th>
                                <th className="p-4">Species & Breed</th>
                                <th className="p-4">Age</th>
                                <th className="p-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                            {filtered.map(p => (
                                <tr key={p.id}>
                                    <td className="p-4 font-semibold">{p.id}</td>
                                    <td className="p-4 font-bold">{p.name}</td>
                                    <td className="p-4 text-slate-500">{p.species} &bull; {p.breed}</td>
                                    <td className="p-4 text-slate-500">{p.age_years} yrs {p.age_months} mos</td>
                                    <td className="p-4 text-right">
                                        <button onClick={() => handleSelectPatientForRecord(p)} className="px-3 py-1.5 bg-slate-100 hover:bg-teal-50 hover:text-teal-600 dark:bg-slate-800 dark:text-slate-350 dark:hover:bg-slate-700 font-semibold rounded-lg text-xs transition-colors">
                                            Open Diagnostic Chart
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    // Render My Schedule / Block Calendar
    const renderMySchedule = () => {
        return (
            <div className="grid md:grid-cols-3 gap-8">
                <div className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800 md:col-span-2 space-y-4">
                    <h3 className="text-lg font-bold">Your Operational Schedule Templates</h3>
                    {mySchedules.length === 0 ? (
                        <p className="text-slate-400 text-xs py-4">No schedules defined yet. Admin must configure templates.</p>
                    ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                            {mySchedules.map(sch => {
                                const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
                                return (
                                    <div key={sch.id} className="py-3 flex justify-between items-center text-sm">
                                        <strong>{days[sch.day_of_week - 1]}</strong>
                                        <span className="text-slate-500">{sch.start_time} - {sch.end_time} (Break: {sch.break_start || 'None'} - {sch.break_end || 'None'})</span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6">
                    <h3 className="text-lg font-bold">Block Schedule Date</h3>
                    <form onSubmit={handleBlockSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Select Block Date</label>
                            <input type="date" required min={dateToday()} value={blockForm.blocked_date} onChange={(e) => setBlockForm({ ...blockForm, blocked_date: e.target.value })} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Reason / Notes</label>
                            <input type="text" required placeholder="e.g. Leave, Sick Day" value={blockForm.reason} onChange={(e) => setBlockForm({ ...blockForm, reason: e.target.value })} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none" />
                        </div>
                        <button type="submit" className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs shadow-md transition-colors">
                            Log Date Block
                        </button>
                    </form>
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-8">
            {msg.text && (
                <div className={`p-4 rounded-xl border flex items-center space-x-2 text-sm font-semibold shadow-md ${
                    msg.type === 'error' ? 'bg-rose-500/10 border-rose-500 text-rose-600' : 'bg-emerald-500/10 border-emerald-500 text-emerald-600'
                }`}>
                    <span>{msg.text}</span>
                </div>
            )}

            {/* Dashboard Sub Tab Headers */}
            <div className="flex space-x-1 border-b border-slate-200 dark:border-slate-800 pb-px overflow-x-auto">
                {[
                    { id: 'overview', label: 'Doctor Cockpit' },
                    { id: 'patients', label: 'Patients Directory' },
                    { id: 'my-schedule', label: 'Duty Schedule' }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => { setSubTab(tab.id); setSelectedPatient(null); }}
                        className={`px-4 py-2 border-b-2 font-semibold text-sm shrink-0 transition-all ${
                            subTab === tab.id
                                ? 'border-teal-600 text-teal-600 dark:border-teal-400 dark:text-teal-400'
                                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Render panels */}
            {(() => {
                switch (subTab) {
                    case 'patients': return renderPatients();
                    case 'my-schedule': return renderMySchedule();
                    default: return renderOverview();
                }
            })()}
        </div>
    );
}
