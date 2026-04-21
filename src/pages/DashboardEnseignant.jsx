import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function DashboardEnseignant() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('courses');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState(null);

  const handleDelete = async (courseId) => {
    const confirmed = window.confirm(
      'Êtes-vous sûr de vouloir supprimer ce cours ?',
    );
    if (!confirmed) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/courses/${courseId}`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : '',
          Accept: 'application/json',
        },
      });

      setCourses((prev) =>
        Array.isArray(prev) ? prev.filter((c) => c._id !== courseId) : [],
      );
    } catch (err) {
      console.error('Erreur API:', err);
      setError("Impossible de supprimer le cours pour le moment.");
    }
  };

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:5000/api/courses/my-courses', {
          headers: {
            Authorization: token ? `Bearer ${token}` : '',
            Accept: 'application/json',
          },
        });
        console.log('Status de la réponse:', response.status);
        console.log('Full Backend Response:', response.data);

        const data = response.data;
        const normalizedCourses = Array.isArray(data)
          ? data
          : Array.isArray(data?.courses)
          ? data.courses
          : [];

        console.log(
          'Nombre de cours reçus:',
          Array.isArray(normalizedCourses) ? normalizedCourses.length : 0
        );

        setCourses(normalizedCourses);
    } catch (err) {
      if (typeof err?.response?.data === 'string' && err.response.data.trim().toLowerCase().startsWith('<!doctype html')) {
        console.error("Erreur de routage: Le frontend a répondu à la place du backend.");
      }
      setError("Impossible de charger vos cours pour le moment.");
      setCourses([]);
    } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  useEffect(() => {
    if (activeTab !== 'analytics') return;

    const fetchStats = async () => {
      setStatsLoading(true);
      setStatsError(null);
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(
          'http://localhost:5000/api/analytics/teacher-stats',
          {
            headers: {
              Authorization: token ? `Bearer ${token}` : '',
              Accept: 'application/json',
            },
          },
        );
        setStats(res.data || null);
      } catch (err) {
        console.error('Erreur API stats:', err);
        setStats(null);
        setStatsError("Impossible de charger les statistiques pour le moment.");
      } finally {
        setStatsLoading(false);
      }
    };

    fetchStats();
  }, [activeTab]);

  const handleCreateCourse = () => {
    navigate('/creercours');
  };

  const formatStudentCount = (n) => {
    const value = Number(n) || 0;
    return `${value} ${value === 1 ? 'étudiant' : 'étudiants'}`;
  };

  return (
    // J'ai retiré la balise <header> de ton code original car tu as déjà 
    // un composant <Header /> global dans ton fichier App.jsx !
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      
      {/* En-tête de la page */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-3xl font-bold text-gray-900">Espace Enseignant</h2>
        <button
          type="button"
          onClick={handleCreateCourse}
          className="bg-emerald-600 text-white px-6 py-3 rounded-lg hover:bg-emerald-700 transition font-semibold flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
            <path d="M5 12h14"></path>
            <path d="M12 5v14"></path>
          </svg>
          Créer un cours
        </button>
      </div>

      {/* Onglets */}
      <div className="flex items-center gap-4 mb-6">
        <button
          type="button"
          onClick={() => setActiveTab('courses')}
          className={`px-6 py-3 rounded-lg font-semibold transition ${
            activeTab === 'courses'
              ? 'bg-emerald-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50 shadow-sm border border-gray-100'
          }`}
        >
          Mes cours
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`px-6 py-3 rounded-lg font-semibold transition ${
            activeTab === 'analytics'
              ? 'bg-emerald-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50 shadow-sm border border-gray-100'
          }`}
        >
          Analytiques
        </button>
      </div>

      {activeTab === 'courses' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Mes cours</h3>
          <div className="space-y-4">
            {loading && (
              <p className="text-sm text-gray-500">Chargement de vos cours...</p>
            )}

            {error && !loading && (
              <p className="text-sm text-red-500">{error}</p>
            )}

            {!loading && !error && courses.length === 0 && (
              <p className="text-sm text-gray-500">
                Vous n'avez pas encore créé de cours.
              </p>
            )}

            {!loading &&
              !error &&
              Array.isArray(courses) &&
              courses.map((course) => {
                const isPublished = course.status === 'publié';
                const badgeClasses = isPublished
                  ? 'bg-green-100 text-green-700'
                  : 'bg-yellow-100 text-yellow-700';

                return (
                  <div
                    key={course._id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                    onClick={() => navigate(`/creercours/${course._id}`)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-semibold text-gray-900">
                            {course.titre}
                          </h4>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-semibold ${badgeClasses}`}
                          >
                            {isPublished ? 'Publié' : 'Brouillon'}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>
                            {formatStudentCount(
                              Array.isArray(course.participants)
                                ? course.participants.length
                                : course.nbEtudiants,
                            )}
                          </span>
                          <span
                            className={
                              (course.averageProgress || 0) > 50
                                ? 'text-emerald-600'
                                : undefined
                            }
                          >
                            Progression: {course.averageProgress || 0}%
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(course._id);
                          }}
                          className="px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition text-sm font-semibold flex items-center gap-2"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="w-4 h-4"
                          >
                            <path d="M3 6h18"></path>
                            <path d="M8 6V4h8v2"></path>
                            <path d="M19 6l-1 14H6L5 6"></path>
                            <path d="M10 11v6"></path>
                            <path d="M14 11v6"></path>
                          </svg>
                          Supprimer
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/modifier-cours/${course._id}`);
                          }}
                          className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-sm font-semibold flex items-center gap-2"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="w-4 h-4"
                          >
                            <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"></path>
                          </svg>
                          Modifier
                        </button>
                        <button className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-sm font-semibold flex items-center gap-2">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="w-4 h-4"
                          >
                            <path d="M3 3v16a2 2 0 0 0 2 2h16"></path>
                            <path d="M18 17V9"></path>
                            <path d="M13 17V5"></path>
                            <path d="M8 17v-3"></path>
                          </svg>
                          Statistiques
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Analytiques</h3>
          {statsLoading && (
            <p className="text-sm text-gray-500 mb-6">
              Chargement des statistiques...
            </p>
          )}

          {statsError && !statsLoading && (
            <p className="text-sm text-red-500 mb-6">{statsError}</p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Total Students */}
            <div className="rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-6 h-6"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">Total étudiants</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats?.totalStudents ?? '—'}
                </p>
              </div>
            </div>

            {/* Revenus Totaux */}
            <div className="rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-6 h-6"
                >
                  <path d="M4 10h16"></path>
                  <path d="M4 14h16"></path>
                  <path d="M8 6h8"></path>
                  <path d="M8 18h8"></path>
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">Revenus totaux</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats?.totalRevenue != null ? `${stats.totalRevenue} €` : '0 €'}
                </p>
              </div>
            </div>

            {/* Average Rating */}
            <div className="rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-6 h-6"
                >
                  <polygon points="12 2 15 9 22 9 17 14 19 21 12 17 5 21 7 14 2 9 9 9 12 2"></polygon>
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">Note moyenne</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats?.avgRating != null ? `${stats.avgRating}/5` : '—'}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <h4 className="text-lg font-bold text-gray-900 mb-3">
              Performance des cours
            </h4>
            {!statsLoading && !statsError && (!stats?.courses || stats.courses.length === 0) ? (
              <p className="text-sm text-gray-500">
                Aucun cours trouvé pour l'instant.
              </p>
            ) : (
              <div className="border border-gray-100 rounded-xl overflow-hidden">
                <div className="grid grid-cols-12 bg-gray-50 px-4 py-3 text-xs font-semibold text-gray-600">
                  <div className="col-span-7">Cours</div>
                  <div className="col-span-3 text-right">Étudiants</div>
                  <div className="col-span-2 text-right">Note</div>
                </div>
                {(stats?.courses || []).slice(0, 5).map((c) => (
                  <div
                    key={c._id}
                    className="grid grid-cols-12 px-4 py-3 border-t border-gray-100 text-sm"
                  >
                    <div className="col-span-7 font-semibold text-gray-900 truncate">
                      {c.titre}
                    </div>
                    <div className="col-span-3 text-right text-gray-700">
                      {c.studentCount ?? 0}
                    </div>
                    <div className="col-span-2 text-right text-gray-700">
                      {c.avgRating != null ? c.avgRating : '—'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}