import React, { useState } from 'react';
import { Search, Plus, Trash2, Pencil, X, Users, Award } from 'lucide-react';
import { SectionHeader, Badge, Avatar, DeleteModal, EmptyState } from '../AdminSharedUI';

export default function AdminStudents({ students = [], courses = [], onAddStudent, onUpdateStudent, onDeleteStudent }) {
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const filtered = students.filter(s =>
    s.nom.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto">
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
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Cours</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Progression</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Certificat</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Inscrit le</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Statut</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(s => (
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
                  <td className="px-6 py-4 text-gray-600">{s.cours}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                        <div className={`h-full rounded-full ${s.progression === 100 ? 'bg-emerald-600' : 'bg-emerald-400'}`} style={{ width: `${s.progression}%` }} />
                      </div>
                      <span className="text-xs font-bold text-gray-700">{s.progression}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {s.certificat
                      ? <span className="inline-flex items-center gap-1 text-emerald-700 text-xs font-semibold"><Award className="w-3.5 h-3.5" /> Délivré</span>
                      : <span className="text-gray-400 text-xs">—</span>
                    }
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-xs">{s.inscrit}</td>
                  <td className="px-6 py-4"><Badge color={s.statut ? 'green' : 'gray'}>{s.statut ? 'Actif' : 'En pause'}</Badge></td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button onClick={() => { setEditItem(s); setShowModal(true); }} className="p-2 text-gray-600 hover:bg-gray-100 rounded-xl transition border border-gray-100"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteTarget(s)} className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition border border-red-100"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <EmptyState icon={Users} title="Aucun étudiant trouvé" sub="Modifiez votre recherche." />}
        </div>
      </div>
      {deleteTarget && (
        <DeleteModal 
          item={deleteTarget} 
          label={deleteTarget.nom} 
          onConfirm={() => {
            if (onDeleteStudent) onDeleteStudent(deleteTarget.id);
            setDeleteTarget(null);
          }} 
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
