import React from 'react';
import { Video, FileText, Mic, Award, AlertTriangle } from 'lucide-react';
import { assetUrl } from '../../services/api';

export const COLOR_MAP = {
  emerald: { bg: 'bg-emerald-50', text: 'text-emerald-700', icon: 'text-emerald-600', border: 'border-emerald-100' },
  sky:     { bg: 'bg-sky-50',     text: 'text-sky-700',     icon: 'text-sky-600',     border: 'border-sky-100' },
  violet:  { bg: 'bg-violet-50',  text: 'text-violet-700',  icon: 'text-violet-600',  border: 'border-violet-100' },
  amber:   { bg: 'bg-amber-50',   text: 'text-amber-700',   icon: 'text-amber-600',   border: 'border-amber-100' },
};

export const Badge = ({ children, color = 'gray' }) => {
  const colors = {
    green:  'bg-emerald-100 text-emerald-700',
    red:    'bg-red-100 text-red-700',
    amber:  'bg-amber-100 text-amber-700',
    blue:   'bg-sky-100 text-sky-700',
    gray:   'bg-gray-100 text-gray-500',
    violet: 'bg-violet-100 text-violet-700',
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider ${colors[color]}`}>
      {children}
    </span>
  );
};

export const Avatar = ({ name, image, size = 'md', color = 'emerald' }) => {
  const initials = name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';
  const sizes = { sm: 'w-7 h-7 text-[10px]', md: 'w-9 h-9 text-xs', lg: 'w-11 h-11 text-sm' };
  const colors = {
    emerald: 'bg-emerald-100 text-emerald-700',
    violet: 'bg-violet-100 text-violet-700',
    amber: 'bg-amber-100 text-amber-700',
    sky: 'bg-sky-100 text-sky-700',
  };
  
  if (image) {
    const src = assetUrl(image);
    return (
      <img src={src} alt={name} className={`rounded-full object-cover flex-shrink-0 ${sizes[size]}`} referrerPolicy="no-referrer" />
    );
  }

  return (
    <div className={`rounded-full flex items-center justify-center font-bold flex-shrink-0 ${sizes[size]} ${colors[color]}`}>
      {initials}
    </div>
  );
};

export const TypeIcon = ({ type }) => {
  if (type === 'video') return <Video className="w-3.5 h-3.5 text-sky-500" />;
  if (type === 'pdf')   return <FileText className="w-3.5 h-3.5 text-red-500" />;
  if (type === 'audio') return <Mic className="w-3.5 h-3.5 text-violet-500" />;
  if (type === 'quiz')  return <Award className="w-3.5 h-3.5 text-amber-500" />;
  return null;
};

export const EmptyState = ({ icon: Icon, title, sub }) => (
  <div className="flex flex-col items-center justify-center py-20 text-center">
    <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
      <Icon className="w-7 h-7 text-gray-400" />
    </div>
    <p className="font-bold text-gray-700">{title}</p>
    <p className="text-sm text-gray-400 mt-1">{sub}</p>
  </div>
);

export const SectionHeader = ({ title, sub, action, actionLabel, actionIcon: ActionIcon }) => (
  <div className="px-6 py-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
    <div>
      <h2 className="text-xl font-extrabold text-gray-900">{title}</h2>
      {sub && <p className="text-sm text-gray-400 mt-0.5">{sub}</p>}
    </div>
    {action && (
      <button onClick={action} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition">
        {ActionIcon && <ActionIcon className="w-4 h-4" />}
        {actionLabel}
      </button>
    )}
  </div>
);

export const DeleteModal = ({ item, onConfirm, onClose, label }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm p-4">
    <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center">
      <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
        <AlertTriangle className="w-7 h-7 text-red-600" />
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-2">Confirmer la suppression</h3>
      <p className="text-sm text-gray-500 mb-6">Voulez-vous supprimer <span className="font-semibold text-gray-800">"{label}"</span> ? Cette action est irréversible.</p>
      <div className="flex gap-3">
        <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition">Annuler</button>
        <button onClick={onConfirm} className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold transition">Supprimer</button>
      </div>
    </div>
  </div>
);
