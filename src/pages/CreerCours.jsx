import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import axios from 'axios';
import { Trash2, GripVertical, CheckCircle2, AlertCircle, Clock, Eye, EyeOff, Save, Send, ChevronDown, ChevronUp, Plus, X, Video, FileText, Headphones, HelpCircle, ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { DndContext, closestCenter } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import FlashcardPlayer from '../components/FlashcardPlayer';
import { Sparkles, Pencil, Check } from 'lucide-react';
import { apiPath, assetUrl, stripApiBase } from '../services/api';
/* ─────────────────────────────────────────────
   STEPPER
───────────────────────────────────────────── */
const STEPS = [
  { id: 'infos', label: 'Informations', icon: '📋' },
  { id: 'programme', label: 'Programme', icon: '🎓' },
  { id: 'apercu', label: 'Aperçu', icon: '👁' },
  { id: 'publication', label: 'Publication', icon: '🚀' },
];

function Stepper({ current, completedSteps }) {
  return (
    <div className="w-full mb-8">
      <div className="flex items-center justify-between relative">
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200 z-0">
          <div
            className="h-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${(current / (STEPS.length - 1)) * 100}%` }}
          />
        </div>
        {STEPS.map((step, i) => {
          const done = completedSteps.includes(step.id);
          const active = i === current;
          return (
            <div key={step.id} className="flex flex-col items-center z-10">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300 ${
                done
                  ? 'bg-emerald-500 border-emerald-500 text-white shadow-emerald-200 shadow-md'
                  : active
                  ? 'bg-white border-emerald-500 text-emerald-600 shadow-emerald-100 shadow-lg scale-110'
                  : 'bg-white border-gray-200 text-gray-400'
              }`}>
                {done ? <CheckCircle2 size={18} /> : <span>{step.icon}</span>}
              </div>
              <span className={`mt-2 text-xs font-semibold hidden sm:block ${active ? 'text-emerald-600' : done ? 'text-emerald-500' : 'text-gray-400'}`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   AUTOSAVE BADGE
───────────────────────────────────────────── */
function AutosaveBadge({ lastSaved }) {
  if (!lastSaved) return null;
  return (
    <div className="flex items-center gap-1.5 text-xs text-gray-400 bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-full">
      <Save size={12} className="text-emerald-500" />
      <span>Sauvegardé à {lastSaved}</span>
    </div>
  );
}

/* ─────────────────────────────────────────────
   FIELD ERROR
───────────────────────────────────────────── */
function FieldError({ msg }) {
  if (!msg) return null;
  return (
    <div className="flex items-center gap-1 mt-1 text-xs text-red-500">
      <AlertCircle size={12} />
      <span>{msg}</span>
    </div>
  );
}

/* ─────────────────────────────────────────────
   CHAR COUNTER
───────────────────────────────────────────── */
function CharCounter({ value, min = 150, max = 600 }) {
  const count = value?.length || 0;
  const pct = Math.min((count / max) * 100, 100);
  const color = count < min ? 'text-orange-500' : count > max ? 'text-red-500' : 'text-emerald-500';
  return (
    <div className="flex items-center justify-between mt-1">
      <div className="h-1 flex-1 bg-gray-100 rounded-full mr-3 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${count < min ? 'bg-orange-400' : count > max ? 'bg-red-400' : 'bg-emerald-400'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`text-xs font-medium ${color}`}>{count} / {max}</span>
    </div>
  );
}

/* ─────────────────────────────────────────────
   MODAL DE CONFIRMATION
───────────────────────────────────────────── */
function ConfirmPublishModal({ cours, lecons, onConfirm, onCancel, loading }) {
  const totalVideos = lecons.reduce((s, l) => s + (l.videos?.length || 0), 0);
  const totalDuration = lecons.reduce((s, l) => s + l.videos?.reduce((a, v) => a + (Number(v.duree) || 0), 0), 0);
  const h = Math.floor(totalDuration / 60), m = totalDuration % 60;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-scale-in">
        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 p-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Send size={24} className="text-white" />
            </div>
            <div>
              <h3 className="text-white font-bold text-lg">Soumettre pour validation</h3>
              <p className="text-emerald-100 text-sm">Ce cours sera examiné par les administrateurs</p>
            </div>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="bg-gray-50 rounded-xl p-4 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Titre</span>
              <span className="font-semibold text-gray-800 text-right max-w-[200px] truncate">{cours.titre || '—'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Catégorie</span>
              <span className="font-semibold text-gray-800">{cours.categorie || '—'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Niveau</span>
              <span className="font-semibold text-gray-800">{cours.niveau}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Leçons</span>
              <span className="font-semibold text-gray-800">{lecons.length} leçon{lecons.length > 1 ? 's' : ''}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Vidéos</span>
              <span className="font-semibold text-gray-800">{totalVideos} vidéo{totalVideos > 1 ? 's' : ''}</span>
            </div>
            {totalDuration > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Durée totale</span>
                <span className="font-semibold text-gray-800">{h > 0 ? `${h}h ` : ''}{m}min</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Prix</span>
              <span className={`font-semibold ${cours.prix && Number(cours.prix) > 0 ? 'text-emerald-600' : 'text-gray-800'}`}>
                {cours.prix && Number(cours.prix) > 0 ? `${cours.prix} €` : 'Gratuit'}
              </span>
            </div>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-700">
            ⚠️ Après soumission, le cours sera en attente de validation. Vous pourrez encore le modifier depuis votre tableau de bord.
          </div>
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              disabled={loading}
              className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-50 transition"
            >
              Annuler
            </button>
            <button
              onClick={onConfirm}
              disabled={loading}
              className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 transition flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              {loading ? 'Publication...' : 'Confirmer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   VIDEO ITEM WITH THUMBNAIL
───────────────────────────────────────────── */
const SortableVideoItem = ({ v, leconId, handleVideoChange, handleDeleteVideo, errors }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: v.id });
  const canvasRef = useRef(null);
  const [thumb, setThumb] = useState(v.thumbnail || null);

  useEffect(() => {
    if (v.file instanceof File && !thumb) {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.crossOrigin = 'anonymous';
      const url = URL.createObjectURL(v.file);
      video.src = url;
      video.onloadeddata = () => {
        video.currentTime = 1;
      };
      video.onseeked = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 160;
        canvas.height = 90;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, 160, 90);
        setThumb(canvas.toDataURL('image/jpeg', 0.7));
        URL.revokeObjectURL(url);
      };
    }
  }, [v.file]);

  const style = { transform: CSS.Transform.toString(transform), transition };
  const titleError = errors?.[`video_${v.id}_titre`];

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-start gap-3 p-3 rounded-xl border bg-white shadow-sm transition-all group hover:shadow-md ${
        titleError ? 'border-red-300' : 'border-gray-200 hover:border-emerald-300'
      }`}
    >
      <div {...attributes} {...listeners} className="cursor-grab text-gray-300 hover:text-emerald-500 flex-shrink-0 touch-none pt-2">
        <GripVertical size={18} />
      </div>

      {/* Thumbnail */}
      <div className="flex-shrink-0 w-16 h-10 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 flex items-center justify-center">
        {thumb ? (
          <img src={thumb} alt="" className="w-full h-full object-cover" />
        ) : v.url ? (
          <Video size={18} className="text-gray-400" />
        ) : (
          <div className="flex items-center justify-center w-full h-full">
            <Loader2 size={14} className="animate-spin text-gray-400" />
          </div>
        )}
      </div>

      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div>
          <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wider">Titre *</label>
          <input
            type="text"
            value={v.titre || ''}
            onChange={(e) => handleVideoChange(leconId, v.id, 'titre', e.target.value)}
            placeholder="Ex: Introduction..."
            className={`w-full text-xs rounded-lg border px-3 py-2 transition-colors ${
              titleError
                ? 'border-red-300 bg-red-50 focus:ring-red-400 focus:border-red-400'
                : 'border-gray-200 bg-gray-50/50 focus:bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500'
            }`}
          />
          {titleError && <p className="text-[10px] text-red-500 mt-0.5">{titleError}</p>}
        </div>
        <div>
          <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wider">Durée (min)</label>
          <div className="relative">
            <input
              type="number"
              min="0"
              value={v.duree || ''}
              onChange={(e) => handleVideoChange(leconId, v.id, 'duree', e.target.value)}
              placeholder="Auto"
              className="w-full text-xs rounded-lg border border-gray-200 px-3 py-2 bg-gray-50/50 focus:bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
            />
            {v.duree && <Clock size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500" />}
          </div>
        </div>
      </div>

      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => { e.stopPropagation(); handleDeleteVideo(leconId, v.id); }}
        className="flex-shrink-0 w-8 h-8 rounded-full bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition-colors flex items-center justify-center mt-1"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
};

/* ─────────────────────────────────────────────
   UPLOAD PROGRESS BAR (simulated)
───────────────────────────────────────────── */
function UploadProgress({ progress }) {
  if (progress === null) return null;
  return (
    <div className="mt-3 space-y-1">
      <div className="flex justify-between text-xs text-gray-500">
        <span>Envoi en cours...</span>
        <span>{progress}%</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   SECTION CARD
───────────────────────────────────────────── */
function SectionCard({ children, className = '' }) {
  return (
    <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden ${className}`}>
      {children}
    </div>
  );
}

function SectionHeader({ number, title, subtitle, complete }) {
  return (
    <div className="flex items-center gap-4 p-6 border-b border-gray-50">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold transition-colors ${
        complete ? 'bg-emerald-500 text-white' : 'bg-gray-100 text-gray-500'
      }`}>
        {complete ? <CheckCircle2 size={18} /> : number}
      </div>
      <div>
        <h3 className="text-base font-bold text-gray-800">{title}</h3>
        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────── */
export default function CreerCours() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [reviewMode, setReviewMode] = useState(false);
// ── Flashcards par leçon ──
const [flashcardsMap, setFlashcardsMap]         = useState({}); // { leconId: { cartes: [] } }
const [flashEditMap, setFlashEditMap]           = useState({}); // { leconId: bool }
const [flashLoadingMap, setFlashLoadingMap]     = useState({}); // { leconId: bool }
const [flashSavingMap, setFlashSavingMap]       = useState({}); // { leconId: bool }
const [flashPreviewMap, setFlashPreviewMap]     = useState({}); // { leconId: bool }
const [flashCreatingMap, setFlashCreatingMap]   = useState({}); // { leconId: bool } – création manuelle

const generateFlashcards = async (leconId) => {
  // leconId doit être un vrai _id MongoDB (mode édition seulement)
  if (!leconId || typeof leconId !== 'string' || leconId.length !== 24) {
    toast.error('Sauvegardez le cours d\'abord pour générer des flashcards.');
    return;
  }
  setFlashLoadingMap(prev => ({ ...prev, [leconId]: true }));
  try {
    const token = localStorage.getItem('token');
    const res = await axios.post(
      apiPath(`/ai/flashcards/generate/${leconId}`),
      { nombreCartes: 8 },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setFlashcardsMap(prev => ({ ...prev, [leconId]: res.data.flashcard }));
    toast.success(`✅ ${res.data.flashcard.cartes.length} flashcards générées !`);
  } catch (err) {
    const msg = err?.response?.data?.message || 'Erreur génération';
    toast.error(msg);
  } finally {
    setFlashLoadingMap(prev => ({ ...prev, [leconId]: false }));
  }
};

const saveFlashcards = async (leconId) => {
  const data = flashcardsMap[leconId];
  if (!data?.cartes?.length) return;
  setFlashSavingMap(prev => ({ ...prev, [leconId]: true }));
  try {
    const token = localStorage.getItem('token');
    const res = await axios.put(
      apiPath(`/ai/flashcards/update/${leconId}`),
      { cartes: data.cartes },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setFlashcardsMap(prev => ({ ...prev, [leconId]: res.data.flashcard }));
    setFlashEditMap(prev => ({ ...prev, [leconId]: false }));
    toast.success('Flashcards sauvegardées !');
  } catch (err) {
    toast.error('Erreur sauvegarde flashcards');
  } finally {
    setFlashSavingMap(prev => ({ ...prev, [leconId]: false }));
  }
};

const updateCarte = (leconId, carteIndex, field, value) => {
  setFlashcardsMap(prev => {
    const fc = prev[leconId];
    if (!fc) return prev;
    const cartes = fc.cartes.map((c, i) =>
      i === carteIndex ? { ...c, [field]: value } : c
    );
    return { ...prev, [leconId]: { ...fc, cartes } };
  });
};

const addCarte = (leconId) => {
  setFlashcardsMap(prev => {
    const fc = prev[leconId] || { cartes: [] };
    return {
      ...prev,
      [leconId]: {
        ...fc,
        cartes: [...fc.cartes, { question: '', reponse: '', ordre: fc.cartes.length }]
      }
    };
  });
};

const deleteCarte = (leconId, carteIndex) => {
  setFlashcardsMap(prev => {
    const fc = prev[leconId];
    if (!fc) return prev;
    return {
      ...prev,
      [leconId]: { ...fc, cartes: fc.cartes.filter((_, i) => i !== carteIndex) }
    };
  });
};
  const [cours, setCours] = useState({
    titre: '',
    description: '',
    niveau: 'Débutant',
    categorie: '',
    langue: 'Français',
    prix: '',
    objectifs: [],
    prerequis: [],
  });

  const [categoriesList, setCategoriesList] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(apiPath('/categories'));
        setCategoriesList(res.data);
      } catch (err) {
        console.error("Erreur lors de la récupération des catégories:", err);
      }
    };
    fetchCategories();
  }, []);

  const [imageCours, setImageCours] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [lecons, setLecons] = useState([
    { id: 1, titre: '', videos: [], pdf: null, audio: null, collapsed: false, hasQuiz: false, quiz: { titre: '', description: '', questions: [] } },
  ]);

  /* ── Autosave ── */
  useEffect(() => {
    const timer = setInterval(() => {
      try {
        localStorage.setItem('cours_draft', JSON.stringify({ cours, lecons: lecons.map(l => ({ ...l, videos: l.videos.map(v => ({ ...v, file: undefined })) })) }));
        const now = new Date();
        setLastSaved(`${now.getHours()}h${String(now.getMinutes()).padStart(2, '0')}`);
      } catch {}
    }, 30000);
    return () => clearInterval(timer);
  }, [cours, lecons]);

  /* ── Restore draft on mount ── */
  useEffect(() => {
    if (!isEditMode) {
      const draft = localStorage.getItem('cours_draft');
      if (draft) {
        try {
          const parsed = JSON.parse(draft);
          if (parsed.cours?.titre) {
            toast(
              (t) => (
                <div className="flex items-center gap-3">
                  <span className="text-sm">Brouillon récupéré. Voulez-vous le restaurer ?</span>
                  <button onClick={() => { setCours(parsed.cours); setLecons(parsed.lecons || []); toast.dismiss(t.id); }} className="px-3 py-1 bg-emerald-500 text-white rounded-lg text-xs font-bold">Restaurer</button>
                  <button onClick={() => { localStorage.removeItem('cours_draft'); toast.dismiss(t.id); }} className="px-2 py-1 text-gray-500 text-xs">Ignorer</button>
                </div>
              ),
              { duration: 8000 }
            );
          }
        } catch {}
      }
    }
  }, []);

  /* ── Fetch course in edit mode ── */
  useEffect(() => {
    if (!isEditMode) return;
    const fetchCourse = async () => {
      try {
        const safeId = id.replace(/[^a-fA-F0-9]/g, '');
        const token = (localStorage.getItem('token') || '').trim();
        const res = await axios.get(apiPath(`/courses/teacher/${safeId}`), {
          headers: { Authorization: token ? `Bearer ${token}` : '', Accept: 'application/json' },
        });
        const data = res.data;
        const course = data.course || data;
        setCours({
          titre: course.titre || '',
          description: course.description || '',
          niveau: course.niveau || 'Débutant',
          categorie: course.categorie || '',
          prix: course.prix || '',
          objectifs: course.objectifs || [],
          prerequis: course.prerequis || [],
        });
        if (course.imageCours) {
          setImagePreview(assetUrl(course.imageCours));
        }
        const leconsFromApi = Array.isArray(data.lecons) ? data.lecons : [];
        if (leconsFromApi.length) {
          setLecons(leconsFromApi.map((l) => ({
            id: l._id || Date.now(),
            titre: l.titre || '',
            videos: Array.isArray(l.videos) ? l.videos.map((v, idx) => {
              if (typeof v === 'string') return { id: Date.now() + idx, url: assetUrl(v), file: null, titre: `Vidéo ${idx + 1}`, duree: '' };
              if (typeof v === 'object' && v !== null) return { id: v.id || Date.now() + idx, url: assetUrl(v.url), file: null, titre: v.titre || `Vidéo ${idx + 1}`, duree: v.duree || '' };
              return null;
            }).filter(Boolean) : [],
            pdf: l.pdfPath ? assetUrl(l.pdfPath) : null,
            audio: l.audioPath ? assetUrl(l.audioPath) : null,
            collapsed: false,
            hasQuiz: !!l.hasQuiz,
            quiz: l.quiz ? {
              titre: l.quiz.titre || '',
              description: l.quiz.description || '',
              questions: (l.quiz.questions || []).map((q) => ({
                id: q._id || Date.now(),
                texte: q.texte || '',
                points: q.points ?? 1,
                reponses: (q.reponses || []).map((r) => ({ id: r._id || Date.now(), texte: r.texte || '', estCorrecte: !!r.estCorrecte })),
              })),
            } : { titre: '', description: '', questions: [] },
          })));
        }
      } catch (error) {
        toast.error("Impossible de charger le cours à modifier");
      }
    };
    fetchCourse();
  }, [id, isEditMode]);

  /* ── Charger les flashcards existantes en mode édition ── */
  useEffect(() => {
    if (!isEditMode) return;
    // On attend que les leçons soient chargées avec de vrais _id MongoDB
    const leconIds = lecons
      .map(l => l.id)
      .filter(lid => typeof lid === 'string' && /^[a-fA-F0-9]{24}$/.test(lid));
    if (leconIds.length === 0) return;

    const token = localStorage.getItem('token');
    const fetchAll = async () => {
      const results = await Promise.allSettled(
        leconIds.map(lid =>
          axios.get(apiPath(`/ai/flashcards/${lid}`), {
            headers: { Authorization: `Bearer ${token}` },
          })
        )
      );
      const newMap = {};
      leconIds.forEach((lid, i) => {
        const r = results[i];
        if (r.status === 'fulfilled' && r.value.data.exists) {
          newMap[lid] = r.value.data.flashcard;
        }
      });
      if (Object.keys(newMap).length > 0) {
        setFlashcardsMap(prev => ({ ...prev, ...newMap }));
      }
    };
    fetchAll();
  // On ne re-déclenche que quand lecons change (IDs réels disponibles)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lecons.map(l => l.id).join(',')]);

  /* ── Field validators ── */
  const validateField = (name, value) => {
    let err = '';
    if (name === 'titre' && !value?.trim()) err = 'Le titre est requis';
    if (name === 'description' && !value?.trim()) err = 'La description est requise';
    if (name === 'categorie' && !value?.trim()) err = 'La catégorie est requise';
    setFieldErrors(prev => ({ ...prev, [name]: err }));
  };

  const handleCoursChange = (e) => {
    const { name, value } = e.target;
    setCours(prev => ({ ...prev, [name]: value }));
  };

  const handleCoursBlur = (e) => {
    validateField(e.target.name, e.target.value);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageCours(file);
    setImagePreview(URL.createObjectURL(file));
  };

  /* ── Leçons ── */
  const ajouterLecon = () => {
    setLecons(prev => [...prev, { id: Date.now(), titre: '', videos: [], pdf: null, audio: null, collapsed: false, hasQuiz: false, quiz: { titre: '', description: '', questions: [] } }]);
  };

  const supprimerLecon = (id) => {
    setLecons(prev => prev.filter(l => l.id !== id));
  };

  const handleLeconChange = (id, field, value) => {
    setLecons(prev => prev.map(l => l.id === id ? { ...l, [field]: value } : l));
  };

  const toggleCollapse = (id) => {
    setLecons(prev => prev.map(l => l.id === id ? { ...l, collapsed: !l.collapsed } : l));
  };

  const handleAddVideo = (id, files) => {
    Array.from(files || []).forEach((file, idx) => {
      const videoId = Date.now() + idx;
      setLecons(prev => prev.map(l => l.id === id ? { ...l, videos: [...(l.videos || []), { id: videoId, file, url: null, titre: file.name.replace(/\.[^.]+$/, ''), duree: '' }] } : l));

      const videoEl = document.createElement('video');
      videoEl.preload = 'metadata';
      videoEl.onloadedmetadata = () => {
        URL.revokeObjectURL(videoEl.src);
        const dur = Math.round(videoEl.duration / 60);
        setLecons(prev => prev.map(l => l.id === id ? { ...l, videos: l.videos.map(v => v.id === videoId ? { ...v, duree: String(dur) } : v) } : l));
      };
      videoEl.src = URL.createObjectURL(file);
    });
  };

  const handleDragEndVideo = (event, lessonId) => {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      setLecons(prev => prev.map(l => {
        if (l.id !== lessonId) return l;
        const oldIdx = l.videos.findIndex(v => v.id === active.id);
        const newIdx = l.videos.findIndex(v => v.id === over.id);
        return { ...l, videos: arrayMove(l.videos, oldIdx, newIdx) };
      }));
    }
  };

  const handleDeleteVideo = (lessonId, videoId) => {
    setLecons(prev => prev.map(l => l.id === lessonId ? { ...l, videos: l.videos.filter(v => v.id !== videoId) } : l));
  };

  const handleVideoChange = (lessonId, videoId, field, value) => {
    setLecons(prev => prev.map(l => l.id === lessonId ? { ...l, videos: l.videos.map(v => v.id === videoId ? { ...v, [field]: value } : v) } : l));
    if (field === 'titre') {
      setFieldErrors(prev => ({ ...prev, [`video_${videoId}_titre`]: value?.trim() ? '' : 'Titre requis' }));
    }
  };

  const calculerDureeTotale = (videos) => {
    if (!videos?.length) return '0 min';
    const total = videos.reduce((s, v) => s + (Number(v.duree) || 0), 0);
    const h = Math.floor(total / 60), m = total % 60;
    return h > 0 ? `${h}h ${m}min` : `${total} min`;
  };

  const handlePdfChange = (id, file) => setLecons(prev => prev.map(l => l.id === id ? { ...l, pdf: file } : l));
  const handleAudioChange = (id, file) => setLecons(prev => prev.map(l => l.id === id ? { ...l, audio: file } : l));

  /* ── Quiz ── */
  const toggleQuiz = (id) => {
    setLecons(prev => prev.map(l => {
      if (l.id !== id) return l;
      const hasQuiz = !l.hasQuiz;
      return { ...l, hasQuiz, quiz: hasQuiz ? (l.quiz?.questions ? l.quiz : { titre: '', description: '', questions: [] }) : { titre: '', description: '', questions: [] } };
    }));
  };

  const updateQuizField = (lessonId, field, value) =>
    setLecons(prev => prev.map(l => l.id === lessonId ? { ...l, quiz: { ...l.quiz, [field]: value } } : l));

  const addQuestion = (lessonId) =>
    setLecons(prev => prev.map(l => l.id !== lessonId ? l : { ...l, quiz: { ...l.quiz, questions: [...(l.quiz?.questions || []), { id: Date.now(), texte: '', points: 1, reponses: [] }] } }));

  const updateQuestionField = (lessonId, questionId, field, value) =>
    setLecons(prev => prev.map(l => l.id !== lessonId ? l : { ...l, quiz: { ...l.quiz, questions: (l.quiz?.questions || []).map(q => q.id === questionId ? { ...q, [field]: value } : q) } }));

  const deleteQuestion = (lessonId, questionId) =>
    setLecons(prev => prev.map(l => l.id !== lessonId ? l : { ...l, quiz: { ...l.quiz, questions: (l.quiz?.questions || []).filter(q => q.id !== questionId) } }));

  const addAnswer = (lessonId, questionId) =>
    setLecons(prev => prev.map(l => l.id !== lessonId ? l : { ...l, quiz: { ...l.quiz, questions: (l.quiz?.questions || []).map(q => q.id !== questionId ? q : { ...q, reponses: [...(q.reponses || []), { id: Date.now(), texte: '', estCorrecte: false }] }) } }));

  const deleteAnswer = (lessonId, questionId, answerId) =>
    setLecons(prev => prev.map(l => l.id !== lessonId ? l : { ...l, quiz: { ...l.quiz, questions: (l.quiz?.questions || []).map(q => q.id !== questionId ? q : { ...q, reponses: (q.reponses || []).filter(r => r.id !== answerId) }) } }));

  const updateAnswerField = (lessonId, questionId, answerId, field, value) =>
    setLecons(prev => prev.map(l => l.id !== lessonId ? l : { ...l, quiz: { ...l.quiz, questions: (l.quiz?.questions || []).map(q => q.id !== questionId ? q : { ...q, reponses: (q.reponses || []).map(r => r.id === answerId ? { ...r, [field]: value } : r) }) } }));

  const setCorrectAnswer = (lessonId, questionId, answerId) =>
    setLecons(prev => prev.map(l => l.id !== lessonId ? l : { ...l, quiz: { ...l.quiz, questions: (l.quiz?.questions || []).map(q => q.id !== questionId ? q : { ...q, reponses: (q.reponses || []).map(r => ({ ...r, estCorrecte: r.id === answerId })) }) } }));

  /* ── Validation ── */
  const validateAll = (status) => {
    const errors = {};
    if (!cours.titre?.trim()) errors.titre = 'Le titre est requis';
    if (!cours.description?.trim()) errors.description = 'La description est requise';
    if (!cours.categorie?.trim()) errors.categorie = 'La catégorie est requise';

    for (const lecon of lecons) {
      // Pour la publication, le titre de chaque leçon est obligatoire
      if (status === 'publié' && !lecon.titre?.trim()) {
        errors[`lecon_titre_${lecon.id}`] = 'Titre de leçon requis pour la publication';
      }
      if (lecon.hasQuiz && lecon.quiz && !lecon.quiz.titre?.trim()) {
        errors[`quiz_titre_${lecon.id}`] = 'Titre du quiz requis';
      }
      for (const v of lecon.videos || []) {
        if (!v.titre?.trim()) errors[`video_${v.id}_titre`] = 'Titre requis';
      }
      if (status === 'publié' && lecon.hasQuiz && lecon.quiz) {
        for (const q of lecon.quiz.questions || []) {
          if (!q.texte?.trim()) errors[`q_${q.id}_texte`] = 'Texte requis';
          if (!(q.reponses || []).some(r => r.estCorrecte && r.texte)) {
            errors[`q_${q.id}_reponse`] = 'Réponse correcte requise';
          }
        }
      }
    }
    setFieldErrors(errors);
    // Retourner l'objet erreurs directement (pas le state qui est asynchrone)
    return errors;
  };


  /* ── Submit ── */
  const submitCourse = async (status) => {
    const errors = validateAll(status);
    if (Object.keys(errors).length > 0) {
      // Construire un message détaillé avec ce qui manque
      const missingItems = [];
      if (errors.titre) missingItems.push('Titre du cours');
      if (errors.description) missingItems.push('Description');
      if (errors.categorie) missingItems.push('Catégorie');
      lecons.forEach((l, idx) => {
        if (errors[`lecon_titre_${l.id}`]) missingItems.push(`Titre de la leçon ${idx + 1}`);
        if (errors[`quiz_titre_${l.id}`]) missingItems.push(`Titre du quiz (leçon ${idx + 1})`);
        (l.videos || []).forEach((v) => {
          if (errors[`video_${v.id}_titre`]) missingItems.push(`Titre vidéo (leçon ${idx + 1})`);
        });
      });
      const detail = missingItems.length > 0 ? ` — Manquant : ${missingItems.join(', ')}` : '';
      toast.error(`⚠️ Veuillez corriger les erreurs avant de continuer.${detail}`, { duration: 6000 });
      return;
    }
    // L'enseignant ne peut soumettre qu'en brouillon ou pending (jamais publié directement)
    if (status === 'publié') {
      setShowPublishModal(true);
      return;
    }
    await doSubmit('brouillon');
  };

  const doSubmit = async (status) => {
    // Sécurité : convertir 'publié' en 'pending' côté client aussi
    const safeStatus = status === 'publié' ? 'pending' : status;

    setLoading(true);
    setUploadProgress(0);
    try {
      let dureeTotale = 0;
      lecons.forEach(l => l.videos?.forEach(v => { if (v.duree && !isNaN(v.duree)) dureeTotale += Number(v.duree); }));

      const formData = new FormData();
      formData.append('titre', cours.titre);
      formData.append('dureeTotale', dureeTotale);
      formData.append('nbLecons', lecons.length);
      formData.append('description', cours.description);
      formData.append('niveau', cours.niveau);
      formData.append('categorie', cours.categorie);
      formData.append('langue', cours.langue);
      formData.append('status', safeStatus);
      formData.append('prix', cours.prix);
      formData.append('objectifs', JSON.stringify(cours.objectifs));
      formData.append('prerequis', JSON.stringify(cours.prerequis));
      if (imageCours) formData.append('imageCours', imageCours);

      formData.append('lecons_data', JSON.stringify(lecons.map(l => ({
        // Envoyer l'_id MongoDB si disponible (leçon existante) → upsert en backend
        _id: (typeof l.id === 'string' && /^[a-fA-F0-9]{24}$/.test(l.id)) ? l.id : undefined,
        titre: l.titre,
        videosData: (l.videos || []).map(v => ({
          titre: v.titre,
          duree: v.duree,
          hasFile: v.file instanceof File,
          url: (!v.file && v.url) ? stripApiBase(v.url) : null,
        })),
        pdfExisting: typeof l.pdf === 'string' ? stripApiBase(l.pdf) : null,
        audioExisting: typeof l.audio === 'string' ? stripApiBase(l.audio) : null,
        hasQuiz: !!l.hasQuiz,
        quiz: l.hasQuiz ? { titre: l.quiz?.titre || '', description: l.quiz?.description || '', questions: (l.quiz?.questions || []).map(q => ({ texte: q.texte, points: q.points ?? 1, reponses: (q.reponses || []).map(r => ({ texte: r.texte, estCorrecte: !!r.estCorrecte })) })) } : undefined,
      }))));

      lecons.forEach((lecon, index) => {
        (lecon.videos || []).forEach(v => { if (v.file instanceof File) formData.append(`videos_${index}`, v.file); });
        if (lecon.pdf instanceof File) formData.append(`pdf_${index}`, lecon.pdf);
        if (lecon.audio instanceof File) formData.append(`audio_${index}`, lecon.audio);
      });

      const token = localStorage.getItem('token');
      const url = isEditMode ? apiPath(`/courses/${id}`) : apiPath('/courses/full');

      await axios({
        method: isEditMode ? 'put' : 'post',
        url,
        data: formData,
        headers: { Authorization: token ? `Bearer ${token}` : '', 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          const pct = Math.round((e.loaded * 100) / e.total);
          setUploadProgress(pct);
        },
      });

      localStorage.removeItem('cours_draft');
      toast.success(isEditMode ? 'Cours mis à jour !' : safeStatus === 'pending' ? '✅ Cours soumis ! En attente de validation par l’administrateur.' : 'Brouillon enregistré !');
      navigate('/dashboard-enseignant');
    } catch (error) {
      const data = error?.response?.data;
      // Afficher les erreurs de validation détaillées si disponibles
      const msg = (data?.errors && data.errors.length > 0)
        ? data.errors.join(' | ')
        : (data?.message || data?.error || 'Erreur lors de la sauvegarde');
      toast.error(msg);
    } finally {
      setLoading(false);
      setUploadProgress(null);
      setShowPublishModal(false);
    }
  };

  /* ── Completion check ── */
  const completedSteps = [];
  if (cours.titre?.trim() && cours.description?.trim() && cours.categorie?.trim()) completedSteps.push('infos');
  if (lecons.some(l => l.titre?.trim())) completedSteps.push('programme');
  if (currentStep >= 2) completedSteps.push('apercu');

  /* ── Progress bar leçons ── */
  const leconsComplete = lecons.filter(l => l.titre?.trim()).length;

  /* ─────────────────────────────────────────────
     RENDER
  ───────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-emerald-50/30">
      <Toaster position="top-right" toastOptions={{ style: { borderRadius: '12px', fontSize: '13px' } }} />

      {showPublishModal && (
        <ConfirmPublishModal
          cours={cours}
          lecons={lecons}
          onConfirm={() => doSubmit('publié')}
          onCancel={() => setShowPublishModal(false)}
          loading={loading}
        />
      )}

      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/dashboard-enseignant')}
              className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition text-gray-600"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="text-base font-bold text-gray-900">
                {isEditMode ? 'Modifier le cours' : 'Nouveau cours'}
              </h1>
              <p className="text-[11px] text-gray-400 hidden sm:block">Remplissez les informations et ajoutez vos leçons</p>
            </div>
          </div>
          <AutosaveBadge lastSaved={lastSaved} />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Stepper */}
        <Stepper current={currentStep} completedSteps={completedSteps} />

        <form onSubmit={(e) => e.preventDefault()} className="space-y-6">

          {/* ── SECTION 1: INFOS ── */}
          <SectionCard>
            <SectionHeader
              number="1"
              title="Informations générales"
              subtitle="Titre, description, catégorie et image de couverture"
              complete={completedSteps.includes('infos')}
            />
            <div className="p-6 space-y-5">

              {/* Titre */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Titre du cours <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="titre"
                  value={cours.titre}
                  onChange={handleCoursChange}
                  onBlur={handleCoursBlur}
                  placeholder="Ex: Apprentissage du Tajwid — Niveau 1"
                  className={`w-full rounded-xl border px-4 py-3 text-sm transition focus:outline-none focus:ring-2 ${
                    fieldErrors.titre
                      ? 'border-red-300 bg-red-50 focus:ring-red-200'
                      : 'border-gray-200 bg-gray-50 focus:ring-emerald-200 focus:border-emerald-400 focus:bg-white'
                  }`}
                />
                <FieldError msg={fieldErrors.titre} />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Description <span className="text-red-400">*</span>
                </label>
                <textarea
                  name="description"
                  value={cours.description}
                  onChange={handleCoursChange}
                  onBlur={handleCoursBlur}
                  rows="4"
                  placeholder="Décrivez les objectifs, le contenu et ce que l'étudiant apprendra dans ce cours..."
                  className={`w-full rounded-xl border px-4 py-3 text-sm transition focus:outline-none focus:ring-2 resize-none ${
                    fieldErrors.description
                      ? 'border-red-300 bg-red-50 focus:ring-red-200'
                      : 'border-gray-200 bg-gray-50 focus:ring-emerald-200 focus:border-emerald-400 focus:bg-white'
                  }`}
                />
                <CharCounter value={cours.description} min={100} max={600} />
                <FieldError msg={fieldErrors.description} />
              </div>

              {/* Niveau + Catégorie */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Niveau</label>
                  <select
                    name="niveau"
                    value={cours.niveau}
                    onChange={handleCoursChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 focus:bg-white transition"
                  >
                    <option value="Débutant">Débutant</option>
                    <option value="Intermédiaire">Intermédiaire</option>
                    <option value="Avancé">Avancé</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Catégorie <span className="text-red-400">*</span>
                  </label>
                  <select
                    name="categorie"
                    value={cours.categorie}
                    onChange={handleCoursChange}
                    onBlur={handleCoursBlur}
                    className={`w-full rounded-xl border px-4 py-3 text-sm transition focus:outline-none focus:ring-2 ${
                      fieldErrors.categorie
                        ? 'border-red-300 bg-red-50 focus:ring-red-200'
                        : 'border-gray-200 bg-gray-50 focus:ring-emerald-200 focus:border-emerald-400 focus:bg-white'
                    }`}
                  >
                    <option value="">Choisir une catégorie</option>
                    {categoriesList.map(cat => (
                      <option key={cat._id} value={cat.nom}>{cat.nom}</option>
                    ))}
                  </select>
                  <FieldError msg={fieldErrors.categorie} />
                </div>
              </div>

              {/* Langue + Prix */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Langue du cours</label>
                  <select
                    name="langue"
                    value={cours.langue}
                    onChange={handleCoursChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 focus:bg-white transition"
                  >
                    <option value="Français">Français</option>
                    <option value="Anglais">Anglais</option>
                    <option value="Arabe">Arabe</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Prix (€)</label>
                <div className="relative max-w-xs">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">€</span>
                  <input
                    type="number"
                    name="prix"
                    value={cours.prix}
                    onChange={handleCoursChange}
                    placeholder="0 pour gratuit"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-8 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 focus:bg-white transition"
                  />
                </div>
                {!cours.prix || Number(cours.prix) === 0 ? (
                  <p className="text-xs text-emerald-600 mt-1 font-medium">✓ Ce cours sera gratuit</p>
                ) : (
                  <p className="text-xs text-gray-500 mt-1">Les étudiants paieront {cours.prix} € pour accéder à ce cours</p>
                )}
              </div>
            </div>

              {/* Objectifs */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Objectifs d'apprentissage</label>
                <div className="space-y-2">
                  {cours.objectifs.map((obj, i) => (
                    <div key={i} className="flex gap-2 items-center group">
                      <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 text-[10px] font-bold flex items-center justify-center flex-shrink-0">{i + 1}</div>
                      <input
                        type="text"
                        value={obj}
                        onChange={(e) => { const n = [...cours.objectifs]; n[i] = e.target.value; setCours({ ...cours, objectifs: n }); }}
                        className="flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 focus:bg-white transition"
                        placeholder="Ex: Maîtriser les règles du Tajwid..."
                      />
                      <button
                        type="button"
                        onClick={() => setCours({ ...cours, objectifs: cours.objectifs.filter((_, idx) => idx !== i) })}
                        className="w-7 h-7 rounded-full bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition flex items-center justify-center opacity-0 group-hover:opacity-100"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setCours({ ...cours, objectifs: [...cours.objectifs, ''] })}
                  className="mt-2 text-emerald-600 hover:text-emerald-700 text-sm font-semibold flex items-center gap-1 transition"
                >
                  <Plus size={14} /> Ajouter un objectif
                </button>
              </div>

              {/* Prérequis */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Prérequis</label>
                <div className="space-y-2">
                  {cours.prerequis.map((pre, i) => (
                    <div key={i} className="flex gap-2 items-center group">
                      <div className="w-5 h-5 rounded-full bg-amber-100 text-amber-600 text-[10px] font-bold flex items-center justify-center flex-shrink-0">!</div>
                      <input
                        type="text"
                        value={pre}
                        onChange={(e) => { const n = [...cours.prerequis]; n[i] = e.target.value; setCours({ ...cours, prerequis: n }); }}
                        className="flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 focus:bg-white transition"
                        placeholder="Ex: Savoir lire l'alphabet arabe..."
                      />
                      <button
                        type="button"
                        onClick={() => setCours({ ...cours, prerequis: cours.prerequis.filter((_, idx) => idx !== i) })}
                        className="w-7 h-7 rounded-full bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition flex items-center justify-center opacity-0 group-hover:opacity-100"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setCours({ ...cours, prerequis: [...cours.prerequis, ''] })}
                  className="mt-2 text-emerald-600 hover:text-emerald-700 text-sm font-semibold flex items-center gap-1 transition"
                >
                  <Plus size={14} /> Ajouter un prérequis
                </button>
              </div>

              {/* Image de couverture */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Image de couverture</label>
                <div className="grid grid-cols-1 md:grid-cols-[1fr,auto] gap-4 items-start">
                  <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-emerald-200 rounded-2xl px-4 py-8 cursor-pointer bg-emerald-50/40 hover:bg-emerald-50 transition group">
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600">
                        <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.5-3.5a2 2 0 0 0-3 0L9 17l-2-2-4 4" />
                      </svg>
                    </div>
                    <p className="text-sm font-semibold text-emerald-700">Déposer ou choisir une image</p>
                    <p className="text-xs text-emerald-600/60 mt-1">PNG, JPG, WEBP — 5 Mo max</p>
                  </label>
                  {imagePreview && (
                    <div className="w-48 rounded-2xl overflow-hidden border border-gray-100 shadow-sm relative group">
                      <img src={imagePreview} alt="Aperçu" className="w-full h-32 object-cover" />
                      <div className="px-3 py-2 bg-white text-[11px] text-gray-500 border-t flex items-center justify-between">
                        <span>Aperçu</span>
                        <button type="button" onClick={() => { setImageCours(null); setImagePreview(null); }} className="text-red-400 hover:text-red-600 transition">
                          <X size={12} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </SectionCard>

          {/* ── SECTION 2: PROGRAMME ── */}
          <SectionCard>
            <SectionHeader
              number="2"
              title="Programme — Leçons & Quiz"
              subtitle={`${leconsComplete} / ${lecons.length} leçon${lecons.length > 1 ? 's' : ''} complétée${leconsComplete > 1 ? 's' : ''}`}
              complete={completedSteps.includes('programme')}
            />

            {/* Progress bar leçons */}
            <div className="px-6 py-3 bg-gray-50 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all"
                    style={{ width: lecons.length ? `${(leconsComplete / lecons.length) * 100}%` : '0%' }}
                  />
                </div>
                <span className="text-xs font-medium text-gray-500 flex-shrink-0">{leconsComplete}/{lecons.length}</span>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {lecons.map((lecon, index) => (
                <div key={lecon.id} className={`rounded-2xl border transition-all ${
                  fieldErrors[`lecon_titre_${lecon.id}`]
                    ? 'border-red-300 bg-red-50/30'
                    : lecon.titre?.trim()
                    ? 'border-emerald-200 bg-emerald-50/20'
                    : 'border-gray-200 bg-gray-50'
                }`}>
                  {/* Leçon header */}
                  <div className="flex items-center gap-3 p-4">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                      fieldErrors[`lecon_titre_${lecon.id}`]
                        ? 'bg-red-400 text-white'
                        : lecon.titre?.trim()
                        ? 'bg-emerald-500 text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}>
                      {lecon.titre?.trim() ? <CheckCircle2 size={15} /> : index + 1}
                    </div>
                    <input
                      type="text"
                      placeholder={`Titre du module ${index + 1}...`}
                      value={lecon.titre}
                      onChange={(e) => handleLeconChange(lecon.id, 'titre', e.target.value)}
                      className={`flex-1 bg-transparent border-0 outline-none text-sm font-semibold placeholder:text-gray-400 ${
                        fieldErrors[`lecon_titre_${lecon.id}`]
                          ? 'text-red-500 placeholder:text-red-300'
                          : 'text-gray-800'
                      }`}
                    />
                    {fieldErrors[`lecon_titre_${lecon.id}`] && (
                      <span className="text-[10px] text-red-500 whitespace-nowrap flex-shrink-0 flex items-center gap-0.5">
                        <AlertCircle size={10} /> Titre requis
                      </span>
                    )}
                    <div className="flex items-center gap-1">
                      {/* Stats badge */}
                      {(lecon.videos?.length > 0 || lecon.pdf || lecon.audio) && (
                        <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-full bg-white border border-gray-200 text-[10px] text-gray-500">
                          {lecon.videos?.length > 0 && <span>🎥 {lecon.videos.length}</span>}
                          {lecon.pdf && <span>📄</span>}
                          {lecon.audio && <span>🎧</span>}
                          {lecon.hasQuiz && <span>❓</span>}
                        </div>
                      )}
                      <button type="button" onClick={() => toggleCollapse(lecon.id)} className="w-8 h-8 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-400 hover:text-emerald-600 transition">
                        {lecon.collapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                      </button>
                      {lecons.length > 1 && (
                        <button type="button" onClick={() => supprimerLecon(lecon.id)} className="w-8 h-8 rounded-xl bg-white border border-red-100 flex items-center justify-center text-red-400 hover:bg-red-500 hover:text-white transition">
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Leçon body */}
                  {!lecon.collapsed && (
                    <div className="px-4 pb-4 space-y-3 border-t border-gray-100 pt-4">

                      {/* Vidéos */}
                      <div className="rounded-xl border border-dashed border-gray-200 bg-white p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center">
                              <Video size={15} className="text-emerald-600" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-800">Vidéos</p>
                              {lecon.videos?.length > 0 && (
                                <p className="text-[11px] text-emerald-600 font-medium">
                                  {lecon.videos.length} vidéo{lecon.videos.length > 1 ? 's' : ''} · {calculerDureeTotale(lecon.videos)}
                                </p>
                              )}
                            </div>
                          </div>
                          <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-emerald-600 text-white text-xs font-semibold cursor-pointer hover:bg-emerald-700 transition shadow-sm">
                            <input type="file" className="hidden" accept="video/*" multiple onChange={(e) => handleAddVideo(lecon.id, e.target.files)} />
                            <Plus size={13} /> Ajouter
                          </label>
                        </div>

                        {lecon.videos?.length > 0 && (
                          <DndContext collisionDetection={closestCenter} onDragEnd={(e) => handleDragEndVideo(e, lecon.id)}>
                            <SortableContext items={lecon.videos.map(v => v.id)} strategy={verticalListSortingStrategy}>
                              <div className="space-y-2">
                                {lecon.videos.map((v) => (
                                  <SortableVideoItem
                                    key={v.id}
                                    v={v}
                                    leconId={lecon.id}
                                    handleVideoChange={handleVideoChange}
                                    handleDeleteVideo={handleDeleteVideo}
                                    errors={fieldErrors}
                                  />
                                ))}
                              </div>
                            </SortableContext>
                          </DndContext>
                        )}
                      </div>

                      {/* PDF + Audio */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* PDF */}
                        <div className="rounded-xl border border-dashed border-gray-200 bg-white p-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg bg-red-50 flex items-center justify-center">
                                <FileText size={13} className="text-red-500" />
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-gray-800">Support PDF</p>
                                {lecon.pdf && (
                                  <p className="text-[10px] text-gray-500 truncate max-w-[80px]">
                                    {typeof lecon.pdf === 'string' ? 'Fichier existant' : lecon.pdf.name}
                                  </p>
                                )}
                              </div>
                            </div>
                            <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-gray-100 text-gray-600 text-[11px] font-semibold cursor-pointer hover:bg-gray-200 transition">
                              <input type="file" className="hidden" accept=".pdf" onChange={(e) => handlePdfChange(lecon.id, e.target.files[0])} />
                              {lecon.pdf ? 'Changer' : '+ Ajouter'}
                            </label>
                          </div>
                        </div>

                        {/* Audio */}
                        <div className="rounded-xl border border-dashed border-gray-200 bg-white p-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg bg-purple-50 flex items-center justify-center">
                                <Headphones size={13} className="text-purple-500" />
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-gray-800">Audio / Podcast</p>
                                {lecon.audio && (
                                  <p className="text-[10px] text-gray-500 truncate max-w-[80px]">
                                    {typeof lecon.audio === 'string' ? 'Fichier existant' : lecon.audio.name}
                                  </p>
                                )}
                              </div>
                            </div>
                            <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-gray-100 text-gray-600 text-[11px] font-semibold cursor-pointer hover:bg-gray-200 transition">
                              <input type="file" className="hidden" accept="audio/*" onChange={(e) => handleAudioChange(lecon.id, e.target.files[0])} />
                              {lecon.audio ? 'Changer' : '+ Ajouter'}
                            </label>
                          </div>
                        </div>
                      </div>

                      {/* Quiz Builder */}
                      <div className={`rounded-xl border p-4 transition-all ${lecon.hasQuiz ? 'border-purple-200 bg-purple-50/60' : 'border-dashed border-gray-200 bg-white'}`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${lecon.hasQuiz ? 'bg-purple-500' : 'bg-gray-100'}`}>
                              <HelpCircle size={14} className={lecon.hasQuiz ? 'text-white' : 'text-gray-500'} />
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-gray-800">Quiz de la leçon</p>
                              {lecon.hasQuiz && lecon.quiz?.questions?.length > 0 && (
                                <p className="text-[10px] text-purple-600 font-medium">{lecon.quiz.questions.length} question{lecon.quiz.questions.length > 1 ? 's' : ''}</p>
                              )}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleQuiz(lecon.id)}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                              lecon.hasQuiz
                                ? 'bg-purple-600 text-white border-purple-600 hover:bg-purple-700'
                                : 'bg-white text-purple-600 border-purple-200 hover:bg-purple-50'
                            }`}
                          >
                            {lecon.hasQuiz ? '✕ Supprimer' : '+ Ajouter'}
                          </button>
                        </div>

                        {lecon.hasQuiz && (
                          <div className="mt-4 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[11px] font-bold text-purple-800 mb-1 uppercase tracking-wide">Titre du quiz *</label>
                                <input
                                  type="text"
                                  value={lecon.quiz?.titre || ''}
                                  onChange={(e) => updateQuizField(lecon.id, 'titre', e.target.value)}
                                  className={`w-full rounded-lg border px-3 py-2 text-xs focus:outline-none focus:ring-2 ${fieldErrors[`quiz_titre_${lecon.id}`] ? 'border-red-300 bg-red-50 focus:ring-red-200' : 'border-purple-200 bg-white focus:ring-purple-300 focus:border-purple-400'}`}
                                  placeholder="Ex: Quiz de révision"
                                />
                                <FieldError msg={fieldErrors[`quiz_titre_${lecon.id}`]} />
                              </div>
                              <div>
                                <label className="block text-[11px] font-bold text-purple-800 mb-1 uppercase tracking-wide">Description (optionnel)</label>
                                <input
                                  type="text"
                                  value={lecon.quiz?.description || ''}
                                  onChange={(e) => updateQuizField(lecon.id, 'description', e.target.value)}
                                  className="w-full rounded-lg border border-purple-200 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400"
                                  placeholder="Bref résumé..."
                                />
                              </div>
                            </div>

                            {/* Questions */}
                            <div className="space-y-3">
                              {(lecon.quiz?.questions || []).map((q, qi) => (
                                <div key={q.id} className="bg-white rounded-xl border border-purple-100 p-4 space-y-3">
                                  <div className="flex items-start gap-2">
                                    <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{qi + 1}</span>
                                    <div className="flex-1 space-y-2">
                                      <input
                                        type="text"
                                        value={q.texte}
                                        onChange={(e) => updateQuestionField(lecon.id, q.id, 'texte', e.target.value)}
                                        className={`w-full rounded-lg border px-3 py-2 text-xs focus:outline-none focus:ring-2 ${fieldErrors[`q_${q.id}_texte`] ? 'border-red-300 bg-red-50' : 'border-purple-200 bg-purple-50/40 focus:bg-white focus:ring-purple-300 focus:border-purple-400'}`}
                                        placeholder="Texte de la question..."
                                      />
                                      <div className="flex items-center gap-2">
                                        <label className="text-[10px] font-bold text-purple-800 uppercase tracking-wide">Points :</label>
                                        <input
                                          type="number"
                                          min="1"
                                          value={q.points ?? 1}
                                          onChange={(e) => updateQuestionField(lecon.id, q.id, 'points', Number(e.target.value) || 1)}
                                          className="w-16 rounded-lg border border-purple-200 bg-white px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-purple-300"
                                        />
                                      </div>
                                    </div>
                                    <button type="button" onClick={() => deleteQuestion(lecon.id, q.id)} className="text-red-400 hover:text-red-600 transition p-1">
                                      <Trash2 size={14} />
                                    </button>
                                  </div>

                                  {/* Réponses */}
                                  <div className="pl-8 space-y-2">
                                    <p className="text-[10px] font-bold text-purple-700 uppercase tracking-wide">
                                      Réponses — sélectionnez la correcte
                                    </p>
                                    {fieldErrors[`q_${q.id}_reponse`] && (
                                      <p className="text-[10px] text-red-500 flex items-center gap-1">
                                        <AlertCircle size={10} /> {fieldErrors[`q_${q.id}_reponse`]}
                                      </p>
                                    )}
                                    {(q.reponses || []).map((r) => (
                                      <div key={r.id} className={`flex items-center gap-2 rounded-lg border px-3 py-2 transition ${r.estCorrecte ? 'border-emerald-300 bg-emerald-50' : 'border-gray-100 bg-gray-50'}`}>
                                        <button
                                          type="button"
                                          onClick={() => setCorrectAnswer(lecon.id, q.id, r.id)}
                                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition ${r.estCorrecte ? 'border-emerald-500 bg-emerald-500' : 'border-gray-300 hover:border-emerald-400'}`}
                                        >
                                          {r.estCorrecte && <div className="w-2 h-2 rounded-full bg-white" />}
                                        </button>
                                        <input
                                          type="text"
                                          value={r.texte}
                                          onChange={(e) => updateAnswerField(lecon.id, q.id, r.id, 'texte', e.target.value)}
                                          className="flex-1 bg-transparent text-xs outline-none placeholder:text-gray-400"
                                          placeholder="Texte de la réponse..."
                                        />
                                        {r.estCorrecte && <span className="text-[10px] text-emerald-600 font-bold flex-shrink-0">✓ Correcte</span>}
                                        <button type="button" onClick={() => deleteAnswer(lecon.id, q.id, r.id)} className="text-gray-300 hover:text-red-400 transition flex-shrink-0">
                                          <X size={12} />
                                        </button>
                                      </div>
                                    ))}
                                    <button
                                      type="button"
                                      onClick={() => addAnswer(lecon.id, q.id)}
                                      className="text-[11px] text-purple-600 hover:text-purple-800 font-semibold flex items-center gap-1 transition"
                                    >
                                      <Plus size={12} /> Ajouter une réponse
                                    </button>
                                  </div>
                                </div>
                              ))}
                              <button
                                type="button"
                                onClick={() => addQuestion(lecon.id)}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700 transition"
                              >
                                <Plus size={13} /> Ajouter une question
                              </button>
                            </div>
                          </div>
                        )}
                      
                      {/* ── Flashcards ── (création + édition) */}
{(() => {
  const leconMongoId  = typeof lecon.id === 'string' && lecon.id.length === 24 ? lecon.id : null;
  const fc            = flashcardsMap[lecon.id];
  const isGenerating  = flashLoadingMap[lecon.id];
  const isEditing     = flashEditMap[lecon.id];
  const isSaving      = flashSavingMap[lecon.id];
  const isPreviewing  = flashPreviewMap[lecon.id];
  const isCreating    = flashCreatingMap[lecon.id];
  const hasCards      = fc && fc.cartes && fc.cartes.length > 0;
  const showEditor    = isEditing || (isCreating && (fc?.cartes?.length > 0));

  return (
    <div className={`rounded-xl border p-4 transition-all ${hasCards ? 'border-amber-200 bg-amber-50/40' : 'border-dashed border-gray-200 bg-white'}`}>
      {/* En-tête */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${hasCards ? 'bg-amber-400' : isCreating ? 'bg-amber-200' : 'bg-gray-100'}`}>
            <Sparkles size={14} className={hasCards || isCreating ? 'text-white' : 'text-gray-500'} />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-800">Flashcards</p>
            {hasCards
              ? <p className="text-[10px] text-amber-600 font-medium">{fc.cartes.length} carte{fc.cartes.length > 1 ? 's' : ''}</p>
              : <p className="text-[10px] text-gray-400">{isCreating ? 'Brouillon local' : 'Cartes mémo pour les étudiants'}</p>
            }
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {/* Génération IA — uniquement si ID MongoDB réel */}
          {leconMongoId && (
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => generateFlashcards(lecon.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-500 text-white hover:bg-amber-600 disabled:opacity-50 transition"
            >
              {isGenerating
                ? <><Loader2 size={12} className="animate-spin" /> Génération...</>
                : <><Sparkles size={12} /> {hasCards ? 'Regénérer IA' : 'Générer IA'}</>
              }
            </button>
          )}
          {/* Création manuelle — toujours disponible */}
          {!hasCards && (
            <button
              type="button"
              onClick={() => {
                const next = !isCreating;
                setFlashCreatingMap(prev => ({ ...prev, [lecon.id]: next }));
                setFlashEditMap(prev => ({ ...prev, [lecon.id]: next }));
                if (next && !fc?.cartes?.length) addCarte(lecon.id);
                if (!next) setFlashcardsMap(prev => { const n = { ...prev }; delete n[lecon.id]; return n; });
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                isCreating
                  ? 'bg-amber-100 text-amber-700 border-amber-300 hover:bg-amber-200'
                  : 'bg-white text-amber-600 border-amber-200 hover:bg-amber-50'
              }`}
            >
              {isCreating ? '✕ Annuler' : '+ Créer'}
            </button>
          )}
          {hasCards && (
            <>
              <button
                type="button"
                onClick={() => setFlashPreviewMap(prev => ({ ...prev, [lecon.id]: !isPreviewing }))}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border border-amber-200 text-amber-700 hover:bg-amber-100 transition"
              >
                {isPreviewing ? <EyeOff size={12} /> : <Eye size={12} />}
                {isPreviewing ? 'Masquer' : 'Aperçu'}
              </button>
              <button
                type="button"
                onClick={() => setFlashEditMap(prev => ({ ...prev, [lecon.id]: !isEditing }))}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border border-gray-200 text-gray-600 hover:bg-gray-100 transition"
              >
                <Pencil size={12} /> {isEditing ? 'Fermer' : 'Modifier'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Note mode brouillon */}
      {isCreating && !leconMongoId && (
        <div className="mt-3 flex items-center gap-2 text-[10px] text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
          <Sparkles size={10} />
          <span>Ces flashcards seront sauvegardées automatiquement lors de l'enregistrement du cours.</span>
        </div>
      )}

      {/* Aperçu flip */}
      {hasCards && isPreviewing && !isEditing && (
        <div className="mt-4 border-t border-amber-100 pt-4">
          <FlashcardPlayer cartes={fc.cartes} />
        </div>
      )}

      {/* Éditeur de cartes */}
      {showEditor && (
        <div className="mt-4 border-t border-amber-100 pt-4 space-y-3">
          {(fc?.cartes || []).map((carte, ci) => (
            <div key={ci} className="bg-white rounded-xl border border-amber-100 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Carte {ci + 1}</span>
                <button
                  type="button"
                  onClick={() => deleteCarte(lecon.id, ci)}
                  className="w-6 h-6 rounded-full bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition flex items-center justify-center"
                >
                  <X size={11} />
                </button>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-0.5 uppercase">Question</label>
                <textarea rows={2} value={carte.question}
                  onChange={(e) => updateCarte(lecon.id, ci, 'question', e.target.value)}
                  className="w-full text-xs rounded-lg border border-gray-200 px-3 py-2 bg-gray-50 focus:bg-white focus:ring-1 focus:ring-amber-400 focus:border-amber-400 resize-none transition"
                  placeholder="Ex : Qu'est-ce que le Tajwid ?"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-0.5 uppercase">Réponse</label>
                <textarea rows={2} value={carte.reponse}
                  onChange={(e) => updateCarte(lecon.id, ci, 'reponse', e.target.value)}
                  className="w-full text-xs rounded-lg border border-gray-200 px-3 py-2 bg-gray-50 focus:bg-white focus:ring-1 focus:ring-amber-400 focus:border-amber-400 resize-none transition"
                  placeholder="Ex : Ensemble des règles de récitation..."
                />
              </div>
            </div>
          ))}
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => addCarte(lecon.id)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border border-dashed border-amber-300 text-amber-600 hover:bg-amber-50 transition"
            >
              <Plus size={12} /> Ajouter une carte
            </button>
            {leconMongoId ? (
              <button type="button" disabled={isSaving} onClick={() => saveFlashcards(lecon.id)}
                className="flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition"
              >
                {isSaving
                  ? <><Loader2 size={12} className="animate-spin" /> Sauvegarde...</>
                  : <><Check size={12} /> Sauvegarder</>
                }
              </button>
            ) : (
              <button type="button"
                onClick={() => {
                  setFlashCreatingMap(prev => ({ ...prev, [lecon.id]: false }));
                  setFlashEditMap(prev => ({ ...prev, [lecon.id]: false }));
                  toast.success(`💡 ${fc?.cartes?.length || 0} flashcard(s) prête(s) ! Elles seront sauvegardées avec le cours.`);
                }}
                className="flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-bold bg-amber-500 text-white hover:bg-amber-600 transition"
              >
                <Check size={12} /> Confirmer le brouillon
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
})()}
</div>
                    </div>
                  )}
                </div>
              ))}

              <button
                type="button"
                onClick={ajouterLecon}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-dashed border-emerald-200 text-emerald-600 font-semibold text-sm hover:bg-emerald-50 hover:border-emerald-400 transition"
              >
                <Plus size={18} /> Ajouter une leçon
              </button>
            </div>
          </SectionCard>

          {/* ── SECTION 3: APERÇU COMPLET ── */}
          <SectionCard>
            <div className="flex items-center justify-between p-6 border-b border-gray-50">
              <SectionHeader number="3" title="Aperçu du cours" subtitle="Visualisez le rendu final avant de publier" complete={reviewMode} />
              <button
                type="button"
                onClick={() => { setReviewMode(!reviewMode); if (!reviewMode) setCurrentStep(2); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition ${reviewMode ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                {reviewMode ? <EyeOff size={16} /> : <Eye size={16} />}
                {reviewMode ? 'Masquer' : 'Voir l\'aperçu'}
              </button>
            </div>

            {reviewMode && (
              <div className="p-6">
                <div className="rounded-2xl border border-gray-100 overflow-hidden">
                  {imagePreview && <img src={imagePreview} alt="Couverture" className="w-full h-48 object-cover" />}
                  <div className="p-5 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">{cours.titre || 'Titre du cours'}</h2>
                        <div className="flex items-center gap-2 mt-2">
                          {cours.categorie && <span className="px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold">{cours.categorie}</span>}
                          <span className="px-2 py-1 rounded-full bg-gray-100 text-gray-600 text-xs font-medium">{cours.niveau}</span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-2xl font-bold text-gray-900">
                          {cours.prix && Number(cours.prix) > 0 ? `${cours.prix} €` : 'Gratuit'}
                        </p>
                      </div>
                    </div>

                    {cours.description && (
                      <p className="text-sm text-gray-600 leading-relaxed">{cours.description}</p>
                    )}

                    {cours.objectifs?.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold text-gray-800 mb-2">Ce que vous apprendrez</h4>
                        <ul className="space-y-1">
                          {cours.objectifs.filter(Boolean).map((obj, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                              <CheckCircle2 size={15} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                              <span>{obj}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {cours.prerequis?.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold text-gray-800 mb-2">Prérequis</h4>
                        <ul className="space-y-1">
                          {cours.prerequis.filter(Boolean).map((pre, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0 mt-2" />
                              <span>{pre}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div>
                      <h4 className="text-sm font-bold text-gray-800 mb-2">Contenu du cours</h4>
                      <div className="space-y-2">
                        {lecons.map((l, idx) => (
                          <div key={l.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-400 font-mono w-5">{idx + 1}.</span>
                              <span className="text-sm text-gray-700 font-medium">{l.titre || 'Module sans titre'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                              {l.videos?.length > 0 && <span>🎥 {l.videos.length}</span>}
                              {l.pdf && <span>📄</span>}
                              {l.audio && <span>🎧</span>}
                              {l.hasQuiz && <span>❓</span>}
                              {l.videos?.length > 0 && <span className="font-medium text-emerald-600">{calculerDureeTotale(l.videos)}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </SectionCard>

          {/* Upload progress */}
          <UploadProgress progress={uploadProgress} />

          {/* ── ACTIONS ── */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            {isEditMode && (
              <button
                type="button"
                disabled={loading}
                onClick={() => navigate('/dashboard-enseignant')}
                className="sm:w-1/4 py-3.5 rounded-2xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-50 transition disabled:opacity-50"
              >
                Annuler
              </button>
            )}
            <button
              type="button"
              disabled={loading}
              onClick={() => submitCourse('brouillon')}
              className={`flex-1 py-3.5 rounded-2xl border border-emerald-200 bg-white text-emerald-700 font-semibold text-sm hover:bg-emerald-50 transition disabled:opacity-50 flex items-center justify-center gap-2`}
            >
              {loading && uploadProgress !== null ? (
                <><Loader2 size={16} className="animate-spin" /> Enregistrement ({uploadProgress}%)</>
              ) : (
                <><Save size={16} /> {isEditMode ? 'Enregistrer comme brouillon' : 'Sauvegarder le brouillon'}</>
              )}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => submitCourse('publié')}
              className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-sm hover:from-emerald-700 hover:to-teal-700 shadow-lg shadow-emerald-200 transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Send size={16} />
              {isEditMode ? 'Enregistrer & Publier' : 'Publier le cours'}
            </button>
          </div>

          <p className="text-center text-xs text-gray-400 pb-4">
            La publication soumet le cours à la validation des administrateurs. Vous serez notifié par email.
          </p>
        </form>
      </div>

      <style>{`
        @keyframes scale-in {
          from { transform: scale(0.9); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-scale-in { animation: scale-in 0.2s ease-out; }
      `}</style>
    </div>
  );
}
