import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft, Play, Download, FileText, Headphones,
  CheckCircle, PlayCircle, Clock, PartyPopper, Award, ChevronRight
} from 'lucide-react';
import QuizPlayer from '../components/QuizPlayer';
import ChatbotWidget from '../components/ChatbotWidget';
import FlashcardPlayer from '../components/FlashcardPlayer';
import { LayoutGrid } from 'lucide-react';
import { apiPath, assetUrl } from '../services/api';

const LessonPlayer = () => {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const initialVideoIndex = location.state?.videoIndex || 0;

  // Récupérer l'utilisateur pour vérifier s'il est Admin
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'Admin';

  // ── États principaux ─────────────────────────────────────────────────────
  const [lesson, setLesson] = useState(null);
  const [activeVideoUrl, setActiveVideoUrl] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [courseLessons, setCourseLessons] = useState([]);

  // ── États de progression ─────────────────────────────────────────────────
  const [watchedVideos, setWatchedVideos] = useState(new Set()); // Set de videoId strings
  const [lessonComplete, setLessonComplete] = useState(false);   // depuis la DB
  const [showQuiz, setShowQuiz] = useState(false);
  const [showFinished, setShowFinished] = useState(false);       // "Leçon terminée 🎉"
  const [progressSaved, setProgressSaved] = useState(false);
  const [videoDuration, setVideoDuration] = useState(0);
  const [dbPercentage, setDbPercentage] = useState(0);           // % réel stocké en DB
const [flashcards, setFlashcards]       = useState(null);
const [flashLoading, setFlashLoading]   = useState(false);
const [activeTab, setActiveTab]         = useState('videos'); // 'videos' | 'flashcards'

useEffect(() => {
  if (!lessonId || lessonId === 'undefined') return;
  const fetchFlashcards = async () => {
    setFlashLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(
        apiPath(`/ai/flashcards/${lessonId}`),
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // exists:false → pas de flashcards pour cette leçon (normal)
      const fcData = res.data.exists ? res.data.flashcard : null;
      setFlashcards(fcData);
    } catch {
      setFlashcards(null); // pas de flashcards = normal
    } finally {
      setFlashLoading(false);
    }
  };
  fetchFlashcards();
}, [lessonId]);

useEffect(() => {
  if (!courseId) return;
  const fetchCourseLessons = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: token ? { Authorization: `Bearer ${token}` } : {} };
      const res = await axios.get(apiPath(`/courses/${courseId}/lessons`), config);
      setCourseLessons(res.data.lessons || []);
    } catch (err) {
      console.error("Erreur chargement liste leçons:", err);
    }
  };
  fetchCourseLessons();
}, [courseId]);
  // ── Refs heartbeat ───────────────────────────────────────────────────────
  const currentTimeRef   = useRef(0);    // position courante en secondes (sans re-render)
  const durationRef      = useRef(0);    // durée totale en secondes
  const isSavingRef      = useRef(false); // verrou anti-doublon
  const heartbeatRef     = useRef(null);  // identifiant de l'interval
  const lastSentTimeRef  = useRef(0);    // dernière position envoyée (pour calculer additionalTime)
  const totalSentTimeRef = useRef(0);    // cumul local du temps envoyé pendant la session

  // ── Helpers vidéo ────────────────────────────────────────────────────────
  const getVideoId  = (v) => v?._id || null;
  const getVideoUrl = (v) => typeof v === 'string' ? v : v?.url || '';
  const getVideoTitle = (v, idx) =>
    typeof v === 'string' ? `Partie ${idx + 1}` : (v?.titre || `Partie ${idx + 1}`);
  const getVideoDuration = (v) => {
    if (typeof v === 'string' || !v?.duree) return null;
    const num = Number(v.duree); // duree est en MINUTES (stocké par CreerCours)
    if (isNaN(num) || num === 0) return null;
    if (num >= 60) {
      const h = Math.floor(num / 60);
      const m = num % 60;
      return m > 0 ? `${h}h ${m}min` : `${h}h`;
    }
    return `${num} min`;
  };

  // ── Charger la progression de la leçon depuis la DB ──────────────────────
  // Récupère watchedVideos, lessonComplete ET le lastTime pour reprendre la vidéo
  const fetchLessonProgress = useCallback(async () => {
    if (!lessonId || !courseId || isAdmin) return;
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(
        apiPath(`/progress/lesson-progress/${lessonId}?coursId=${courseId}`),
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const { watchedVideos: wv, lessonComplete: lc, percentage: pct, lastTime: lt } = res.data;
      setWatchedVideos(new Set(wv || []));
      setLessonComplete(!!lc);
      // Contrainte sécurité : jamais < 0 ni > 100
      const safePct = Math.min(100, Math.max(0, Number(pct) || 0));
      setDbPercentage(safePct);
      // Reprendre la vidéo à la dernière position connue
      if (lt && lt > 0) {
        currentTimeRef.current = Math.max(0, Number(lt));
      }
      if (lc) setProgressSaved(true);
    } catch (err) {
      console.warn('Impossible de charger la progression (étudiant non inscrit ?):', err.response?.data || err.message);
    }
  }, [lessonId, courseId]);

  // ── Charger la leçon + la progression au montage ─────────────────────────
  useEffect(() => {
    const fetchLesson = async () => {
      if (!lessonId || lessonId === 'undefined') return;

      setShowQuiz(false);
      setShowFinished(false);
      setWatchedVideos(new Set());
      setLessonComplete(false);
      setProgressSaved(false);

      try {
        setLoading(true);
        const res = await axios.get(apiPath(`/lessons/${lessonId}`));
        setLesson(res.data);

        if (res.data.videos && res.data.videos.length > 0) {
          const safeIndex = initialVideoIndex < res.data.videos.length ? initialVideoIndex : 0;
          setActiveVideoUrl(res.data.videos[safeIndex]);
          setActiveIndex(safeIndex);
        }
      } catch (err) {
        console.error('Erreur chargement leçon:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLesson().then(() => fetchLessonProgress());
  }, [lessonId]);

  // ── Heartbeat : sauvegarde % + $inc additionalTime toutes les 30s ────────
  // CRITIQUE : on utilise $inc côté serveur → jamais de remplacement du temps
  const saveVideoProgress = useCallback(async (forcedTime = null) => {
    if (isAdmin) return; // L'admin ne sauvegarde pas de progression
    const duration = durationRef.current;
    const current  = currentTimeRef.current;
    if (!duration || duration === 0) return;
    if (isSavingRef.current) return;
    if (!courseId || !lessonId) return;

    // Contrainte sécurité : % jamais négatif ni > 100, et on évite NaN
    const rawPct     = duration > 0 ? (current / duration) * 100 : 0;
    const percentage = Math.min(100, Math.max(0, rawPct));

    // Calcul du temps additionnel depuis le dernier heartbeat
    // On évite les valeurs négatives (seek arrière, etc.)
    const elapsed        = Math.max(0, current - lastSentTimeRef.current);
    const additionalTime = forcedTime !== null
      ? Math.max(0, forcedTime)
      : Math.min(elapsed, 35); // cap à 35s (légèrement > 30s pour la tolérance)

    lastSentTimeRef.current  = current;
    totalSentTimeRef.current += additionalTime;

    isSavingRef.current = true;
    try {
      const token = localStorage.getItem('token');
      // On appelle la route atomique qui fait $inc + $max en une seule opération
      const res = await axios.patch(
        apiPath('/progress/update-lesson'),
        {
          courseId,
          lessonId,
          percentage,          // $max côté serveur → jamais de régression
          lastTime: Math.floor(current),
          additionalTime       // $inc côté serveur → jamais de remplacement
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Mettre à jour l'UI avec la valeur réelle de la DB
      if (res.data.percentage !== undefined) {
        setDbPercentage(Math.min(100, Math.max(0, res.data.percentage)));
      }

      if (res.data.lessonComplete && !lessonComplete) {
        setLessonComplete(true);
        setProgressSaved(true);
        if (lesson?.quiz?.questions?.length > 0) {
          setShowQuiz(true);
        } else {
          setShowFinished(true);
        }
      }
    } catch (err) {
      console.warn('Heartbeat échoué:', err.response?.data || err.message);
    } finally {
      isSavingRef.current = false;
    }
  }, [courseId, lessonId, lessonComplete, lesson]);

  // ── Interval heartbeat 30s + nettoyage au changement de vidéo ────────────
  useEffect(() => {
    // Reset des refs à chaque changement de vidéo/leçon
    currentTimeRef.current   = 0;
    durationRef.current      = 0;
    isSavingRef.current      = false;
    lastSentTimeRef.current  = 0;

    heartbeatRef.current = setInterval(() => {
      saveVideoProgress();
    }, 30_000);

    return () => {
      // Sauvegarder le résidu au démontage pour ne rien perdre
      saveVideoProgress();
      clearInterval(heartbeatRef.current);
    };
  }, [activeIndex, lessonId, saveVideoProgress]);

  // ── Flush final quand la leçon est complète (via checkbox ou fin de vidéo) ──
  // Utilise saveVideoProgress (déjà défini) pour l'écriture atomique.
  // Pas de double appel API — juste une mise à jour d'état + dernier heartbeat.
  const totalVideos = lesson?.videos?.length || 0;

  const handleLessonComplete = useCallback(async () => {
    if (progressSaved) return;
    setProgressSaved(true);
    setLessonComplete(true);
    
    if (totalVideos === 0) {
      try {
        const token = localStorage.getItem('token');
        await axios.patch(
          apiPath('/progress/update-progress'),
          { courseId, lessonId, completee: true },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } catch (err) {
        console.warn('Erreur completion texte:', err);
      }
    } else {
      await saveVideoProgress(0); // additionalTime=0 (déjà comptabilisé par l'interval)
    }
  }, [progressSaved, saveVideoProgress, totalVideos, courseId, lessonId]);

  // ── Appel API : marquer une vidéo comme vue ───────────────────────────────
  const markVideoAsWatched = useCallback(async (video) => {
    if (isAdmin) return null; // L'admin ne marque pas de progression
    const videoId = getVideoId(video);
    if (!videoId || !courseId || !lessonId) return null;
    if (watchedVideos.has(videoId.toString())) return null; // déjà vue

    try {
      const token = localStorage.getItem('token');
      const res = await axios.patch(
        apiPath('/progress/update-progress'),
        { courseId, lessonId, videoId: videoId.toString() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return {
        watchedVideos: res.data.lessonProgress?.watchedVideos || [],
        lessonComplete: res.data.lessonProgress?.completee,
        progression: res.data.progression
      };
    } catch (err) {
      console.error('Erreur markVideoAsWatched:', err.response?.data || err.message);
      return null;
    }
  }, [courseId, lessonId, watchedVideos]);

  // ── Handler : clic manuel sur checkbox ───────────────────────────────────
  const handleCheckboxClick = async (e, video, index) => {
    e.stopPropagation(); // ne pas changer la vidéo active
    const videoId = getVideoId(video);
    if (!videoId) return;

    // Toggle local optimiste
    const newSet = new Set(watchedVideos);
    const vid = videoId.toString();

    if (newSet.has(vid)) {
      // Décocher n'est pas persisté (on ne supprime pas côté serveur)
      return;
    }

    newSet.add(vid);
    setWatchedVideos(newSet);

    const result = await markVideoAsWatched(video);
    if (result) {
      setWatchedVideos(new Set(result.watchedVideos));
      if (result.lessonComplete) {
        await handleLessonComplete(); // flush final, pas de double appel API
        // Déclencher Quiz ou Panel terminé
        if (lesson?.quiz?.questions?.length > 0) {
          setShowQuiz(true);
        } else {
          setShowFinished(true);
        }
      }
    }
  };

  // ── Handler : fin naturelle d'une vidéo ──────────────────────────────────
  const handleVideoEnded = async () => {
    const video = lesson?.videos?.[activeIndex];
    const videoId = getVideoId(video);
    if (!videoId) return;

    // Màj locale
    const newSet = new Set(watchedVideos);
    newSet.add(videoId.toString());
    setWatchedVideos(newSet);

    const result = await markVideoAsWatched(video);
    if (result) {
      const finalSet = new Set(result.watchedVideos);
      setWatchedVideos(finalSet);

      if (result.lessonComplete) {
        await handleLessonComplete(); // flush final
        if (lesson?.quiz?.questions?.length > 0) {
          setShowQuiz(true);
        } else {
          setShowFinished(true);
        }
      }
    } else {
      // Si appel API échoue (non inscrit), on déclenche quand même localement
      if (lesson?.videos && newSet.size === lesson.videos.length) {
        if (lesson?.quiz?.questions?.length > 0) {
          setShowQuiz(true);
        } else {
          setShowFinished(true);
        }
      }
    }
  };

  const currentUrl = activeVideoUrl ? getVideoUrl(activeVideoUrl) : '';
  const actualWatchedCount = Math.min(watchedVideos.size, totalVideos);
  // Afficher le maximum entre le % DB (réel) et le calcul local (vidéos cochées)
  // Contrainte sécurité : jamais négatif ni > 100
  const localPct    = totalVideos > 0 ? Math.round((actualWatchedCount / totalVideos) * 100) : 0;
  const progressPct = Math.min(100, Math.max(0, Math.max(localPct, dbPercentage)));

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Chargement de la leçon…</p>
        </div>
      </div>
    );
  }
  if (!lesson) return <div className="text-center p-10">Leçon introuvable.</div>;

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header className="bg-white shadow-md border-t-4 border-emerald-600 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-lg transition">
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          <h1 className="text-2xl font-extrabold text-emerald-700 tracking-wider uppercase">
            Safoua Academy
          </h1>

          {/* Badge Mode Admin */}
          {isAdmin && (
            <span className="ml-auto flex items-center gap-2 bg-purple-100 text-purple-700 text-sm font-bold px-3 py-1.5 rounded-full border border-purple-200">
              👁️ Mode prévisualisation (Admin)
            </span>
          )}

          {/* Badge leçon complétée */}
          {lessonComplete && !isAdmin && (
            <span className="ml-auto flex items-center gap-2 bg-emerald-100 text-emerald-700 text-sm font-bold px-3 py-1.5 rounded-full border border-emerald-200">
              <Award className="w-4 h-4" /> Leçon complétée ✓
            </span>
          )}
        </div>
      </header>

      {/* ── Toast de confirmation ────────────────────────────────────────── */}
      {progressSaved && !lessonComplete && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-lg shadow-emerald-200 animate-pulse">
          <CheckCircle className="w-5 h-5" />
          <span className="font-semibold text-sm">Progression sauvegardée !</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── COLONNE GAUCHE : LECTEUR & INFOS ──────────────────────────── */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-6">
              <div className="relative bg-black aspect-video flex-col flex justify-center">

                {/* Quiz Player */}
                {showQuiz ? (
                  <div className="w-full h-full bg-gray-50 overflow-y-auto">
                      <QuizPlayer
                        quizData={lesson.quiz}
                        courseId={courseId}
                        lessonId={lessonId}
                        isAdmin={isAdmin}
                        onQuizComplete={(score, isSuccess) => {
                          if (isSuccess && !isAdmin) {
                            setProgressSaved(true);
                          }
                          if (isSuccess) {
                            if (courseLessons.length > 0) {
                              const currentIndex = courseLessons.findIndex(l => l._id === lessonId);
                              if (currentIndex >= 0 && currentIndex < courseLessons.length - 1) {
                                const nextLessonId = courseLessons[currentIndex + 1]._id;
                                navigate(`/cours/${courseId}/lecon/${nextLessonId}`);
                              } else {
                                navigate(`/cours/${courseId}`);
                              }
                            } else {
                              navigate(`/cours/${courseId}`);
                            }
                          }
                        }}
                      />
                  </div>

                /* Panel "Leçon terminée" sans quiz */
                ) : showFinished ? (
                  <div className="w-full h-full bg-gradient-to-br from-emerald-50 to-teal-50 flex flex-col items-center justify-center gap-6 p-8">
                    <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center">
                      <PartyPopper className="w-12 h-12 text-emerald-500" />
                    </div>
                    <div className="text-center">
                      <h2 className="text-2xl font-extrabold text-emerald-700 mb-2">
                        Leçon terminée 🎉
                      </h2>
                      <p className="text-gray-500 text-sm max-w-sm">
                        Félicitations ! Vous avez regardé toutes les vidéos de cette leçon.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        if (courseLessons.length > 0) {
                          const currentIndex = courseLessons.findIndex(l => l._id === lessonId);
                          if (currentIndex >= 0 && currentIndex < courseLessons.length - 1) {
                            const nextLessonId = courseLessons[currentIndex + 1]._id;
                            navigate(`/cours/${courseId}/lecon/${nextLessonId}`);
                          } else {
                            navigate(`/cours/${courseId}`);
                          }
                        } else {
                          navigate(`/cours/${courseId}`);
                        }
                      }}
                      className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all active:scale-95"
                    >
                      {courseLessons.length > 0 && courseLessons.findIndex(l => l._id === lessonId) < courseLessons.length - 1 ? (
                        <>Leçon suivante <ChevronRight className="w-4 h-4" /></>
                      ) : (
                        <><ArrowLeft className="w-4 h-4" /> Retour au cours</>
                      )}
                    </button>
                  </div>

                /* Lecteur vidéo */
                ) : currentUrl ? (
                  <video
                    key={currentUrl}
                    controls
                    className="w-full h-full"
                    src={assetUrl(currentUrl)}
                    onLoadedMetadata={(e) => {
                      const dur = e.target.duration;
                      setVideoDuration(dur);
                      durationRef.current = dur;
                      // Reprendre à la dernière position connue en DB
                      const resume = currentTimeRef.current;
                      if (resume > 0 && resume < dur - 2) {
                        e.target.currentTime = resume;
                      }
                    }}
                    onTimeUpdate={(e) => {
                      currentTimeRef.current = e.target.currentTime;
                    }}
                    onPause={() => saveVideoProgress(null)}
                    onEnded={handleVideoEnded}
                    controlsList="nodownload"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-white">
                    Aucune vidéo disponible
                  </div>
                )}
              </div>
            </div>

            {/* Infos leçon */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{lesson.titre}</h2>
              {!showQuiz && !showFinished && (
                <p className="text-emerald-600 font-medium mb-4 italic">
                  En cours de lecture : {getVideoTitle(activeVideoUrl, activeIndex)}
                </p>
              )}
              <div className="prose max-w-none text-gray-700 border-t pt-4">
                {lesson.description || 'Aucune description pour cette leçon.'}
              </div>
            </div>
          </div>

          {/* ── COLONNE DROITE : SIDEBAR ───────────────────────────────────── */}
          <div className="space-y-6">

            {/* ── Bloc : Vidéos de la leçon ─────────────────────────────── */}
            {/* ── Onglets ──────────────────────────────────────────────── */}
<div className="bg-white rounded-xl shadow-sm overflow-hidden border-l-4 border-emerald-500">

  {/* Tabs */}
  <div className="flex border-b border-gray-100">
    <button
      onClick={() => setActiveTab('videos')}
      className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition ${
        activeTab === 'videos'
          ? 'text-emerald-700 border-b-2 border-emerald-500 bg-emerald-50/50'
          : 'text-gray-400 hover:text-gray-600'
      }`}
    >
      <PlayCircle size={16} /> Vidéos
    </button>
    <button
      onClick={() => setActiveTab('flashcards')}
      className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition ${
        activeTab === 'flashcards'
          ? 'text-amber-600 border-b-2 border-amber-400 bg-amber-50/50'
          : 'text-gray-400 hover:text-gray-600'
      }`}
    >
      <LayoutGrid size={16} /> Flashcards
      {flashcards && (
        <span className="text-[10px] bg-amber-100 text-amber-700 font-bold px-1.5 py-0.5 rounded-full">
          {flashcards.cartes.length}
        </span>
      )}
    </button>
  </div>

  <div className="p-4">

    {/* ── TAB VIDÉOS ── */}
    {activeTab === 'videos' && (
      <>
        <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <PlayCircle className="text-emerald-600 w-4 h-4" />
            Vidéos de la leçon
          </span>
          {lesson.quiz?.questions?.length > 0 && (
            <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-1 rounded-md font-semibold">
              Quiz inclus
            </span>
          )}
        </h3>

        {/* Barre de progression */}
        {!isAdmin && (
          <div className="mb-4">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-semibold text-gray-500">Progression</span>
              <span className="text-xs font-bold text-emerald-600">
                {actualWatchedCount}/{totalVideos} vidéo{totalVideos > 1 ? 's' : ''} vue{actualWatchedCount > 1 ? 's' : ''}
              </span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-500 to-teal-400 h-2 rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-right text-xs text-gray-400 mt-1">{progressPct}%</p>
          </div>
        )}

        {/* Liste vidéos */}
        <div className="space-y-2">
          {lesson.videos?.map((video, index) => {
            const videoId   = getVideoId(video)?.toString();
            const isWatched = videoId ? watchedVideos.has(videoId) : false;
            const isActive  = activeIndex === index && !showQuiz && !showFinished;
            return (
              <div
                key={index}
                className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                  isActive
                    ? 'bg-emerald-50 border-emerald-200 ring-1 ring-emerald-500'
                    : 'bg-white border-gray-100 hover:bg-gray-50'
                }`}
              >
                {!isAdmin && (
                  <button
                    title={isWatched ? 'Vidéo vue' : 'Marquer comme vue'}
                    onClick={(e) => handleCheckboxClick(e, video, index)}
                    className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                      isWatched
                        ? 'bg-emerald-500 border-emerald-500 shadow-sm shadow-emerald-200'
                        : 'border-gray-300 hover:border-emerald-400 bg-white'
                    }`}
                  >
                    {isWatched && <CheckCircle className="w-4 h-4 text-white" strokeWidth={3} />}
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowQuiz(false);
                    setShowFinished(false);
                    setActiveVideoUrl(video);
                    setActiveIndex(index);
                  }}
                  className="flex-1 text-left"
                >
                  <p className={`text-sm font-semibold leading-tight ${
                    isActive ? 'text-emerald-900' : isWatched ? 'text-gray-500' : 'text-gray-900'
                  }`}>
                    {getVideoTitle(video, index)}
                  </p>
                  {getVideoDuration(video) ? (
                    <p className="text-[11px] text-gray-400 font-medium flex items-center gap-1 mt-0.5">
                      <Clock size={9} /> {getVideoDuration(video)}
                    </p>
                  ) : (
                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-tighter">Vidéo MP4</p>
                  )}
                </button>
                {isActive && <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse flex-shrink-0" />}
              </div>
            );
          })}

          {lesson.quiz?.questions?.length > 0 && (
            <button
              onClick={() => { setShowQuiz(true); setShowFinished(false); }}
              className={`w-full mt-4 flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-all font-bold text-sm ${
                showQuiz
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-white border-emerald-200 text-emerald-600 hover:bg-emerald-50'
              }`}
            >
              Aller au Quiz
            </button>
          )}
        </div>
      </>
    )}

    {/* ── TAB FLASHCARDS ── */}
    {activeTab === 'flashcards' && (
      <div>
        <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
          <LayoutGrid size={16} className="text-amber-500" />
          Flashcards de la leçon
        </h3>
        {flashLoading ? (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : flashcards ? (
          <FlashcardPlayer cartes={flashcards.cartes} />
        ) : (
          <div className="flex flex-col items-center justify-center py-10 text-gray-400 gap-2">
            <LayoutGrid size={32} />
            <p className="text-sm text-center">Pas encore de flashcards pour cette leçon.</p>
          </div>
        )}
      </div>
    )}

  </div>
</div>

            {/* ── Bloc : Documents & Audio ───────────────────────────────── */}
            {(lesson.pdfPath || lesson.audioPath) && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Documents & Audio</h3>
                <div className="space-y-3">
                  {lesson.pdfPath && (
                    <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-red-500" />
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">Support PDF</p>
                          <p className="text-xs text-gray-500">Document de cours</p>
                        </div>
                      </div>
                      <a
                        href={assetUrl(lesson.pdfPath)}
                        download
                        className="text-gray-400 hover:text-emerald-600"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  )}
                  {lesson.audioPath && (
                    <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition">
                      <div className="flex items-center gap-3">
                        <Headphones className="w-5 h-5 text-blue-500" />
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">Fichier Audio</p>
                          <p className="text-xs text-gray-500">MP3</p>
                        </div>
                      </div>
                      <a
                        href={assetUrl(lesson.audioPath)}
                        download
                        className="text-gray-400 hover:text-emerald-600"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
      {/* 🌟 LE CHATBOT EST ICI : Il sera donc visible sur TOUTES les pages de ce Layout */}
            <ChatbotWidget />
    </div>
  );
};

export default LessonPlayer;
