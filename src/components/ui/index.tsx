// Composants UI de base pour TrafiSen

import React from 'react';
import { colors } from '../../theme/designSystem';

// ===== BOUTONS =====
export const Button = ({ children, variant = 'primary', size = 'md', disabled = false, onClick, className = '', icon }) => {
  const variants = {
    primary: 'bg-primary text-white hover:bg-primaryDark',
    secondary: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
    accent: 'bg-accent text-white hover:bg-accentDark',
    outline: 'border-2 border-primary text-primary hover:bg-primary hover:text-white',
    danger: 'bg-error text-white hover:bg-red-700',
    ghost: 'bg-transparent text-gray-600 hover:bg-gray-100',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        ${variants[variant]}
        ${sizes[size]}
        rounded-lg font-semibold transition-all duration-200
        flex items-center justify-center gap-2
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className}
      `}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </button>
  );
};

// ===== BOUTON ICÔNE =====
export const IconButton = ({ icon, size = 'md', variant = 'ghost', onClick, className = '' }) => {
  const sizes = { sm: 'w-8 h-8', md: 'w-10 h-10', lg: 'w-12 h-12' };
  const variants = {
    primary: 'bg-primary text-white',
    secondary: 'bg-gray-100 text-gray-800',
    accent: 'bg-accent text-white',
    ghost: 'bg-transparent hover:bg-gray-100',
  };

  return (
    <button
      onClick={onClick}
      className={`${sizes[size]} ${variants[variant]} rounded-full flex items-center justify-center transition-all ${className}`}
    >
      {icon}
    </button>
  );
};

// ===== CARDS =====
export const Card = ({ children, className = '', padding = 'md', shadow = 'md' }) => {
  const paddings = { none: '', sm: 'p-3', md: 'p-4', lg: 'p-6' };
  const shadows = { none: '', sm: 'shadow-sm', md: 'shadow-md', lg: 'shadow-lg' };

  return (
    <div className={`bg-white rounded-xl ${shadows[shadow]} ${paddings[padding]} ${className}`}>
      {children}
    </div>
  );
};

// ===== BADGES =====
export const Badge = ({ children, variant = 'default', size = 'md' }) => {
  const variants = {
    default: 'bg-gray-100 text-gray-700',
    success: 'bg-green-100 text-green-700',
    warning: 'bg-yellow-100 text-yellow-700',
    error: 'bg-red-100 text-red-700',
    info: 'bg-blue-100 text-blue-700',
    bronze: 'bg-amber-100 text-amber-800 border border-amber-300',
    silver: 'bg-gray-100 text-gray-700 border border-gray-300',
    gold: 'bg-yellow-100 text-yellow-700 border border-yellow-400',
    platinum: 'bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 border border-purple-300',
  };

  const sizes = { sm: 'px-2 py-0.5 text-xs', md: 'px-3 py-1 text-sm', lg: 'px-4 py-1.5 text-base' };

  return (
    <span className={`inline-flex items-center rounded-full font-medium ${variants[variant]} ${sizes[size]}`}>
      {children}
    </span>
  );
};

// ===== INPUT FIELDS =====
export const Input = ({ label, placeholder, value, onChange, type = 'text', error, icon, className = '' }) => {
  return (
    <div className={`space-y-1 ${className}`}>
      {label && <label className="block text-sm font-medium text-gray-700">{label}</label>}
      <div className="relative">
        {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{icon}</div>}
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`
            w-full px-4 py-2.5 ${icon ? 'pl-10' : ''}
            border border-gray-300 rounded-lg
            focus:ring-2 focus:ring-primary focus:border-transparent
            transition-all placeholder-gray-400
            ${error ? 'border-error focus:ring-red-500' : ''}
          `}
        />
      </div>
      {error && <p className="text-sm text-error">{error}</p>}
    </div>
  );
};

// ===== SELECT =====
export const Select = ({ label, options, value, onChange, placeholder, className = '' }) => {
  return (
    <div className={`space-y-1 ${className}`}>
      {label && <label className="block text-sm font-medium text-gray-700">{label}</label>}
      <select
        value={value}
        onChange={onChange}
        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-white"
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
};

// ===== MODAL =====
export const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
};

// ===== LOADING SPINNER =====
export const Spinner = ({ size = 'md', color = 'primary' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' };
  const colors_map = { primary: 'border-primary', white: 'border-white', gray: 'border-gray-500' };

  return (
    <div className={`${sizes[size]} border-2 ${colors_map[color]} border-t-transparent rounded-full animate-spin`} />
  );
};

// ===== PROGRESS BAR =====
export const ProgressBar = ({ value, max = 100, color = 'primary', size = 'md', showLabel = false }) => {
  const percentage = Math.min((value / max) * 100, 100);
  const sizes = { sm: 'h-1', md: 'h-2', lg: 'h-3' };
  const colors_map = {
    primary: 'bg-primary',
    accent: 'bg-accent',
    success: 'bg-green-500',
    warning: 'bg-yellow-500',
    error: 'bg-red-500',
  };

  return (
    <div className="w-full">
      <div className={`${sizes[size]} bg-gray-200 rounded-full overflow-hidden`}>
        <div className={`${sizes[size]} ${colors_map[color]} rounded-full transition-all duration-500`} style={{ width: `${percentage}%` }} />
      </div>
      {showLabel && <p className="text-sm text-gray-600 mt-1">{Math.round(percentage)}%</p>}
    </div>
  );
};

// ===== AVATAR =====
export const Avatar = ({ src, name, size = 'md', className = '' }) => {
  const sizes = { sm: 'w-8 h-8', md: 'w-10 h-10', lg: 'w-12 h-12', xl: 'w-16 h-16' };
  const initials = name ? name.split(' ').map(n => n[0]).join('').slice(0, 2) : '?';

  if (src) {
    return <img src={src} alt={name} className={`${sizes[size]} rounded-full object-cover ${className}`} />;
  }

  return (
    <div className={`${sizes[size]} bg-primary text-white rounded-full flex items-center justify-center font-semibold ${className}`}>
      {initials}
    </div>
  );
};

// ===== TABS =====
export const Tabs = ({ tabs, activeTab, onChange }) => {
  return (
    <div className="flex border-b border-gray-200 overflow-x-auto">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`
            px-4 py-3 font-medium whitespace-nowrap transition-colors
            ${activeTab === tab.id ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'}
          `}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

// ===== KPI CARD =====
export const KPICard = ({ title, value, icon, trend, trendValue, color = 'primary' }) => {
  const colorsMap = {
    primary: 'bg-primary/10 text-primary',
    accent: 'bg-accent/10 text-accent',
    success: 'bg-green-100 text-green-600',
    warning: 'bg-yellow-100 text-yellow-600',
    error: 'bg-red-100 text-red-600',
  };

  return (
    <Card className="flex items-center gap-4">
      <div className={`w-12 h-12 ${colorsMap[color]} rounded-xl flex items-center justify-center`}>
        {icon}
      </div>
      <div className="flex-1">
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
        {trend && (
          <p className={`text-xs ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
            {trend === 'up' ? '↑' : '↓'} {trendValue}
          </p>
        )}
      </div>
    </Card>
  );
};

// ===== STATUT INDICATOR =====
export const StatusDot = ({ status, size = 'md' }) => {
  const colors = {
    online: 'bg-green-500',
    offline: 'bg-gray-400',
    maintenance: 'bg-yellow-500',
    error: 'bg-red-500',
  };
  const sizes = { sm: 'w-2 h-2', md: 'w-3 h-3', lg: 'w-4 h-4' };

  return <span className={`${sizes[size]} ${colors[status]} rounded-full animate-pulse`} />;
};

// ===== EMPTY STATE =====
export const EmptyState = ({ icon, title, description, action }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-400">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-gray-700 mb-2">{title}</h3>
      <p className="text-gray-500 mb-4 max-w-sm">{description}</p>
      {action}
    </div>
  );
};

// ===== TOAST NOTIFICATION =====
export const Toast = ({ message, type = 'info', onClose }) => {
  const types = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    warning: 'bg-yellow-500',
    info: 'bg-blue-500',
  };

  return (
    <div className={`${types[type]} text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 animate-slide-in`}>
      <span>{message}</span>
      <button onClick={onClose} className="hover:opacity-80">✕</button>
    </div>
  );
};

// ===== SKELETON LOADING =====
export const Skeleton = ({ className = '', variant = 'text' }) => {
  const variants = {
    text: 'h-4',
    title: 'h-6',
    avatar: 'w-10 h-10 rounded-full',
    thumbnail: 'w-20 h-20 rounded-lg',
  };

  return <div className={`bg-gray-200 animate-pulse ${variants[variant]} ${className}`} />;
};
// Ajouter à la fin du fichier index.tsx existant

// Export des nouveaux composants
export { default as MapWithRouting } from './MapWithRouting';
export { default as NavigationScreen } from './NavigationScreen';