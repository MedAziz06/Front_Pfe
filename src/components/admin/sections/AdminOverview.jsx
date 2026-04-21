import React from 'react';
import { Moon, CheckCircle, UserX } from 'lucide-react';
import { Badge, Avatar, COLOR_MAP } from '../AdminSharedUI';

export default function AdminOverview({ stats, topCourses, recentStudents, pendingTeachers }) {
  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto space-y-8">
      {/* Bannière islamique */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-700 to-teal-700 p-6 text-white flex items-center justify-between">
        <div>
          <p className="text-emerald-200 text-sm font-medium mb-1">بسم الله الرحمن الرحيم</p>
          <h1 className="text-2xl font-extrabold">Tableau de bord — Safoua Academy</h1>
          <p className="text-emerald-200 text-sm mt-1">Bienvenue ! Voici un aperçu global de la plateforme.</p>
        </div>
        <Moon className="w-12 h-12 text-emerald-300 opacity-60 hidden sm:block" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, delta, icon: Icon, color }) => {
          const c = COLOR_MAP[color];
          return (
            <div key={label} className={`bg-white rounded-2xl border ${c.border} p-5 flex flex-col gap-3 shadow-sm`}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-500">{label}</span>
                <div className={`w-9 h-9 rounded-xl ${c.bg} flex items-center justify-center`}>
                  <Icon className={`w-4.5 h-4.5 ${c.icon}`} style={{ width: 18, height: 18 }} />
                </div>
              </div>
              <div>
                <p className="text-3xl font-extrabold text-gray-900">{value}</p>
                <p className={`text-xs font-semibold mt-1 ${c.text}`}>{delta} ce mois</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Cours populaires + Activité récente */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cours populaires */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-extrabold text-gray-900">Cours populaires</h3>
            <Badge color="blue">Top 4</Badge>
          </div>
          <div className="divide-y divide-gray-50">
            {topCourses.map((c, i) => (
              <div key={c.id} className="px-6 py-4 flex items-center gap-4">
                <span className="text-xl font-black text-gray-200 w-7">0{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-800 text-sm truncate">{c.titre}</p>
                  <p className="text-xs text-gray-400">{c.enseignant}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-emerald-700">{c.etudiants}</p>
                  <p className="text-[10px] text-gray-400">étudiants</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Candidatures en attente */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-extrabold text-gray-900">Candidatures en attente</h3>
            <Badge color="amber">{pendingTeachers.length} dossiers</Badge>
          </div>
          <div className="divide-y divide-gray-50">
            {pendingTeachers.map(t => (
              <div key={t.id} className="px-6 py-4 flex items-center gap-4">
                <Avatar name={t.nom} color="amber" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-800 text-sm truncate">{t.nom}</p>
                  <p className="text-xs text-gray-400 truncate">{t.specialite}</p>
                </div>
                <div className="flex gap-1.5 flex-shrink-0">
                  <button className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center hover:bg-emerald-200 transition">
                    <CheckCircle className="w-4 h-4" />
                  </button>
                  <button className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center hover:bg-red-200 transition">
                    <UserX className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Inscriptions récentes */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="font-extrabold text-gray-900">Inscriptions récentes</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-6 py-3 font-semibold text-xs uppercase tracking-wide text-left">Étudiant</th>
                <th className="px-6 py-3 font-semibold text-xs uppercase tracking-wide text-left">Cours</th>
                <th className="px-6 py-3 font-semibold text-xs uppercase tracking-wide text-left">Progression</th>
                <th className="px-6 py-3 font-semibold text-xs uppercase tracking-wide text-left">Inscrit le</th>
                <th className="px-6 py-3 font-semibold text-xs uppercase tracking-wide text-left">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentStudents.map(s => (
                <tr key={s.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={s.nom} size="sm" />
                      <div>
                        <p className="font-semibold text-gray-900">{s.nom}</p>
                        <p className="text-xs text-gray-400">{s.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-gray-600">{s.cours}</td>
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${s.progression}%` }} />
                      </div>
                      <span className="text-xs font-bold text-gray-600">{s.progression}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-gray-500 text-xs">{s.inscrit}</td>
                  <td className="px-6 py-3">
                    <Badge color={s.statut ? 'green' : 'gray'}>{s.statut ? 'Actif' : 'Inactif'}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
