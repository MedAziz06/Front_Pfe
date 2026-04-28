import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2, ChevronDown, ChevronUp, Clock, BookOpen,
  Award, Target, Loader2, AlertCircle, FileText
} from 'lucide-react';
import ChatbotWidget from '../components/ChatbotWidget';

const StudentProgress = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('progression');
  const [expandedCourse, setExpandedCourse] = useState(null);
  const [statsGlobale, setStatsGlobale] = useState(null);
  const [coursesProgress, setCoursesProgress] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [globalQuizResults, setGlobalQuizResults] = useState([]);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const token = localStorage.getItem('token');

        const { data } = await axios.get('/api/progress/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        });

        // Debug : Regarde dans la console (F12) à quoi ressemble vraiment "data" !
        console.log("Données reçues du backend:", data);

        setStatsGlobale(data.statsGlobale || {});
        
        // ── DÉDUPLICATION FRONTEND (Sécurité) ──
        const rawCourses = Array.isArray(data.coursesProgress) ? data.coursesProgress : (Array.isArray(data) ? data : []);
        const seenCourses = new Map();
        rawCourses.forEach(c => {
            const cId = c.id || c._id || c.cours_id;
            if (cId && !seenCourses.has(cId)) {
                seenCourses.set(cId, c);
            }
        });
        setCoursesProgress(Array.from(seenCourses.values()));
        
        setGlobalQuizResults(Array.isArray(data.quizResults) ? data.quizResults : []);

      } catch (err) {
        console.error('Erreur chargement progression:', err);
        setError(err.response?.data?.message || 'Impossible de charger les données.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const toggleCourse = (id) => {
    setExpandedCourse(prev => prev === id ? null : id);
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
      <Loader2 size={48} className="text-emerald-600 animate-spin" />
      <p className="text-gray-500 font-medium">Chargement de votre progression...</p>
    </div>
  );

  if (error) return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-red-50 p-8 rounded-xl text-center">
        <AlertCircle size={48} className="text-red-400 mx-auto mb-4" />
        <p className="text-red-600 font-semibold">{error}</p>
      </div>
    </div>
  );

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const pourcentage = statsGlobale?.pourcentage ?? 0;
  const strokeDashoffset = circumference - (circumference * pourcentage) / 100;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* ── ONGLETS (TABS) ── */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => setActiveTab('progression')}
          className={`px-6 py-3 rounded-lg font-semibold transition ${activeTab === 'progression'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
        >
          Progression
        </button>
        <button
          onClick={() => setActiveTab('quiz')}
          className={`px-6 py-3 rounded-lg font-semibold transition ${activeTab === 'quiz'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
        >
          Quiz & Résultats
        </button>
      </div>

      {activeTab === 'progression' ? (
        <>
          {/* ── VUE PROGRESSION ── */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Progression globale</h2>
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="relative w-32 h-32 flex-shrink-0">
                <svg className="transform -rotate-90 w-32 h-32">
                  <circle cx="64" cy="64" r={radius} stroke="#e5e7eb" strokeWidth="12" fill="none" />
                  <circle cx="64" cy="64" r={radius} stroke="#10b981" strokeWidth="12" fill="none"
                    strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-1000 ease-out" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl font-bold text-emerald-600">{pourcentage}%</span>
                </div>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 flex-1 w-full">
                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                  <div className="flex items-center gap-2 mb-1">
                    <BookOpen size={16} className="text-emerald-600" />
                    <p className="text-sm text-gray-600">Leçons</p>
                  </div>
                  <p className="text-2xl font-bold text-emerald-700">{statsGlobale?.leconsCompletees || 0} / {statsGlobale?.leconsTotales || 0}</p>
                </div>
                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock size={16} className="text-emerald-600" />
                    <p className="text-sm text-gray-600">Temps passé</p>
                  </div>
                  <p className="text-2xl font-bold text-emerald-700">{statsGlobale?.tempsPasse || '0h'}</p>
                </div>
                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                  <div className="flex items-center gap-2 mb-1">
                    <Award size={16} className="text-emerald-600" />
                    <p className="text-sm text-gray-600">Quiz réussis</p>
                  </div>
                  <p className="text-2xl font-bold text-emerald-700">{statsGlobale?.quizReussis || 0}</p>
                </div>
                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                  <div className="flex items-center gap-2 mb-1">
                    <Target size={16} className="text-emerald-600" />
                    <p className="text-sm text-gray-600">Score moyen</p>
                  </div>
                  <p className="text-2xl font-bold text-emerald-700">{statsGlobale?.scoreMoyen || 0}%</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Progression par cours</h3>
            <div className="space-y-4">
              {coursesProgress.map((course) => {
                // S'adapte au modèle Mongoose (lessonsProgress) ou au format transformé (lessons)
                const courseLessons = course.lessons || course.lessonsProgress || [];
                const courseId = course.id || course._id || course.cours_id;

                return (
                  <div key={courseId} className="border border-gray-200 rounded-lg overflow-hidden">
                    <button
                      onClick={() => toggleCourse(courseId)}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        navigate(`/course/${courseId}`);
                      }}
                      className="w-full p-4 bg-white hover:bg-gray-50 text-left select-none cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          {course.progress === 100 || course.progression === 100 ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <div className="w-5 h-5 rounded-full border-2 border-gray-300"></div>}
                          <h4 className="font-semibold text-gray-900">{course.title || course.cours_id?.title || 'Cours'}</h4>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-sm font-bold text-emerald-600">{course.progress || course.progression || 0}%</span>
                          {expandedCourse === courseId ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </div>
                      </div>
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 transition-all" style={{ width: `${course.progress || course.progression || 0}%` }}></div>
                      </div>
                    </button>
                    {expandedCourse === courseId && (
                      <div className="bg-gray-50/80 border-t px-4 py-3 space-y-3">
                        {courseLessons.map((lesson) => {
                          const lessonId = lesson.id || (typeof lesson.lesson_id === 'object' ? lesson.lesson_id?._id : lesson.lesson_id) || lesson._id;
                          return (
                            <div
                              key={lessonId || Math.random()}
                              className="pl-8 select-none cursor-pointer hover:bg-emerald-50 rounded py-2 transition-colors"
                              onDoubleClick={(e) => {
                                e.stopPropagation();
                                if (lessonId) navigate(`/cours/${courseId}/lecon/${lessonId}`);
                              }}
                            >
                              <div className="flex justify-between text-sm mb-1">
                                <span className="text-gray-600">{lesson.title || lesson.lesson_id?.title || "Leçon"}</span>
                                <span className="font-semibold">{lesson.progress || lesson.percentage || 0}%</span>
                              </div>
                              <div className="w-full h-1.5 bg-gray-200 rounded-full">
                                <div className={`h-full ${(lesson.progress || lesson.percentage) === 100 ? 'bg-emerald-400' : 'bg-emerald-300'}`} style={{ width: `${lesson.progress || lesson.percentage || 0}%` }}></div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        /* ── VUE QUIZ & RÉSULTATS (CORRIGÉE POUR MONGOOSE) ── */
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Mes Résultats de Quiz</h2>

          <div className="space-y-8">
            {coursesProgress?.map((course) => {
              // 1. Gérer les différences de nommage dues à Mongoose
              const courseLessons = course?.lessons || course?.lessonsProgress || [];

              // TRÈS IMPORTANT: Les résultats de quiz peuvent être dans le cours (car c'est un document Enrollment Mongoose) ou dans le state global
              const currentQuizResults = (course?.quizResults?.length > 0 ? course.quizResults : globalQuizResults) || [];

              // 2. On trouve les leçons de ce cours qui ont un résultat
              const lessonsWithQuizzes = courseLessons.filter(lesson => {
                const lessonIdString = (lesson?.lesson_id?._id || lesson?.lesson_id || lesson?.id || lesson?._id)?.toString();
                return currentQuizResults.some(result =>
                  (result?.lessonId?._id || result?.lessonId)?.toString() === lessonIdString
                );
              });

              return (
                <div key={course?.id || course?._id || Math.random()} className="space-y-4">
                  <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                    <BookOpen className="text-emerald-600" size={20} />
                    <h3 className="text-lg font-bold text-gray-800">{course?.title || course?.cours_id?.title || "Cours"}</h3>
                  </div>

                  <div className="grid gap-4">
                    {lessonsWithQuizzes?.length > 0 ? (
                      lessonsWithQuizzes.map((lesson) => {
                        const lessonIdString = (lesson?.lesson_id?._id || lesson?.lesson_id || lesson?.id || lesson?._id)?.toString();

                        // 3. On récupère le score (le plus récent)
                        const result = [...currentQuizResults]
                          .filter(r => (r?.lessonId?._id || r?.lessonId)?.toString() === lessonIdString)
                          .sort((a, b) => new Date(b?.completedAt || 0) - new Date(a?.completedAt || 0))[0];

                        if (!result) return null;

                        return (
                          <div key={lessonIdString} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition bg-white">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <h4 className="font-semibold text-gray-900">
                                    {lesson?.title || lesson?.lesson_id?.title || "Quiz complété"}
                                  </h4>
                                  {(result?.score ?? 0) >= 70 ? (
                                    <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-semibold">Réussi</span>
                                  ) : (
                                    <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full font-semibold">À revoir</span>
                                  )}
                                </div>
                                <div className="flex items-center gap-4 text-sm text-gray-600">
                                  <span className="flex items-center gap-1">
                                    <FileText size={14} /> Score: {result?.score ?? 0}/100
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Clock size={14} />
                                    {new Date(result?.completedAt || Date.now()).toLocaleDateString('fr-FR')}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-4 self-end sm:self-center">
                                <div className="text-right">
                                  <p className={`text-2xl font-bold ${(result?.score ?? 0) >= 70 ? 'text-emerald-600' : 'text-red-500'}`}>
                                    {result?.score ?? 0}%
                                  </p>
                                  <p className="text-xs text-gray-500">Score</p>
                                </div>
                                <button className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-sm font-semibold">
                                  Détails
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-sm text-gray-400 italic pl-6">Aucun quiz complété pour ce cours.</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <ChatbotWidget />
    </div>
  );
};

export default StudentProgress;