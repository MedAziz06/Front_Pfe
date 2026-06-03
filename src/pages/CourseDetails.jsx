import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft, Star, Clock, Users, BookOpen, CheckCircle,
  FileText, ChevronRight, MessageSquare, ThumbsUp,
  Send, Loader2, Award, BarChart2, CreditCard
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import CourseProgram from '../components/CourseProgram';
import authService from '../services/authService';
import ChatbotWidget from '../components/ChatbotWidget';
import StripePaymentModal from '../components/StripePaymentModal';
import CourseChat from "../components/CourseChat";
import { apiPath, assetUrl } from "../services/api";

// ── Composants utilitaires ─────────────────────────────────────────────────────
const StatIcon = ({ icon, label, value }) => (
  <div className="flex items-center gap-2">
    <div className="text-emerald-600">{icon}</div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="font-semibold text-gray-900">{value}</p>
    </div>
  </div>
);

const SectionList = ({ title, items, icon }) => (
  <div className="bg-white rounded-xl shadow-sm p-6 h-full">
    <h3 className="text-xl font-bold text-gray-900 mb-4">{title}</h3>
    <ul className="space-y-2">
      {items?.map((item, idx) => (
        <li key={idx} className="flex items-start gap-2">
          {icon}
          <span className="text-gray-700">{item}</span>
        </li>
      ))}
    </ul>
  </div>
);

// ── Avatar initiales ───────────────────────────────────────────────────────────
const AvatarInitials = ({ name, size = "md" }) => {
  const initials = name
    ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';
  const colors = [
    'bg-emerald-500', 'bg-teal-500', 'bg-cyan-500',
    'bg-green-500', 'bg-lime-500', 'bg-blue-500'
  ];
  const color = colors[initials.charCodeAt(0) % colors.length];
  const sizeClass = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';
  return (
    <div className={`${sizeClass} ${color} rounded-full flex items-center justify-center text-white font-bold flex-shrink-0`}>
      {initials}
    </div>
  );
};

// ── Étoiles lecture seule ──────────────────────────────────────────────────────
const StarDisplay = ({ value, max = 5 }) => (
  <div className="flex items-center gap-0.5">
    {Array.from({ length: max }).map((_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < Math.round(value) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'}`}
      />
    ))}
  </div>
);

// ── Barre de distribution des notes ───────────────────────────────────────────
const RatingBar = ({ count, total, star }) => {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-4 text-right text-gray-500 font-medium">{star}</span>
      <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400 flex-shrink-0" />
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-yellow-400 rounded-full transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-8 text-gray-400 text-xs">{pct}%</span>
    </div>
  );
};

// ── Carte d'un avis ────────────────────────────────────────────────────────────
const ReviewCard = ({ avis }) => {
  const [liked, setLiked] = useState(false);
  const userObj = avis.etudiant_id || avis.etudiant;
  const name = userObj?.nom_complet || userObj?.nom || 'Étudiant';
  const date = avis.createdAt || avis.date
    ? new Date(avis.createdAt || avis.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
    : '';

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 hover:shadow-md hover:border-emerald-100 transition-all duration-200">
      <div className="flex items-start gap-3">
        <AvatarInitials name={name} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <p className="font-semibold text-gray-900 text-sm">{name}</p>
              <p className="text-xs text-gray-400">{date}</p>
            </div>
            <StarDisplay value={avis.note} />
          </div>
          {avis.commentaire && (
            <p className="mt-2 text-gray-600 text-sm leading-relaxed">{avis.commentaire}</p>
          )}
          <button
            onClick={() => setLiked(l => !l)}
            className={`mt-3 flex items-center gap-1.5 text-xs font-medium transition-colors ${
              liked ? 'text-emerald-600' : 'text-gray-400 hover:text-emerald-500'
            }`}
          >
            <ThumbsUp className={`w-3.5 h-3.5 ${liked ? 'fill-emerald-600' : ''}`} />
            Utile
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Section Avis complète ──────────────────────────────────────────────────────
const ReviewsSection = ({ course, userId, isEnrolled, onCourseUpdate }) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState(0); // 0 = tous
  const [showAll, setShowAll] = useState(false);

  const avis = course?.avis || [];
  const hasReviewed = avis.some(a => {
    const rId = a.etudiant_id?._id || a.etudiant_id || a.etudiant?._id || a.etudiant;
    return String(rId) === String(userId);
  });

  // Distribution des notes
  const distribution = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: avis.filter(a => Math.round(a.note) === star).length
  }));

  // Filtrage + pagination
  const filtered = filter === 0 ? avis : avis.filter(a => Math.round(a.note) === filter);
  const displayed = showAll ? filtered : filtered.slice(0, 4);

  const avgRating = avis.length > 0
    ? (avis.reduce((sum, a) => sum + (a.note || 0), 0) / avis.length).toFixed(1)
    : '0.0';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) { toast.error("Sélectionnez une note."); return; }
    try {
      setSubmitting(true);
      const token = localStorage.getItem('token');
      const res = await axios.post(
        apiPath(`/courses/${course._id}/review`),
        { note: rating, commentaire: comment },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Avis publié !");
      onCourseUpdate(res.data.course);
      setRating(0);
      setComment('');
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de l'envoi");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
      {/* En-tête */}
      <div className="px-6 pt-6 pb-4 border-b border-gray-50">
        <div className="flex items-center gap-2 mb-1">
          <MessageSquare className="w-5 h-5 text-emerald-600" />
          <h3 className="text-xl font-bold text-gray-900">Avis & Commentaires</h3>
          <span className="ml-auto text-sm font-medium text-gray-400 bg-gray-50 px-3 py-1 rounded-full">
            {avis.length} avis
          </span>
        </div>
      </div>

      <div className="p-6">
        {/* ── Résumé des notes ── */}
        {avis.length > 0 && (
          <div className="flex flex-col md:flex-row gap-8 mb-8 p-5 bg-gray-50 rounded-2xl border border-gray-100">
            {/* Score global */}
            <div className="flex flex-col items-center justify-center gap-1 min-w-[120px]">
              <span className="text-6xl font-black text-emerald-600 leading-none">{avgRating}</span>
              <StarDisplay value={parseFloat(avgRating)} />
              <span className="text-xs text-gray-400 mt-1">{avis.length} évaluations</span>
            </div>

            {/* Barres de distribution */}
            <div className="flex-1 space-y-2">
              {distribution.map(({ star, count }) => (
                <RatingBar key={star} star={star} count={count} total={avis.length} />
              ))}
            </div>
          </div>
        )}

        {/* ── Formulaire d'ajout d'avis ── */}
        {isEnrolled && !hasReviewed && (
          <div className="mb-8 p-5 bg-emerald-50 rounded-2xl border border-emerald-100">
            <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Star className="w-4 h-4 text-emerald-600" />
              Partagez votre expérience
            </h4>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Étoiles interactives */}
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-9 h-9 transition-colors ${
                        star <= (hoverRating || rating)
                          ? 'text-yellow-400 fill-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
                {rating > 0 && (
                  <span className="ml-2 text-sm font-medium text-emerald-600">
                    {['', 'Très mauvais', 'Mauvais', 'Correct', 'Bon', 'Excellent'][rating]}
                  </span>
                )}
              </div>

              {/* Commentaire */}
              <div className="relative">
                <textarea
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder="Décrivez votre expérience avec ce cours..."
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-emerald-200 bg-white text-sm focus:outline-none focus:border-emerald-400 resize-none placeholder:text-gray-400"
                />
                <span className="absolute bottom-3 right-3 text-xs text-gray-300">
                  {comment.length}/500
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting || rating === 0}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition disabled:opacity-40 active:scale-95"
              >
                {submitting
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : <Send className="w-4 h-4" />
                }
                {submitting ? 'Publication...' : 'Publier mon avis'}
              </button>
            </form>
          </div>
        )}

        {/* Déjà évalué */}
        {isEnrolled && hasReviewed && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <p className="text-sm text-emerald-700 font-medium">Vous avez déjà laissé un avis pour ce cours.</p>
          </div>
        )}

        {/* ── Filtres par note ── */}
        {avis.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap mb-5">
            <button
              onClick={() => setFilter(0)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                filter === 0
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Tous ({avis.length})
            </button>
            {[5, 4, 3, 2, 1].map(star => {
              const cnt = avis.filter(a => Math.round(a.note) === star).length;
              if (cnt === 0) return null;
              return (
                <button
                  key={star}
                  onClick={() => setFilter(star)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    filter === star
                      ? 'bg-yellow-400 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <Star className="w-3 h-3 fill-current" /> {star} ({cnt})
                </button>
              );
            })}
          </div>
        )}

        {/* ── Liste des avis ── */}
        {filtered.length > 0 ? (
          <>
            <div className="space-y-3">
              {displayed.map((avis, idx) => (
                <ReviewCard key={avis._id || idx} avis={avis} />
              ))}
            </div>

            {filtered.length > 4 && (
              <button
                onClick={() => setShowAll(s => !s)}
                className="mt-4 w-full py-3 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:border-emerald-200 hover:text-emerald-600 transition"
              >
                {showAll
                  ? 'Voir moins'
                  : `Voir les ${filtered.length - 4} autres avis`
                }
              </button>
            )}
          </>
        ) : (
          <div className="text-center py-10">
            <MessageSquare className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">Aucun avis pour le moment.</p>
            {isEnrolled && !hasReviewed && (
              <p className="text-sm text-gray-400 mt-1">Soyez le premier à donner votre avis !</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// ── Page principale ────────────────────────────────────────────────────────────
export default function CourseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isAdminMode = searchParams.get('mode') === 'admin';

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [enrollmentData, setEnrollmentData] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [activeTab, setActiveTab] = useState('programme'); // 'programme' | 'avis'
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  const currentUser = authService.getCurrentUser();
  const userId = currentUser?._id;

  const formatDuree = (minutes) => {
    if (!minutes || isNaN(minutes) || minutes === 0) return "Non spécifié";
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h > 0 ? `${h}h ${m > 0 ? m + 'min' : ''}`.trim() : `${m} min`;
  };

  // ── Chargement cours + leçons ──
  useEffect(() => {
    const fetchCourseData = async () => {
      try {
        const token = localStorage.getItem('token');
        const config = { headers: token ? { Authorization: `Bearer ${token}` } : {} };

        const courseRes = await axios.get(apiPath(`/courses/${id}`), config);
        setCourse(courseRes.data.data || courseRes.data);

        const lessonsRes = await axios.get(apiPath(`/courses/${id}/lessons`), config);
        setLessons(lessonsRes.data.lessons || []);
      } catch (err) {
        setError("Erreur lors du chargement des données du cours");
        if (err.response?.status === 401) navigate('/login');
      } finally {
        setLoading(false);
      }
    };
    fetchCourseData();
  }, [id, navigate]);

  // ── Vérification inscription ──
  useEffect(() => {
    if (!userId || !course) return;

    // Seul un Étudiant a des inscriptions
    if (currentUser?.role !== 'Étudiant') {
      setIsEnrolled(false);
      return;
    }

    const check = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(apiPath('/inscriptions/me'), {
          headers: { Authorization: `Bearer ${token}` }
        });
        const enrolled = res.data.inscriptions.some(
          ins => String(ins.cours_id?._id || ins.cours_id) === String(id)
        );
        setIsEnrolled(enrolled);
      } catch {
        setIsEnrolled(course?.participants?.includes(userId) || false);
      }
    };
    check();
  }, [id, userId, course?._id]);

  // ── Progression ──
  useEffect(() => {
    if (!isEnrolled || !userId || currentUser?.role !== 'Étudiant') return;
    const fetch = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(apiPath(`/progress/course/${id}`), {
          headers: { Authorization: `Bearer ${token}` }
        });
        setEnrollmentData(res.data);
      } catch (err) {
        console.error('Erreur progression:', err);
      }
    };
    fetch();
  }, [id, isEnrolled, userId, currentUser?.role]);

  if (loading) return (
    <div className="flex justify-center items-center min-h-screen">
      <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
    </div>
  );
  if (error) return <div className="text-center py-20 text-red-500 font-semibold">{error}</div>;
  if (!course) return <div className="text-center py-20">Cours non trouvé.</div>;

  const imageSrc = course?.imageCours
    ? assetUrl(course.imageCours)
    : "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&h=400&fit=crop";

  const avgRating = course?.avis?.length > 0
    ? (course.avis.reduce((s, a) => s + (a.note || 0), 0) / course.avis.length).toFixed(1)
    : course?.rating || '0.0';

  // ── Inscription gratuite directe ──────────────────────────────────────────
  const handleFreeEnroll = async () => {
    if (!userId) { toast.error("Connectez-vous pour vous inscrire."); navigate('/login'); return; }
    setEnrolling(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(apiPath('/inscriptions'), { cours_id: id }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Inscription réussie ! 🎉");
      setIsEnrolled(true);
      setCourse(prev => ({ ...prev, participants: [...(prev?.participants || []), userId] }));
    } catch (err) {
      if (err.response?.data?.message?.includes('déjà inscrit')) {
        toast.success("Vous êtes déjà inscrit !"); setIsEnrolled(true);
      } else {
        toast.error(err.response?.data?.message || "Erreur lors de l'inscription");
      }
    } finally {
      setEnrolling(false);
    }
  };

  // ── Clic sur « S'inscrire » — choisit le flux selon le prix ───────────────
  const handleEnroll = () => {
    if (!userId) { toast.error("Connectez-vous pour vous inscrire."); navigate('/login'); return; }
    const isFree = !course?.prix || course.prix === 0;
    if (isFree) {
      handleFreeEnroll();
    } else {
      setShowPaymentModal(true);
    }
  };

  // ── Callback après paiement réussi ────────────────────────────────────────
  const handlePaymentSuccess = () => {
    setIsEnrolled(true);
    setCourse(prev => ({ ...prev, participants: [...(prev?.participants || []), userId] }));
    toast.success("Paiement effectué ! Vous êtes inscrit au cours. 🎉");
  };

  const handleUpdateStatus = async (status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(apiPath(`/admin/courses/${id}/status`), { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(status === 'approved' ? "Cours approuvé !" : "Cours refusé.");
      setCourse(prev => ({ ...prev, status }));
      setTimeout(() => navigate('/dashboard-admin'), 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur de mise à jour");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-center" />

      {/* Banner admin */}
      {isAdminMode && ['pending', 'brouillon', 'draft'].includes(course?.status) && (
        <div className="sticky top-0 bg-amber-100 border-b border-amber-300 shadow-md p-3 z-[100] flex flex-col sm:flex-row sm:items-center justify-between px-4 sm:px-8 gap-3">
          <p className="font-bold text-amber-900 flex items-center gap-2">
            <span className="w-2 h-2 bg-amber-600 rounded-full animate-pulse" />
            Mode Aperçu Administrateur — Cours en attente
          </p>
          <div className="flex gap-2">
            <button onClick={() => handleUpdateStatus('rejected')} className="px-4 py-2 border border-red-500 text-red-700 bg-red-50 font-bold rounded-xl hover:bg-red-100 transition text-sm">Refuser</button>
            <button onClick={() => handleUpdateStatus('approved')} className="px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition text-sm shadow-md">Approuver & Publier</button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white shadow-md border-t-4 border-emerald-600">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-lg transition">
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          <h1 className="text-3xl font-extrabold text-emerald-700 tracking-wider">Safoua Academy</h1>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8">

        {/* ── Hero ── */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-6">
          <div className="relative h-64 bg-emerald-100">
            <img alt={course?.titre} className="w-full h-full object-cover" src={imageSrc} />
            <div className="absolute top-4 left-4">
              <span className="bg-emerald-600 text-white text-sm px-4 py-2 rounded-full font-semibold">
                {course?.niveau || "Expert"}
              </span>
            </div>
            <div className="absolute top-4 right-4 text-sm font-semibold text-emerald-800 bg-white/80 px-3 py-1 rounded">
              {course?.categorie}
            </div>
          </div>

          <div className="p-6">
            <div className="flex items-start justify-between mb-4 flex-wrap gap-4">
              <div className="flex items-center gap-4">
                {course?.enseignant && (
                  <img
                    src={course.enseignant.image ? assetUrl(course.enseignant.image) : `https://ui-avatars.com/api/?name=${encodeURIComponent(course.enseignant.nom || course.enseignant.firstName || 'User')}&background=10b981&color=fff`}
                    alt={course.enseignant.nom || course.enseignant.firstName}
                    className="w-12 h-12 rounded-full object-cover border-2 border-emerald-100 cursor-pointer hover:border-emerald-500 transition-colors shadow-sm"
                    onClick={() => navigate(`/teacher/${course.enseignant._id || course.enseignant_id}`)}
                  />
                )}
                <div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-1">{course?.titre}</h2>
                  <p className="text-gray-600 flex items-center gap-1">
                    Par {course?.enseignant ? (
                      <span 
                        className="font-medium text-emerald-600 cursor-pointer hover:underline"
                        onClick={() => navigate(`/teacher/${course.enseignant._id || course.enseignant_id}`)}
                      >
                        {course.enseignant.nom || `${course.enseignant.firstName || ''} ${course.enseignant.lastName || ''}`.trim()}
                      </span>
                    ) : (
                      "L'instructeur"
                    )}
                  </p>
                </div>
              </div>
              {/* Note globale cliquable → onglet avis */}
              <button
                onClick={() => setActiveTab('avis')}
                className="flex items-center gap-2 hover:bg-yellow-50 px-3 py-2 rounded-xl transition group"
              >
                <Star className="w-6 h-6 text-yellow-400 fill-yellow-400" />
                <span className="text-2xl font-bold text-gray-900">{avgRating}</span>
                <span className="text-gray-500 text-sm">({course?.avis?.length || 0} avis)</span>
                <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-emerald-500 transition" />
              </button>
            </div>

            <p className="text-gray-700 mb-6">{course?.description}</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <StatIcon icon={<Clock />} label="Durée" value={formatDuree(course?.dureeTotale)} />
              <StatIcon icon={<Users />} label="Étudiants" value={course?.participants?.length || 0} />
              <StatIcon icon={<BookOpen />} label="Leçons" value={`${course?.nbLecons || 0} leçons`} />
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-200 flex-wrap gap-4">
              <div>
                <p className="text-3xl font-bold text-emerald-600">
                  {course?.prix === 0 ? "Gratuit" : `${course?.prix} €`}
                </p>
                <p className="text-sm text-gray-500">Prix unique</p>
              </div>
              {isAdminMode ? (
                <button
                  onClick={() => navigate(`/cours/${id}/lecon/${lessons[0]?._id}`)}
                  className="bg-purple-600 text-white px-6 py-3 rounded-xl hover:bg-purple-700 transition font-bold text-sm shadow-md flex items-center gap-2"
                >
                  👁️ Prévisualiser la leçon
                </button>
              ) : isEnrolled || (currentUser?.role === 'Enseignant' && (course?.enseignant_id === userId || course?.enseignant?._id === userId || course?.enseignant === userId)) || currentUser?.role === 'Admin' ? (
                <button
                  onClick={() => navigate(`/cours/${id}/lecon/${lessons[0]?._id}`)}
                  className="bg-emerald-600 text-white px-8 py-3 rounded-lg hover:bg-emerald-700 transition font-semibold text-lg"
                >
                  Consultez la leçon
                </button>
              ) : currentUser?.role === 'Étudiant' ? (
                <button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="flex items-center gap-2 bg-emerald-600 text-white px-8 py-3 rounded-lg hover:bg-emerald-700 transition font-semibold text-lg disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {enrolling ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Inscription...</>
                  ) : course?.prix && course.prix > 0 ? (
                    <><CreditCard className="w-5 h-5" /> S'inscrire — {course.prix} €</>
                  ) : (
                    "S'inscrire gratuitement"
                  )}
                </button>
              ) : (
                 <button disabled className="bg-gray-100 text-gray-500 px-6 py-3 rounded-xl font-bold text-sm border border-gray-200 cursor-not-allowed">
                  Inscription réservée aux étudiants
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ── Objectifs & Prérequis ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <SectionList title="Objectifs d'apprentissage" items={course?.objectifs} icon={<CheckCircle className="text-emerald-600" />} />
          <SectionList title="Prérequis" items={course?.prerequis} icon={<FileText className="text-emerald-600" />} />
        </div>

        {/* ── Onglets Programme / Avis / Discussion ── */}
        <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-xl w-fit">
          {[
            { key: 'programme', label: 'Programme', icon: <BookOpen className="w-4 h-4" /> },
            { key: 'avis', label: `Avis (${course?.avis?.length || 0})`, icon: <MessageSquare className="w-4 h-4" /> },
            { key: 'discussion', label: 'Discussion', icon: <Users className="w-4 h-4" /> },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === tab.key
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Contenu de l'onglet actif ── */}
        {activeTab === 'programme' && (
          <CourseProgram
            lessons={lessons}
            courseId={course?._id}
            isEnrolled={isEnrolled || isAdminMode || currentUser?.role === 'Admin' || (currentUser?.role === 'Enseignant' && (course?.enseignant_id === userId || course?.enseignant?._id === userId || course?.enseignant === userId))}
            enrollmentData={enrollmentData}
          />
        )}
        {activeTab === 'avis' && (
          <ReviewsSection
            course={course}
            userId={userId}
            isEnrolled={isEnrolled}
            onCourseUpdate={setCourse}
          />
        )}
        {activeTab === 'discussion' && (
          <div className="h-[600px] mb-6">
            <CourseChat courseId={id} currentUser={currentUser} />
          </div>
        )}
      </div>

      <ChatbotWidget />

      {/* ── Modal Stripe ── */}
      <StripePaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        courseId={id}
        courseTitle={course?.titre}
        amount={course?.prix}
        onEnrollmentSuccess={handlePaymentSuccess}
      />
    </div>
  );
}
