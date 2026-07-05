// frontend/src/App.jsx
import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import SymptomChecker from './pages/SymptomChecker';
import OwnerDashboard from './pages/OwnerDashboard';
import VetDashboard from './pages/VetDashboard';
import AdminDashboard from './pages/AdminDashboard';

function AppContent() {
    const { user, loading } = useAuth();
    
    // Default tabs depending on auth status
    const [currentTab, setCurrentTab] = useState('home');
    const [selectedSymptomTriage, setSelectedSymptomTriage] = useState(null);

    // Sync tab when user logs in or out
    useEffect(() => {
        if (user) {
            setCurrentTab('overview');
        } else {
            // Protect auth tabs
            if (['overview', 'users', 'emergencies', 'appointments', 'schedules', 'audit-logs', 'patients', 'pets', 'book-appt'].includes(currentTab)) {
                setCurrentTab('home');
            }
        }
    }, [user]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
                <div className="flex flex-col items-center space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-600 border-t-transparent"></div>
                    <p className="text-sm font-semibold text-slate-500">Loading Pet Care Portal...</p>
                </div>
            </div>
        );
    }

    // Render logic based on whether user is logged in
    const renderActiveTab = () => {
        if (!user) {
            // Visitor / Public views
            switch (currentTab) {
                case 'login':
                    return <Login setCurrentTab={setCurrentTab} />;
                case 'symptom-checker':
                    return <SymptomChecker setCurrentTab={setCurrentTab} setSelectedSymptomTriage={setSelectedSymptomTriage} />;
                default:
                    return <LandingPage currentTab={currentTab} setCurrentTab={setCurrentTab} />;
            }
        }

        // Logged in: Dashboard Routing based on User Roles (RBAC)
        if (user.role === 'Admin') {
            return <AdminDashboard currentTab={currentTab} setCurrentTab={setCurrentTab} />;
        }
        
        if (user.role === 'Veterinarian') {
            return <VetDashboard />;
        }
        
        if (user.role === 'Pet Owner') {
            return (
                <OwnerDashboard
                    currentTab={currentTab}
                    setCurrentTab={setCurrentTab}
                    selectedSymptomTriage={selectedSymptomTriage}
                    setSelectedSymptomTriage={setSelectedSymptomTriage}
                />
            );
        }

        return <div className="p-8 text-center text-rose-500 font-bold">Error: Unknown Role. Contact Admin.</div>;
    };

    return (
        <Layout currentTab={currentTab} setCurrentTab={setCurrentTab}>
            {renderActiveTab()}
        </Layout>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}
