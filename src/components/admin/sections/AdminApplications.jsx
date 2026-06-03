import React from 'react';
import { CheckCircle, BookMarked, Star, Clock, FileText, UserCheck, UserX, Loader2 } from 'lucide-react';
import { EmptyState } from '../AdminSharedUI';
import { assetUrl } from '../../../services/api';

export default function AdminApplications({ pendingTeachers = [], onAcceptTeacher, onRejectTeacher, isLoading, error }) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 size={48} className="text-emerald-600 animate-spin" />
        <p className="text-gray-500 font-medium">Chargement des candidatures...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-red-50 p-8 rounded-xl text-center">
          <p className="text-red-600 font-semibold">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Candidatures Enseignants</h1>
          <p className="text-sm text-gray-400 mt-1">Examinez les dossiers avant de statuer.</p>
        </div>
        <div className="flex items-center gap-2 bg-amber-100 border border-amber-200 text-amber-800 rounded-full px-4 py-2 text-sm font-semibold">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse inline-block" />
          {pendingTeachers.length} en attente
        </div>
      </div>

      {pendingTeachers.length === 0 && <EmptyState icon={CheckCircle} title="Tout est traité !" sub="Aucune candidature en attente." />}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {pendingTeachers.map(t => (
          <div key={t.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
            <div className="h-1.5 bg-gradient-to-r from-amber-400 to-orange-400" />
            <div className="p-6 flex flex-col gap-4 flex-1">
              <div className="flex items-center gap-4">
                {t.image ? (
                  <img src={assetUrl(t.image)} alt={t.nom} className="w-12 h-12 rounded-2xl object-cover shadow-sm flex-shrink-0 border border-emerald-100" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-lg shadow-sm flex-shrink-0">
                    {t.nom.charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-bold text-gray-900 truncate">{t.nom}</p>
                  <p className="text-xs text-gray-400 truncate">{t.email}</p>
                </div>
              </div>
              <div className="space-y-1.5 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <BookMarked className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                  <span className="truncate">{t.specialite}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400 text-xs">
                  <Star className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{t.experience} d'expérience</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400 text-xs">
                  <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Inscrit le {t.inscrit}</span>
                </div>
              </div>
              <div className="flex-1" />
              <div className="flex flex-col gap-2 pt-3 border-t border-gray-100">
                {t.cv ? (
                  <a 
                    href={assetUrl(t.cvPath)} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-semibold transition bg-slate-100 hover:bg-slate-200 text-slate-700"
                  >
                    <FileText className="w-4 h-4" />
                    Voir le CV
                  </a>
                ) : (
                  <button disabled className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-semibold transition bg-gray-50 text-gray-300 cursor-not-allowed">
                    <FileText className="w-4 h-4" />
                    CV non fourni
                  </button>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => onAcceptTeacher && onAcceptTeacher(t.id)} className="py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold flex items-center justify-center gap-1.5 transition">
                    <UserCheck className="w-4 h-4" /> Accepter
                  </button>
                  <button onClick={() => onRejectTeacher && onRejectTeacher(t.id)} className="py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold flex items-center justify-center gap-1.5 transition">
                    <UserX className="w-4 h-4" /> Refuser
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
