// App.jsx - Point d'entrée principal TrafiSen

import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MobileNav, Sidebar } from './components/navigation';

// Mobile screens
import {
  OnboardingScreen,
  LoginScreen,
  MapScreen,
  ReportIncidentScreen,
  ProfileScreen,
  RewardsScreen,
  RouteScreen,
  NotificationsScreen
} from './screens/mobile';

// Ministry screens
import {
  MinistryDashboard,
  WorkDeclaration,
  AIAlertsHistory,
  ReportsExport
} from './screens/ministry';

// Admin screens
import {
  AdminDashboard,
  UserManagement,
  CameraManagement,
  AIConfiguration,
  RewardsManagement,
  AuditLog,
  AnnouncementModeration
} from './screens/admin';

// Landing page
const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary to-primaryDark flex flex-col">
      {/* Header */}
      <header className="p-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
            <span className="text-primary text-2xl font-bold">T</span>
          </div>
          <span className="text-white text-xl font-bold">TrafiSen</span>
        </div>
      </header>

      {/* Hero */}
      <div className="flex-1 flex items-center justify-center px-6 text-center">
        <div>
          <h1 className="text-white text-4xl md:text-5xl font-bold mb-4">
            Mobilité intelligente<br />
            <span className="text-accent">pour le Sénégal</span>
          </h1>
          <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
            Plateforme de gestion intelligente du trafic urbain combinant IA prédictive,
            IoT, et participation citoyenne
          </p>

          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <a href="/mobile" className="bg-white text-primary px-8 py-4 rounded-xl font-semibold hover:bg-gray-100 transition-colors flex items-center justify-center gap-2">
              📱 Application Citoyen
            </a>
            <a href="/ministere" className="bg-white/10 text-white px-8 py-4 rounded-xl font-semibold hover:bg-white/20 transition-colors flex items-center justify-center gap-2 border border-white/30">
              🏛️ Interface Ministère
            </a>
            <a href="/admin" className="bg-accent text-white px-8 py-4 rounded-xl font-semibold hover:bg-accentDark transition-colors flex items-center justify-center gap-2">
              ⚙️ Super Admin
            </a>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="bg-white py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">Fonctionnalités clés</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { icon: '🤖', title: 'IA Prédictive', desc: 'Anticipez les congestions 30 à 120 min à l\'avance' },
              { icon: '📹', title: 'Caméras IoT', desc: 'Analyse temps réel du flux vehicular' },
              { icon: '🎁', title: 'CitoyenSen', desc: 'Gagnez des récompenses en signalant des incidents' },
              { icon: '🗣️', title: 'Multilingue', desc: 'Interface en français et wolof' },
            ].map((feat, i) => (
              <div key={i} className="bg-gray-50 p-6 rounded-xl text-center">
                <span className="text-4xl block mb-3">{feat.icon}</span>
                <h3 className="font-semibold mb-2">{feat.title}</h3>
                <p className="text-sm text-gray-600">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="p-6 text-center text-white/60 text-sm">
        © 2026 TrafiSen - Projet académique
      </footer>
    </div>
  );
};

// App wrapper with sidebar state
const AppContent = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <Routes>
      {/* Landing page */}
      <Route path="/" element={<LandingPage />} />

      {/* ===== MOBILE ROUTES ===== */}
      <Route path="/mobile" element={<Navigate to="/mobile/onboarding" replace />} />
      <Route path="/mobile/onboarding" element={<OnboardingScreen />} />
      <Route path="/mobile/connexion" element={<LoginScreen />} />
      <Route path="/mobile/carte" element={<MapScreen />} />
      <Route path="/mobile/signalement" element={<ReportIncidentScreen />} />
      <Route path="/mobile/profil" element={<ProfileScreen />} />
      <Route path="/mobile/rewards" element={<RewardsScreen />} />
      <Route path="/mobile/itineraire" element={<RouteScreen />} />
      <Route path="/mobile/notifications" element={<NotificationsScreen />} />

      {/* ===== MINISTÈRE ROUTES ===== */}
      <Route path="/ministere" element={<MinistryDashboard sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />} />
      <Route path="/ministere/travaux" element={<WorkDeclaration sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />} />
      <Route path="/ministere/alertes" element={<AIAlertsHistory sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />} />
      <Route path="/ministere/rapports" element={<ReportsExport sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />} />

      {/* ===== ADMIN ROUTES ===== */}
      <Route path="/admin" element={<AdminDashboard sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />} />
      <Route path="/admin/utilisateurs" element={<UserManagement sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />} />
      <Route path="/admin/cameras" element={<CameraManagement sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />} />
      <Route path="/admin/ia" element={<AIConfiguration sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />} />
      <Route path="/admin/annonces" element={<AnnouncementModeration sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />} />
      <Route path="/admin/recompenses" element={<RewardsManagement sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />} />
      <Route path="/admin/audit" element={<AuditLog sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
// Dans App.tsx ou la page où vous voulez la carte
import { NavigationScreen } from './components/NavigationScreen';

function App() {
  return (
    <div>
      <NavigationScreen />
    </div>
  );
}