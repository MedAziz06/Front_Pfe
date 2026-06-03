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
                          <span className="text-sm font-bold text-emerald-600">{Math.min(100, course.progress || course.progression || 0)}%</span>
                          {expandedCourse === courseId ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </div>
                      </div>
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 transition-all" style={{ width: `${Math.min(100, course.progress || course.progression || 0)}%` }}></div>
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
                                <span className="font-semibold">{Math.min(100, lesson.progress || lesson.percentage || 0)}%</span>
                              </div>
                              <div className="w-full h-1.5 bg-gray-200 rounded-full">
                                <div className={`h-full ${(lesson.progress || lesson.percentage) >= 100 ? 'bg-emerald-400' : 'bg-emerald-300'}`} style={{ width: `${Math.min(100, lesson.progress || lesson.percentage || 0)}%` }}></div>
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
        /* ── VUE QUIZ & RÉSULTATS ── */
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Mes Résultats de Quiz</h2>

          <div className="space-y-8">
            {coursesProgress?.map((course) => {
              const courseLessons = course?.lessons || course?.lessonsProgress || [];
              const currentQuizResults = (course?.quizResults?.length > 0 ? course.quizResults : globalQuizResults) || [];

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

                        const result = [...currentQuizResults]
                          .filter(r => (r?.lessonId?._id || r?.lessonId)?.toString() === lessonIdString)
                          .sort((a, b) => new Date(b?.completedAt || 0) - new Date(a?.completedAt || 0))[0];

                        if (!result) return null;

                        const firstScore  = result?.firstScore ?? result?.score ?? 0;
                        const lastScore   = result?.lastScore  ?? result?.score ?? 0;
                        const attempts    = result?.attempts   ?? 1;
                        const isSuccess   = lastScore >= 70;
                        const firstSuccess = firstScore >= 70;

                        return (
                          <div key={lessonIdString} className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition bg-white">
                            {/* En-tête leçon */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
                              <div className="flex items-center gap-3">
                                <h4 className="font-semibold text-gray-900">
                                  {lesson?.title || lesson?.lesson_id?.title || "Quiz complété"}
                                </h4>
                                {isSuccess ? (
                                  <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-semibold">Réussi</span>
                                ) : (
                                  <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full font-semibold">À revoir</span>
                                )}
                              </div>
                              {/* Nombre de tentatives */}
                              <div className="flex items-center gap-1 bg-blue-50 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full border border-blue-100">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                                {attempts} tentative{attempts > 1 ? 's' : ''}
                              </div>
                            </div>

                            {/* Grille des 3 scores */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

                              {/* Score 1ère tentative */}
                              <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 text-center">
                                <p className="text-xs text-amber-600 font-medium mb-1 flex items-center justify-center gap-1">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>
                                  1ère tentative
                                </p>
                                <p className={`text-2xl font-bold ${firstSuccess ? 'text-emerald-600' : 'text-red-500'}`}>
                                  {firstScore}%
                                </p>
                                <p className="text-xs text-gray-400 mt-1">
                                  {result?.firstPassedAt ? new Date(result.firstPassedAt).toLocaleDateString('fr-FR') : '—'}
                                </p>
                              </div>

                              {/* Nombre de répétitions */}
                              <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-center">
                                <p className="text-xs text-blue-600 font-medium mb-1 flex items-center justify-center gap-1">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                                  Répétitions
                                </p>
                                <p className="text-2xl font-bold text-blue-700">{attempts}</p>
                                <p className="text-xs text-gray-400 mt-1">
                                  fois passé
                                </p>
                              </div>

                              {/* Dernier score */}
                              <div className={`border rounded-lg p-3 text-center ${isSuccess ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
                                <p className={`text-xs font-medium mb-1 flex items-center justify-center gap-1 ${isSuccess ? 'text-emerald-600' : 'text-red-500'}`}>
                                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg>
                                  Dernier score
                                </p>
                                <p className={`text-2xl font-bold ${isSuccess ? 'text-emerald-600' : 'text-red-500'}`}>
                                  {lastScore}%
                                </p>
                                <p className="text-xs text-gray-400 mt-1">
                                  {result?.completedAt ? new Date(result.completedAt).toLocaleDateString('fr-FR') : '—'}
                                </p>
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
