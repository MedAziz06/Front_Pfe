import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, Star, Clock, Users, BookOpen, CheckCircle, FileText, ChevronRight } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import CourseProgram from '../components/CourseProgram';
import authService from '../services/authService';
import ChatbotWidget from '../components/ChatbotWidget';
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

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const currentUser = authService.getCurrentUser();
  const userId = currentUser?._id;

  const formatDuree = (minutes) => {
    if (!minutes || isNaN(minutes) || minutes === 0) return "Non spécifié";
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) return `${hours}h ${mins > 0 ? mins + 'min' : ''}`.trim();
    return `${mins} min`;
  };

  useEffect(() => {
    const fetchCourseData = async () => {
      try {
        const token = localStorage.getItem('token');
        const config = {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        };
        
        // Fetch course details
        const courseRes = await axios.get(`http://localhost:5000/api/courses/${id}`, config);
        setCourse(courseRes.data.data ? courseRes.data.data : courseRes.data);

        // Fetch course lessons
        const lessonsRes = await axios.get(`http://localhost:5000/api/courses/${id}/lessons`, config);
        setLessons(lessonsRes.data.lessons || []);

      } catch (err) {
        console.error("Erreur lors du chargement des données:", err);
        setError("Erreur lors du chargement des données du cours");
        if (err.response?.status === 401) {
           navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchCourseData();
  }, [id, navigate]);

  const isEnrolled = course?.participants?.includes(userId);

  useEffect(() => {
    const fetchEnrollment = async () => {
      // Fetch l'enrollment uniquement si connecté et inscrit
      if (isEnrolled && userId) {
        try {
          const token = localStorage.getItem('token');
          // On ajoute un try catch silencieux car seuls les rôles étudiants sont autorisés (un enseignant n'y aura pas accès par défaut)
          const res = await axios.get(`http://localhost:5000/api/enrollments/course/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setEnrollmentData(res.data);
        } catch (err) {
          console.warn("Impossible de récupérer l'enrollment (non étudiant ou erreur interne)", err);
        }
      }
    };
    fetchEnrollment();
  }, [id, isEnrolled, userId]);

  if (loading) return <div className="flex justify-center items-center min-h-screen text-emerald-600 font-bold">Chargement...</div>;
  if (error) return <div className="text-center py-20 text-red-500 font-semibold">{error}</div>;
  if (!course) return <div className="text-center py-20">Cours non trouvé.</div>;

  // Gestion de l'image (Backend vs fallback statique)
  const imageSrc = course?.imageCours 
    ? (course.imageCours.startsWith('http') ? course.imageCours : `http://localhost:5000/${course.imageCours}`)
    : "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&h=400&fit=crop";
  const hasReviewed = course?.avis?.some(a => String(a.etudiant_id) === String(userId));

  const handleEnroll = async () => {
    if (!userId) {
      toast.error("Veuillez vous connecter pour vous inscrire.");
      navigate('/login');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:5000/api/courses/${id}/enroll`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Inscription réussie !");
      setCourse(prev => ({ ...prev, participants: [...(prev?.participants || []), userId] }));
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de l'inscription");
    }
  };

  const handleUpdateStatus = async (status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`http://localhost:5000/api/admin/courses/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(status === 'approved' ? "Cours approuvé et publié !" : "Cours refusé.");
      setCourse(prev => ({...prev, status}));
      setTimeout(() => {
        navigate('/dashboard-admin'); 
      }, 1500);
    } catch(err) {
      toast.error(err.response?.data?.message || "Erreur de mise à jour");
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error("Veuillez sélectionner une note.");
      return;
    }
    try {
      setSubmittingReview(true);
      const token = localStorage.getItem('token');
      const res = await axios.post(`http://localhost:5000/api/courses/${id}/review`, {
        note: rating,
        commentaire: comment
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Avis ajouté avec succès !");
      setCourse(res.data.course);
      setRating(0);
      setComment('');
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de l'ajout de l'avis");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-center" />

      {/* Barre de Validation pour Admin (En HAUT) */}
      {isAdminMode && (course?.status === 'pending' || course?.status === 'brouillon' || course?.status === 'draft') && (
        <div className="sticky top-0 bg-amber-100 border-b border-amber-300 shadow-md p-3 z-[100] flex flex-col sm:flex-row sm:items-center justify-between px-4 sm:px-8 gap-3">
          <p className="font-bold text-amber-900 flex items-center gap-2">
            <span className="w-2 h-2 bg-amber-600 rounded-full animate-pulse"></span> 
            Mode Aperçu Administrateur — Ce cours est en attente
          </p>
          <div className="flex gap-2 sm:gap-4">
            <button 
              onClick={() => handleUpdateStatus('rejected')} 
              className="px-4 py-2 border border-red-500 text-red-700 bg-red-50 font-bold rounded-xl hover:bg-red-100 transition whitespace-nowrap text-sm bg-white"
            >
              Refuser
            </button>
            <button 
              onClick={() => handleUpdateStatus('approved')} 
              className="px-4 py-2 bg-emerald-600 border border-emerald-600 font-bold text-white rounded-xl hover:bg-emerald-700 transition whitespace-nowrap text-sm shadow-md"
            >
              Approuver & Publier
            </button>
          </div>
        </div>
      )}

      <header className="bg-white shadow-md border-t-4 border-emerald-600">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-lg transition">
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          <h1 className="text-3xl font-extrabold text-emerald-700 tracking-wider">Safoua Academy</h1>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-6">
          <div className="relative h-64 bg-emerald-100">
            <img alt={course?.titre || "Image du cours"} className="w-full h-full object-cover" src={imageSrc} />
            <div className="absolute top-4 left-4">
              <span className="bg-emerald-600 text-white text-sm px-4 py-2 rounded-full font-semibold">
                {course?.niveau || "Expert"}
              </span>
            </div>
            {/* Affichage de la catégorie également pour plus de dynamisme */}
            <div className="absolute top-4 right-4 text-sm font-semibold text-emerald-800 bg-white/80 px-3 py-1 rounded">
              {course?.categorie}
            </div>
          </div>
          
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">{course?.titre}</h2>
                <p className="text-gray-600">Par {course?.enseignant ? `${course.enseignant.firstName || ''} ${course.enseignant.lastName || ''}` : "L'instructeur"}</p>
              </div>
              <div className="flex items-center gap-1">
                <Star className="w-6 h-6 text-yellow-400 fill-yellow-400" />
                <span className="text-2xl font-bold text-gray-900">{course?.rating || "0"}</span>
                <span className="text-gray-500">({course?.nbAvis || 0})</span>
              </div>
            </div>

            <p className="text-gray-700 mb-6">{course?.description}</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <StatIcon icon={<Clock />} label="Durée" value={formatDuree(course?.dureeTotale)} />
              <StatIcon icon={<Users />} label="Étudiants" value={course?.participants?.length || 0} />
              <StatIcon icon={<BookOpen />} label="Leçons" value={`${course?.nbLecons || 0} leçons`} />
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <div>
                <p className="text-3xl font-bold text-emerald-600">{course?.prix === 0 ? "Gratuit" : `${course?.prix} €`}</p>
                <p className="text-sm text-gray-500">Prix unique</p>
              </div>
              {isAdminMode ? (
                <button disabled className="bg-gray-100 text-gray-500 px-6 py-3 rounded-xl font-bold flex items-center justify-center text-sm border border-gray-200 cursor-not-allowed">
                  Bouton désactivé en mode aperçu
                </button>
              ) : isEnrolled ? (
                <button 
                  onClick={() => navigate(`/cours/${id}/lecon/${lessons[0]?._id}`)}
                  className="bg-emerald-600 text-white px-8 py-3 rounded-lg hover:bg-emerald-700 transition font-semibold text-lg"
                >
                  Continuez la leçon
                </button>
              ) : (
                <button 
                  onClick={handleEnroll}
                  className="bg-emerald-600 text-white px-8 py-3 rounded-lg hover:bg-emerald-700 transition font-semibold text-lg"
                >
                  S'inscrire maintenant
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Objectifs & Prérequis */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <SectionList title="Objectifs d'apprentissage" items={course?.objectifs} icon={<CheckCircle className="text-emerald-600" />} />
          <SectionList title="Prérequis" items={course?.prerequis} icon={<FileText className="text-emerald-600" />} />
        </div>

        {/* Rating Section */}
        {isEnrolled && !hasReviewed && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Laisser un avis</h3>
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    <Star
                      className={`w-8 h-8 transition-colors ${
                        star <= (hoverRating || rating)
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Partagez votre expérience avec ce cours..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none"
                rows="4"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition font-semibold disabled:opacity-50"
              >
                {submittingReview ? "Envoi..." : "Envoyer l'avis"}
              </button>
            </form>
          </div>
        )}

        {/* Programme du cours */}
        <CourseProgram lessons={lessons} courseId={course?._id} isEnrolled={isEnrolled || isAdminMode} enrollmentData={enrollmentData} />
      </div>
      
{/* 🌟 LE CHATBOT EST ICI : Il sera donc visible sur TOUTES les pages de ce Layout */}
      <ChatbotWidget />
    </div>
  );
}

// Composants utilitaires pour éviter la répétition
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