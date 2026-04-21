import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Important pour naviguer vers DetailCours
import { Search, Plus, BookOpen, Layers, Pencil, Trash2, X, Loader2, CheckCircle, XCircle, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionHeader, Badge, Avatar, DeleteModal, EmptyState, TypeIcon } from '../AdminSharedUI';

export default function AdminCourses({ 
  courses = [], 
  modulesSample = [], 
  onAddCourse, 
  onUpdateCourse, 
  onDeleteCourse, 
  onUpdateStatus, 
  isLoading, 
  error 
}) {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('Toutes catégories');
  const [filterStatus, setFilterStatus] = useState('Tous statuts');
  
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [expandedCourse, setExpandedCourse] = useState(null);

  // État local pour le formulaire du modal (Simple et efficace)
  const [formData, setFormData] = useState({ titre: '', categorie: 'Tajwid', niveau: 'Débutant', enseignant: '', prix: 0, statut: false });

  // --- LOGIQUE DE FILTRAGE ---
  const filtered = courses.filter(c => {
    const matchesSearch = c.titre.toLowerCase().includes(search.toLowerCase()) || c.enseignant.toLowerCase().includes(search.toLowerCase());
    const matchesCat = filterCategory === 'Toutes catégories' || c.categorie === filterCategory;
    const matchesStatut = filterStatus === 'Tous statuts' || 
                         (filterStatus === 'Publié' && (c.statut === 'approved' || c.statut === 'publié')) ||
                         (filterStatus === 'En attente' && c.statut === 'pending') ||
                         (filterStatus === 'Brouillon' && (c.statut === 'draft' || !c.statut));
    return matchesSearch && matchesCat && matchesStatut;
  });

  // --- ACTIONS ---
  const handleOpenModal = (course = null) => {
    if (course) {
      setEditItem(course);
      setFormData(course);
    } else {
      setEditItem(null);
      setFormData({ titre: '', categorie: 'Tajwid', niveau: 'Débutant', enseignant: 'Cheikh Mounir Ben Ali', prix: 0, statut: false });
    }
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (editItem) onUpdateCourse(formData);
    else onAddCourse(formData);
    setShowModal(false);
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
      <Loader2 size={48} className="text-emerald-600 animate-spin" />
      <p className="text-gray-500 font-medium">Chargement de Safoua Academy...</p>
    </div>
  );

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <SectionHeader
          title="Gestion des Cours"
          sub={`${courses.length} cours au total`}
          action={() => handleOpenModal()}
          actionLabel="Nouveau Cours"
          actionIcon={Plus}
        />

        {/* --- BARRE DE RECHERCHE ET FILTRES --- */}
        <div className="px-6 py-3 border-b border-gray-50 flex flex-wrap items-center gap-3 bg-gray-50/30">
          <div className="relative flex-1 min-w-48">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un cours ou un prof..." className="pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-sm w-full focus:ring-2 focus:ring-emerald-500/20 outline-none" />
          </div>
          <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="px-3 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 outline-none">
            <option>Toutes catégories</option>
            {['Tajwid', 'Fiqh', 'Sira', 'Tafsir', 'Langue', 'Aqida'].map(cat => <option key={cat}>{cat}</option>)}
          </select>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 outline-none">
            <option>Tous statuts</option>
            <option>Publié</option>
            <option>En attente</option>
            <option>Brouillon</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-6 py-4 font-semibold text-xs uppercase text-left">Cours</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase text-left">Enseignant</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase text-left">Prix</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase text-left">Statut</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(cours => (
                <React.Fragment key={cours.id}>
                  <tr className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm ${cours.statut === 'approved' ? 'bg-emerald-600' : 'bg-gray-400'}`}>
                          <BookOpen className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{cours.titre}</p>
                          <p className="text-xs text-gray-400">{cours.categorie} · {cours.niveau}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Avatar name={cours.enseignant} size="sm" />
                        <span className="text-gray-700 font-medium">{cours.enseignant}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-800">{cours.prix === 0 ? <Badge color="green">Gratuit</Badge> : `${cours.prix} DT`}</td>
                    <td className="px-6 py-4">
                      {cours.statut === 'pending' ? (
                        <Badge color="amber">À Valider</Badge>
                      ) : (
                        <Badge color={cours.statut === 'approved' ? 'green' : 'gray'}>
                          {cours.statut === 'approved' ? 'En ligne' : 'Brouillon'}
                        </Badge>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* BOUTON APERÇU COMPLET */}
                        <button onClick={() => navigate(`/course/${cours.id}?mode=admin`)} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition border border-emerald-100" title="Voir la page cours">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => setExpandedCourse(expandedCourse === cours.id ? null : cours.id)} className="p-2 text-sky-600 hover:bg-sky-50 rounded-xl transition border border-sky-100" title="Modules">
                          <Layers className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleOpenModal(cours)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-xl transition border border-gray-100">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDeleteTarget(cours)} className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition border border-red-100">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* --- SECTION EXPANDED : APPROBATION --- */}
                  {expandedCourse === cours.id && (
                    <tr>
                      <td colSpan={5} className="bg-gray-50/80 px-6 py-4 border-l-4 border-emerald-500">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                          <div>
                            <p className="text-xs font-bold text-gray-500 uppercase">Vérification Rapide</p>
                            <p className="text-sm text-gray-600">Modules détectés : {modulesSample.length}. Statut actuel : <strong>{cours.statut}</strong></p>
                          </div>
                          
                          {cours.statut === 'pending' && (
                            <div className="flex gap-2">
                              <button onClick={() => { onUpdateStatus(cours.id, 'rejected'); setExpandedCourse(null); toast.error("Cours refusé"); }} className="flex items-center gap-2 px-4 py-2 bg-white text-red-600 border border-red-200 rounded-xl text-xs font-bold hover:bg-red-50 transition">
                                <XCircle className="w-4 h-4" /> Refuser
                              </button>
                              <button onClick={() => { onUpdateStatus(cours.id, 'approved'); setExpandedCourse(null); toast.success("Cours publié !"); }} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 shadow-md transition">
                                <CheckCircle className="w-4 h-4" /> Approuver le contenu
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <EmptyState icon={BookOpen} title="Aucun résultat" sub="Essayez d'autres filtres." />}
        </div>
      </div>

      {/* --- MODAL DE SUPPRESSION --- */}
      {deleteTarget && (
        <DeleteModal 
          item={deleteTarget} 
          label={deleteTarget.titre} 
          onConfirm={() => { onDeleteCourse(deleteTarget.id); setDeleteTarget(null); }} 
          onClose={() => setDeleteTarget(null)} 
        />
      )}

      {/* --- MODAL AJOUT/MODIF (CONTROLÉ) --- */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-lg font-bold text-gray-900">{editItem ? 'Modifier le cours' : 'Créer un nouveau cours'}</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-200 rounded-full transition"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs font-bold text-gray-500 uppercase">Titre du cours</label>
                  <input value={formData.titre} onChange={e => setFormData({...formData, titre: e.target.value})} className="mt-1 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Catégorie</label>
                  <select value={formData.categorie} onChange={e => setFormData({...formData, categorie: e.target.value})} className="mt-1 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none">
                    {['Tajwid', 'Fiqh', 'Sira', 'Tafsir', 'Langue', 'Aqida'].map(cat => <option key={cat}>{cat}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Prix (DT)</label>
                  <input type="number" value={formData.prix} onChange={e => setFormData({...formData, prix: Number(e.target.value)})} className="mt-1 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none" />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button onClick={() => setShowModal(false)} className="px-5 py-2 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition">Annuler</button>
                <button onClick={handleSubmit} className="px-6 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition shadow-lg">
                  {editItem ? 'Enregistrer les modifications' : 'Créer le cours'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}