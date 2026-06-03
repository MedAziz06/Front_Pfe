import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Plus, Trash2, Pencil, X, Users, Award, BookOpen, CheckSquare, Clock } from 'lucide-react';
import { SectionHeader, Badge, Avatar, DeleteModal, EmptyState } from '../AdminSharedUI';

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color = 'emerald' }) {
  const colors = {
    emerald: { bg: 'bg-emerald-50', icon: 'text-emerald-600', ring: 'ring-emerald-100' },
    blue:    { bg: 'bg-blue-50',    icon: 'text-blue-600',    ring: 'ring-blue-100' },
    violet:  { bg: 'bg-violet-50',  icon: 'text-violet-600',  ring: 'ring-violet-100' },
    amber:   { bg: 'bg-amber-50',   icon: 'text-amber-600',   ring: 'ring-amber-100' },
  };
  const c = colors[color] || colors.emerald;
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl ${c.bg} ring-1 ${c.ring} flex items-center justify-center flex-shrink-0`}>
        <Icon className={`w-5 h-5 ${c.icon}`} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide truncate">{label}</p>
        <p className="text-2xl font-extrabold text-gray-900 leading-tight">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5 truncate">{sub}</p>}
      </div>
    </div>
  );
}

// ── Format time helper ────────────────────────────────────────────────────────
function formatTime(seconds) {
  if (!seconds || seconds === 0) return '0 min';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}min`;
  return `${m} min`;
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function AdminStudents({ students = [], courses = [], onAddStudent, onUpdateStudent, onDeleteStudent }) {
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);

  // Stats state
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const { data } = await axios.get('/api/admin/students/stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(data);
      } catch (err) {
        console.error('Erreur stats étudiants:', err);
      } finally {
        setStatsLoading(false);
      }
    };
    fetchStats();
  }, []);

  const filtered = students.filter(s =>
    (s.nom?.toLowerCase() || '').includes(search.toLowerCase()) ||
    (s.email?.toLowerCase() || '').includes(search.toLowerCase())
  );

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto space-y-6">

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statsLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 h-24 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gray-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-gray-100 rounded w-2/3" />
                  <div className="h-6 bg-gray-100 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))
        ) : (
          <>
            <StatCard
              icon={BookOpen}
              label="Cours inscrits"
              value={stats?.totalEnrolled ?? '—'}
              sub="Total des inscriptions"
              color="emerald"
            />
            <StatCard
              icon={CheckSquare}
              label="Leçons complétées"
              value={stats ? `${stats.totalCompletedLessons} / ${stats.totalLessons}` : '—'}
              sub={stats && stats.totalLessons > 0
                ? `${Math.round((stats.totalCompletedLessons / stats.totalLessons) * 100)}% du contenu couvert`
                : 'Aucune leçon'}
              color="blue"
            />
            <StatCard
              icon={Clock}
              label="Temps total d'apprentissage"
              value={stats ? formatTime(stats.totalTimeSpent) : '—'}
              sub="Cumulé sur tous les étudiants"
              color="violet"
            />
          </>
        )}
      </div>

      {/* ── Table Card ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <SectionHeader 
          title="Gestion des Étudiants" 
          sub={`${students.length} étudiants inscrits`} 
          action={() => setShowModal(true)} 
          actionLabel="Inscrire un étudiant" 
          actionIcon={Plus} 
        />
        <div className="px-6 py-3 border-b border-gray-50 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un étudiant..." className="pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-sm w-full focus:outline-none" />
          </div>
          <select className="px-3 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 focus:outline-none">
            <option>Tous les cours</option>
            {courses.map(c => <option key={c.id}>{c.titre}</option>)}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Étudiant</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-center">Cours Inscrits</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-center">Leçons Complétées</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Temps Passé</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Date de création</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(s => {
                const perc = s.totalLecons > 0 ? Math.round((s.totalLeconsCompletees / s.totalLecons) * 100) : 0;
                return (
                <tr key={s.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={s.nom} />
                      <div>
                        <p className="font-bold text-gray-900">{s.nom}</p>
                        <p className="text-xs text-gray-400">{s.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="font-bold text-gray-700 bg-gray-100 px-3 py-1 rounded-full text-xs">
                      {s.totalCoursInscrits} cours
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1 items-center justify-center">
                      <span className="text-xs font-bold text-gray-700">{s.totalLeconsCompletees} / {s.totalLecons}</span>
                      <div className="w-20 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                        <div className={`h-full rounded-full ${perc === 100 ? 'bg-emerald-600' : 'bg-emerald-400'}`} style={{ width: `${perc}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 text-gray-600 font-semibold text-sm">
                      <Clock className="w-4 h-4 text-gray-400" />
                      {formatTime(s.totalTimeSpent)}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-xs">{s.inscrit}</td>
                </tr>
              )})}
            </tbody>
          </table>
          {filtered.length === 0 && <EmptyState icon={Users} title="Aucun étudiant trouvé" sub="Modifiez votre recherche." />}
        </div>
      </div>

      {/* ── Modals ── */}
      {deleteTarget && (
        <DeleteModal 
          item={deleteTarget} 
          label={deleteTarget.nom} 
          onConfirm={() => { if (onDeleteStudent) onDeleteStudent(deleteTarget.id); setDeleteTarget(null); }} 
          onClose={() => setDeleteTarget(null)} 
        />
      )}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">{editItem ? "Modifier l'étudiant" : "Inscrire un étudiant"}</h3>
              <button onClick={() => { setShowModal(false); setEditItem(null); }} className="p-2 hover:bg-gray-100 rounded-xl"><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="p-6 space-y-4">
              <label className="block"><span className="text-sm font-semibold text-gray-700">Nom complet</span>
                <input defaultValue={editItem?.nom || ''} className="mt-1.5 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none" placeholder="Ex: Ahmed Ben Salah" /></label>
              <label className="block"><span className="text-sm font-semibold text-gray-700">Email</span>
                <input defaultValue={editItem?.email || ''} type="email" className="mt-1.5 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none" placeholder="exemple@email.com" /></label>
              <label className="block"><span className="text-sm font-semibold text-gray-700">Cours</span>
                <select className="mt-1.5 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none">
                  {courses.map(c => <option key={c.id}>{c.titre}</option>)}
                </select></label>
              <div className="flex justify-end gap-3 pt-2">
                <button onClick={() => { setShowModal(false); setEditItem(null); }} className="px-5 py-2.5 rounded-xl border border-gray-200 font-semibold text-gray-600 hover:bg-gray-50">Annuler</button>
                <button onClick={() => { 
                  if (editItem && onUpdateStudent) onUpdateStudent(editItem);
                  else if (!editItem && onAddStudent) onAddStudent({});
                  setShowModal(false); 
                  setEditItem(null); 
                }} className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold">{editItem ? 'Sauvegarder' : 'Inscrire'}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
