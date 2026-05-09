// Composants de navigation pour TrafiSen

import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { colors } from '../../theme/designSystem';

// ===== NAVIGATION MOBILE (Bottom Bar) =====
export const MobileNav = () => {
  const location = useLocation();

  const navItems = [
    { path: '/mobile/carte', icon: '🗺️', label: 'Carte' },
    { path: '/mobile/signalement', icon: '📍', label: 'Signaler' },
    { path: '/mobile/itineraire', icon: '🧭', label: 'Routes' },
    { path: '/mobile/profil', icon: '👤', label: 'Profil' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-2 z-40">
      <div className="flex justify-around items-center">
        {navItems.map(item => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-col items-center p-2 rounded-xl transition-all ${
              location.pathname === item.path ? 'bg-primary/10 text-primary' : 'text-gray-500'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-xs font-medium mt-1">{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
};

// ===== SIDEBAR WEB =====
export const Sidebar = ({ isOpen, onToggle }) => {
  const location = useLocation();

  const menuItems = [
    { path: '/admin', icon: '📊', label: 'Dashboard', exact: true },
    { path: '/admin/utilisateurs', icon: '👥', label: 'Utilisateurs' },
    { path: '/admin/cameras', icon: '📹', label: 'Caméras IoT' },
    { path: '/admin/ia', icon: '🤖', label: 'Configuration IA' },
    { path: '/admin/annonces', icon: '✅', label: 'Validation annonces' },
    { path: '/admin/recompenses', icon: '🎁', label: 'Récompenses' },
    { path: '/admin/audit', icon: '📋', label: 'Journal Audit' },
  ];

  return (
    <aside className={`fixed left-0 top-0 h-full bg-white border-r border-gray-200 transition-all z-30 ${isOpen ? 'w-64' : 'w-16'}`}>
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white font-bold text-lg">
            T
          </div>
          {isOpen && <span className="font-bold text-primary text-lg">TrafiSen</span>}
        </div>
      </div>

      {/* Menu */}
      <nav className="p-3 space-y-1">
        {menuItems.map(item => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
              location.pathname === item.path ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            {isOpen && <span className="font-medium">{item.label}</span>}
          </Link>
        ))}
      </nav>

      {/* Toggle button */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-20 w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-md hover:bg-gray-50"
      >
        <span className="text-xs">{isOpen ? '◀' : '▶'}</span>
      </button>
    </aside>
  );
};

// ===== TOP BAR WEB =====
export const TopBar = ({ title, user, onMenuClick }) => {
  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-4">
        <button onClick={onMenuClick} className="lg:hidden p-2 hover:bg-gray-100 rounded-lg">
          <span className="text-xl">☰</span>
        </button>
        <h1 className="text-xl font-semibold">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="hidden md:flex items-center bg-gray-100 rounded-lg px-3 py-2">
          <span className="text-gray-400 mr-2">🔍</span>
          <input type="text" placeholder="Rechercher..." className="bg-transparent outline-none text-sm w-48" />
        </div>

        {/* Notifications */}
        <button className="relative p-2 hover:bg-gray-100 rounded-lg">
          <span className="text-xl">🔔</span>
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* User */}
        <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-semibold">
            {user?.name?.charAt(0) || 'A'}
          </div>
          <div className="hidden md:block">
            <p className="font-medium text-sm">{user?.name || 'Admin'}</p>
            <p className="text-xs text-gray-500">{user?.role || 'Super Admin'}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

// ===== BREADCRUMB =====
export const Breadcrumb = ({ items }) => {
  return (
    <nav className="flex items-center gap-2 text-sm text-gray-500">
      {items.map((item, index) => (
        <React.Fragment key={index}>
          {index > 0 && <span>›</span>}
          {item.href ? (
            <Link to={item.href} className="hover:text-primary">{item.label}</Link>
          ) : (
            <span className={index === items.length - 1 ? 'text-gray-900 font-medium' : ''}>{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

// ===== HEADER MOBILE =====
export const MobileHeader = ({ title, showBack = false, onBack, actions }) => {
  return (
    <header className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 z-30 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {showBack && (
          <button onClick={onBack} className="p-2 -ml-2 hover:bg-gray-100 rounded-lg">
            <span>←</span>
          </button>
        )}
        <h1 className="text-lg font-semibold">{title}</h1>
      </div>
      <div className="flex items-center gap-2">
        {actions}
      </div>
    </header>
  );
};

// ===== PAGE WRAPPER =====
export const PageWrapper = ({ children, className = '', withPadding = true }) => {
  return (
    <main className={`min-h-screen bg-gray-50 ${withPadding ? 'p-4' : ''} ${className}`}>
      {children}
    </main>
  );
};

// ===== SPLASH SCREEN =====
export const SplashScreen = () => {
  return (
    <div className="fixed inset-0 bg-primary flex flex-col items-center justify-center">
      <div className="w-24 h-24 bg-white rounded-2xl flex items-center justify-center mb-6 animate-pulse">
        <span className="text-primary text-4xl font-bold">T</span>
      </div>
      <h1 className="text-white text-2xl font-bold">TrafiSen</h1>
      <p className="text-white/80 text-sm mt-2">Mobilité intelligente</p>
      <div className="mt-8 w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
    </div>
  );
};