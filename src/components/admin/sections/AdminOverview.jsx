import React from 'react';
import {
  Moon, CheckCircle, UserX,
  Users, GraduationCap, BookOpen, CreditCard,
  TrendingUp, CalendarDays,
} from 'lucide-react';
import { Badge, Avatar, COLOR_MAP } from '../AdminSharedUI';

// ── Helpers ──────────────────────────────────────────────────────────────────
const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

function fmt(n) {
  if (n === null || n === undefined) return '—';
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + ' M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + ' k';
  return String(n);
}

function fmtRevenue(n) {
  if (n === null || n === undefined) return '—';
  return new Intl.NumberFormat('fr-TN', { style: 'currency', currency: 'TND', maximumFractionDigits: 0 }).format(n);
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function StatSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 flex flex-col gap-3 shadow-sm animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-3 w-24 bg-gray-100 rounded" />
        <div className="w-9 h-9 rounded-xl bg-gray-100" />
      </div>
      <div>
        <div className="h-8 w-16 bg-gray-200 rounded mb-2" />
        <div className="h-2 w-20 bg-gray-100 rounded" />
      </div>
    </div>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, icon: Icon, color }) {
  const c = COLOR_MAP[color] || COLOR_MAP['emerald'];
  return (
    <div className={`bg-white rounded-2xl border ${c.border} p-5 flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow`}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-gray-500">{label}</span>
        <div className={`w-9 h-9 rounded-xl ${c.bg} flex items-center justify-center`}>
          <Icon className={`${c.icon}`} style={{ width: 18, height: 18 }} />
        </div>
      </div>
      <div>
        <p className="text-3xl font-extrabold text-gray-900">{value}</p>
        {sub && <p className={`text-xs font-semibold mt-1 ${c.text}`}>{sub}</p>}
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function AdminOverview({
  overviewStats,
  overviewLoading,
  selectedMonth,
  onMonthChange,
  topCourses,
  recentStudents,
  pendingTeachers,
}) {
  const monthLabel = selectedMonth !== null ? MONTHS[selectedMonth] : 'Global';

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto space-y-8">

      {/* ── Bannière ── */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-700 to-teal-700 p-6 text-white flex items-center justify-between">
        <div>
          <p className="text-emerald-200 text-sm font-medium mb-1">بسم الله الرحمن الرحيم</p>
          <h1 className="text-2xl font-extrabold">Tableau de bord — Safoua Academy</h1>
          <p className="text-emerald-200 text-sm mt-1">Bienvenue ! Voici un aperçu global de la plateforme.</p>
        </div>
        <Moon className="w-12 h-12 text-emerald-300 opacity-60 hidden sm:block" />
      </div>

      {/* ── Filtre par mois ── */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-gray-500">
          <CalendarDays className="w-4 h-4" />
          <span className="text-sm font-semibold">Filtrer par mois :</span>
        </div>

        {/* Bouton Global */}
        <button
          onClick={() => onMonthChange(null)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
            selectedMonth === null
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
              : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
          }`}
        >
          Global
        </button>

        {/* Boutons mois */}
        {MONTHS.map((m, i) => (
          <button
            key={m}
            onClick={() => onMonthChange(i)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
              selectedMonth === i
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {/* ── Cartes de statistiques ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {overviewLoading ? (
          <>
            <StatSkeleton /><StatSkeleton /><StatSkeleton /><StatSkeleton />
          </>
        ) : (
          <>
            <StatCard
              label="Étudiants inscrits"
              value={fmt(overviewStats?.totalStudents)}
              sub={`Période : ${monthLabel}`}
              icon={Users}
              color="sky"
            />
            <StatCard
              label="Enseignants actifs"
              value={fmt(overviewStats?.totalTeachers)}
              sub={`Période : ${monthLabel}`}
              icon={GraduationCap}
              color="violet"
            />
            <StatCard
              label="Cours publiés"
              value={fmt(overviewStats?.totalCourses)}
              sub={`Période : ${monthLabel}`}
              icon={BookOpen}
              color="emerald"
            />
            <StatCard
              label="Revenus totaux"
              value={fmtRevenue(overviewStats?.totalRevenue)}
              sub={`${fmt(overviewStats?.totalInscriptions)} inscriptions`}
              icon={CreditCard}
              color="amber"
            />
          </>
        )}
      </div>

      {/* ── Cours populaires + Candidatures ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Cours populaires */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-extrabold text-gray-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" /> Cours populaires
            </h3>
            <Badge color="blue">Top {topCourses.length}</Badge>
          </div>
          <div className="divide-y divide-gray-50">
            {topCourses.length === 0 ? (
              <p className="px-6 py-8 text-sm text-gray-400 text-center">Aucun cours disponible.</p>
            ) : topCourses.map((c, i) => (
              <div key={c.id || c._id} className="px-6 py-4 flex items-center gap-4">
                <span className="text-xl font-black text-gray-200 w-7">0{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-800 text-sm truncate">{c.titre}</p>
                  <p className="text-xs text-gray-400">{c.enseignant}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-emerald-700">{c.etudiants ?? (c.participants?.length || 0)}</p>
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
            {pendingTeachers.length === 0 ? (
              <p className="px-6 py-8 text-sm text-gray-400 text-center">Aucune candidature en attente.</p>
            ) : pendingTeachers.map(t => (
              <div key={t.id} className="px-6 py-4 flex items-center gap-4">
                <Avatar name={t.nom} image={t.image} color="amber" />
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

      {/* ── Inscriptions récentes ── */}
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
              {recentStudents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-sm text-gray-400">Aucune inscription récente.</td>
                </tr>
              ) : recentStudents.map(s => (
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
