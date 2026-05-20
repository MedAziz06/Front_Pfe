import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Search, Plus, BookOpen, Layers, Pencil, Trash2, X, Loader2,
  CheckCircle, XCircle, Eye, Clock, Video, FileText, Headphones,
  MessageSquare, Send, ChevronRight, AlertCircle, BookMarked, Settings
} from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionHeader, Badge, Avatar, DeleteModal, EmptyState } from '../AdminSharedUI';

/* ── Icône type de contenu ── */
const TypeIcon = ({ type }) => {
  if (type === 'Vidéo') return <Video className="w-3.5 h-3.5 text-blue-500" />;
  if (type === 'PDF')   return <FileText className="w-3.5 h-3.5 text-red-500" />;
  if (type === 'Audio') return <Headphones className="w-3.5 h-3.5 text-purple-500" />;
  return <Layers className="w-3.5 h-3.5 text-gray-400" />;
};

/* ── Modal de révision d'un cours pending ── */
function ReviewModal({ course, onClose, onApprove, onReject, onAddRemarque }) {
  const navigate = useNavigate();
  const [remarqueText, setRemarqueText] = useState('');
  const [sendingRemarque, setSendingRemarque] = useState(false);
  const [localRemarques, setLocalRemarques] = useState(course.remarques || []);
  const [approving, setApproving] = useState(false);
  const [rejecting, setRejecting] = useState(false);

  const handleSendRemarque = async () => {
    if (!remarqueText.trim()) return;
    setSendingRemarque(true);
    try {
      const result = await onAddRemarque(course._id, remarqueText.trim());
      if (result?.remarques) setLocalRemarques(result.remarques);
      setRemarqueText('');
      toast.success('Remarque envoyée à l\'enseignant !');
    } catch {
      toast.error('Erreur lors de l\'envoi de la remarque');
    } finally {
      setSendingRemarque(false);
    }
  };

  const handleApprove = async () => {
    setApproving(true);
    await onApprove(course._id);
    setApproving(false);
    onClose();
  };

  const handleReject = async () => {
    setRejecting(true);
    await onReject(course._id);
    setRejecting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/70 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-amber-100 uppercase tracking-wider">Demande de publication</p>
            <h2 className="text-white font-bold text-lg leading-tight truncate max-w-md">{course.titre}</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-6 space-y-6">
          {/* Infos cours */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Enseignant', value: course.enseignant || 'Non assigné' },
              { label: 'Catégorie', value: course.categorie },
              { label: 'Niveau', value: course.niveau },
              { label: 'Prix', value: course.prix === 0 ? 'Gratuit' : `${course.prix} DT` },
            ].map(({ label, value }) => (
              <div key={label} className="bg-gray-50 rounded-xl px-4 py-3">
                <p className="text-xs text-gray-400 font-semibold uppercase">{label}</p>
                <p className="text-sm font-bold text-gray-800 mt-0.5">{value}</p>
              </div>
            ))}
          </div>

          {/* Description */}
          {course.description && (
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-xs text-gray-400 font-semibold uppercase mb-1">Description</p>
              <p className="text-sm text-gray-700 leading-relaxed line-clamp-3">{course.description}</p>
            </div>
          )}

          {/* Leçons */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-600" />
                Leçons ({course.lecons?.length || 0})
              </h3>
              <button
                onClick={() => navigate(`/course/${course._id}?mode=admin`)}
                className="flex items-center gap-1.5 text-xs text-emerald-600 hover:text-emerald-700 font-semibold bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition"
              >
                <Eye className="w-3.5 h-3.5" /> Voir page cours
              </button>
            </div>
            {course.lecons?.length > 0 ? (
              <div className="space-y-2">
                {course.lecons.map((l, idx) => (
                  <div key={l._id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 bg-gray-50 hover:bg-white hover:border-emerald-100 transition">
                    <span className="w-6 h-6 rounded-lg bg-gray-200 text-gray-600 text-xs font-bold flex items-center justify-center flex-shrink-0">{idx + 1}</span>
                    <TypeIcon type={l.typeContenu} />
                    <span className="text-sm text-gray-800 font-medium flex-1 truncate">{l.titre}</span>
                    {l.hasQuiz && (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-purple-600 bg-purple-50 border border-purple-100 px-2 py-0.5 rounded-full">
                        <AlertCircle className="w-3 h-3" /> Quiz ({l.nbQuestions} Q)
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center py-4">Aucune leçon</p>
            )}
          </div>

          {/* Remarques existantes */}
          {localRemarques.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2 mb-3">
                <MessageSquare className="w-4 h-4 text-amber-500" />
                Remarques précédentes ({localRemarques.length})
              </h3>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {localRemarques.map((r, i) => (
                  <div key={i} className="bg-amber-50 border-l-4 border-amber-400 rounded-r-xl p-3">
                    <p className="text-sm text-gray-700">{r.texte}</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(r.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Ajouter remarque */}
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
            <h3 className="text-sm font-bold text-blue-800 flex items-center gap-2 mb-3">
              <Send className="w-4 h-4" /> Ajouter une remarque pour l'enseignant
            </h3>
            <textarea
              value={remarqueText}
              onChange={e => setRemarqueText(e.target.value)}
              placeholder="Ex: Veuillez améliorer la qualité audio des leçons 2 et 3..."
              rows={3}
              className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
            />
            <button
              onClick={handleSendRemarque}
              disabled={!remarqueText.trim() || sendingRemarque}
              className="mt-2 flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition disabled:opacity-40"
            >
              {sendingRemarque ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Envoyer la remarque
            </button>
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/80 flex flex-col sm:flex-row gap-3 justify-end">
          <button onClick={onClose} className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-100 transition">
            Fermer
          </button>
          <button
            onClick={handleReject}
            disabled={rejecting}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-red-50 border border-red-200 text-red-700 font-bold rounded-xl text-sm hover:bg-red-100 transition disabled:opacity-50"
          >
            {rejecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
            Refuser le cours
          </button>
          <button
            onClick={handleApprove}
            disabled={approving}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm shadow-md transition disabled:opacity-50"
          >
            {approving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
            Approuver &amp; Publier
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Composant principal ── */
export default function AdminCourses({
  courses = [],
  modulesSample = [],
  onAddCourse,
  onUpdateCourse,
  onDeleteCourse,
  onUpdateStatus,
  onAddRemarque,
  isLoading,
  error
}) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('tous');
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('Toutes catégories');
  const [filterStatus, setFilterStatus] = useState('Tous statuts');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [reviewCourse, setReviewCourse] = useState(null);
  const [formData, setFormData] = useState({ titre: '', categorie: 'Tajwid', niveau: 'Débutant', enseignant: '', prix: 0 });

  // --- Gestion des Catégories ---
  const [categoriesList, setCategoriesList] = useState([]);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isCategoryLoading, setIsCategoryLoading] = useState(false);

  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get('/api/categories/admin', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCategoriesList(data);
    } catch (err) {
      console.error("Erreur chargement catégories", err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    setIsCategoryLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/categories', { nom: newCategoryName.trim() }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNewCategoryName('');
      toast.success('Catégorie ajoutée');
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de l\'ajout');
    } finally {
      setIsCategoryLoading(false);
    }
  };

  const handleToggleCategory = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`/api/categories/${id}/toggle`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchCategories();
    } catch (err) {
      toast.error('Erreur lors du changement de statut');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette catégorie ?")) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/categories/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Catégorie supprimée');
      fetchCategories();
    } catch (err) {
      toast.error('Erreur lors de la suppression');
    }
  };


  const pendingCourses = courses.filter(c => c.statut === 'pending');

  const filtered = courses.filter(c => {
    const matchSearch = c.titre?.toLowerCase().includes(search.toLowerCase()) || c.enseignant?.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCategory === 'Toutes catégories' || c.categorie === filterCategory;
    const matchStatus = filterStatus === 'Tous statuts' ||
      (filterStatus === 'Publié' && (c.statut === 'approved' || c.statut === 'publié')) ||
      (filterStatus === 'En attente' && c.statut === 'pending') ||
      (filterStatus === 'Brouillon' && (c.statut === 'draft' || c.statut === 'brouillon' || !c.statut)) ||
      (filterStatus === 'Refusé' && c.statut === 'rejected');
    return matchSearch && matchCat && matchStatus;
  });

  const handleOpenModal = (course) => {
    if (course) { 
      setEditItem(course); 
      setFormData(course); 
      setShowModal(true);
    }
  };

  const handleSubmit = () => {
    if (editItem) onUpdateCourse(formData);
    setShowModal(false);
  };

  const handleApprove = async (id) => {
    await onUpdateStatus(id, 'approved');
    toast.success('✅ Cours approuvé et publié !');
  };

  const handleReject = async (id) => {
    await onUpdateStatus(id, 'rejected');
    toast.error('Cours refusé.');
  };

  const statusBadge = (statut) => {
    if (statut === 'pending') return <Badge color="amber">À Valider</Badge>;
    if (statut === 'approved' || statut === 'publié') return <Badge color="green">En ligne</Badge>;
    if (statut === 'rejected') return <Badge color="red">Refusé</Badge>;
    return <Badge color="gray">Brouillon</Badge>;
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
      <Loader2 size={48} className="text-emerald-600 animate-spin" />
      <p className="text-gray-500 font-medium">Chargement des cours...</p>
    </div>
  );

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto space-y-6">

      {/* ── Modal révision cours pending ── */}
      {reviewCourse && (
        <ReviewModal
          course={reviewCourse}
          onClose={() => setReviewCourse(null)}
          onApprove={handleApprove}
          onReject={handleReject}
          onAddRemarque={onAddRemarque}
        />
      )}

      {/* ── Section Demandes en attente ── */}
      {pendingCourses.length > 0 && (
        <div className="bg-white rounded-2xl border border-amber-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center">
                <BookMarked className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-amber-900">Demandes de publication</h2>
                <p className="text-xs text-amber-600">{pendingCourses.length} cours en attente de validation</p>
              </div>
            </div>
            <span className="flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-100 border border-amber-200 px-3 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              {pendingCourses.length} en attente
            </span>
          </div>
          <div className="divide-y divide-amber-50">
            {pendingCourses.map(c => (
              <div key={c.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-amber-50/40 transition">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{c.titre}</p>
                    <p className="text-xs text-gray-400">{c.enseignant} · {c.categorie} · {c.niveau}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => navigate(`/course/${c.id}?mode=admin`)}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-xl hover:bg-emerald-100 transition"
                  >
                    <Eye className="w-3.5 h-3.5" /> Page cours
                  </button>
                  <button
                    onClick={() => setReviewCourse({ ...c, _id: c.id })}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-amber-500 hover:bg-amber-600 rounded-xl shadow-sm transition"
                  >
                    <ChevronRight className="w-3.5 h-3.5" /> Examiner
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Table tous les cours ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <SectionHeader
          title="Gestion des Cours"
          sub={`${courses.length} cours au total`}
          action={() => setShowCategoryModal(true)}
          actionLabel="Gérer les Catégories"
          actionIcon={Settings}
        />

        {/* Filtres */}
        <div className="px-6 py-3 border-b border-gray-50 flex flex-wrap items-center gap-3 bg-gray-50/30">
          <div className="relative flex-1 min-w-48">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher..." className="pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-sm w-full focus:ring-2 focus:ring-emerald-500/20 outline-none" />
          </div>
          <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="px-3 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 outline-none">
            <option>Toutes catégories</option>
            {categoriesList.map(cat => <option key={cat._id}>{cat.nom}</option>)}
          </select>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 outline-none">
            <option>Tous statuts</option>
            <option>Publié</option>
            <option>En attente</option>
            <option>Brouillon</option>
            <option>Refusé</option>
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
                <tr key={cours.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm ${cours.statut === 'approved' || cours.statut === 'publié' ? 'bg-emerald-600' : cours.statut === 'pending' ? 'bg-amber-500' : 'bg-gray-400'}`}>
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
                  <td className="px-6 py-4">{statusBadge(cours.statut)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button onClick={() => navigate(`/course/${cours.id}?mode=admin`)} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition border border-emerald-100" title="Voir la page cours">
                        <Eye className="w-4 h-4" />
                      </button>
                      {cours.statut === 'pending' && (
                        <button onClick={() => setReviewCourse({ ...cours, _id: cours.id })} className="p-2 text-amber-600 hover:bg-amber-50 rounded-xl transition border border-amber-200" title="Examiner">
                          <Layers className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={() => handleOpenModal(cours)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-xl transition border border-gray-100">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => setDeleteTarget(cours)} className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition border border-red-100">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <EmptyState icon={BookOpen} title="Aucun résultat" sub="Essayez d'autres filtres." />}
        </div>
      </div>

      {/* Modal suppression */}
      {deleteTarget && (
        <DeleteModal
          item={deleteTarget}
          label={deleteTarget.titre}
          onConfirm={() => { onDeleteCourse(deleteTarget.id); setDeleteTarget(null); }}
          onClose={() => setDeleteTarget(null)}
        />
      )}

      {/* Modal ajout/modif */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-lg font-bold text-gray-900">Modifier le cours</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-200 rounded-full transition"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Titre du cours</label>
                <input value={formData.titre} onChange={e => setFormData({ ...formData, titre: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Catégorie</label>
                  <select value={formData.categorie} onChange={e => setFormData({ ...formData, categorie: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none">
                    {categoriesList.filter(c => c.active).map(cat => <option key={cat._id}>{cat.nom}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Prix (DT)</label>
                  <input type="number" value={formData.prix} onChange={e => setFormData({ ...formData, prix: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none" />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button onClick={() => setShowModal(false)} className="px-5 py-2 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition">Annuler</button>
                <button onClick={handleSubmit} className="px-6 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition shadow-lg">
                  Enregistrer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal gestion des catégories */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Settings className="w-5 h-5 text-gray-500" /> Gestion des Catégories
              </h3>
              <button onClick={() => setShowCategoryModal(false)} className="p-2 hover:bg-gray-200 rounded-full transition"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 flex flex-col flex-1 overflow-hidden">
              {/* Formulaire ajout */}
              <div className="flex gap-2 mb-6">
                <input 
                  value={newCategoryName} 
                  onChange={e => setNewCategoryName(e.target.value)} 
                  placeholder="Nouvelle catégorie..." 
                  className="flex-1 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none" 
                  onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
                />
                <button 
                  onClick={handleAddCategory} 
                  disabled={isCategoryLoading || !newCategoryName.trim()}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition shadow-sm disabled:opacity-50 flex items-center gap-2"
                >
                  {isCategoryLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  Ajouter
                </button>
              </div>

              {/* Liste des catégories */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-2">
                {categoriesList.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-4">Aucune catégorie existante</p>
                ) : (
                  categoriesList.map(cat => (
                    <div key={cat._id} className="flex items-center justify-between p-3 border border-gray-100 rounded-xl bg-white hover:bg-gray-50 transition">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${cat.active ? 'bg-green-500' : 'bg-red-500'}`}></div>
                        <span className={`text-sm font-semibold ${cat.active ? 'text-gray-800' : 'text-gray-400 line-through'}`}>{cat.nom}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleToggleCategory(cat._id)} 
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border ${cat.active ? 'bg-amber-50 text-amber-600 border-amber-100 hover:bg-amber-100' : 'bg-green-50 text-green-600 border-green-100 hover:bg-green-100'}`}
                        >
                          {cat.active ? 'Désactiver' : 'Activer'}
                        </button>
                        <button 
                          onClick={() => handleDeleteCategory(cat._id)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}