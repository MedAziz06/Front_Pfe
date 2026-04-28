import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MessageSquare, X, Clock, CheckCircle, XCircle, Loader2, AlertCircle } from 'lucide-react';

// ─── Modal Remarques Admin ────────────────────────────────────────────────────
function RemarquesModal({ courseId, titreCours, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`http://localhost:5000/api/courses/${courseId}/remarques`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(res.data);
      } catch (err) {
        console.error('Erreur fetch remarques', err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [courseId]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-amber-100 font-semibold uppercase">Remarques de l'administrateur</p>
            <h3 className="text-white font-bold truncate max-w-xs">{titreCours}</h3>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">
          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 text-amber-500 animate-spin" /></div>
          ) : data?.remarques?.length > 0 ? (
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {data.remarques.map((r, i) => (
                <div key={i} className="bg-amber-50 border-l-4 border-amber-400 rounded-r-xl p-4">
                  <p className="text-sm text-gray-800 leading-relaxed">{r.texte}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(r.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <MessageSquare className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 font-medium">Aucune remarque pour ce cours.</p>
              <p className="text-xs text-gray-400 mt-1">L'administrateur n'a pas encore ajouté de commentaire.</p>
            </div>
          )}
          {data?.status && (
            <div className={`mt-4 p-3 rounded-xl text-sm font-semibold text-center ${
              data.status === 'approved' ? 'bg-green-50 text-green-700 border border-green-100'
              : data.status === 'rejected' ? 'bg-red-50 text-red-700 border border-red-100'
              : 'bg-amber-50 text-amber-700 border border-amber-100'
            }`}>
              Statut actuel : {data.status === 'approved' ? '✅ Approuvé' : data.status === 'rejected' ? '❌ Refusé' : '⏳ En attente'}
            </div>
          )}
        </div>
        <div className="px-6 pb-5 flex justify-end">
          <button onClick={onClose} className="px-5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl text-sm transition">Fermer</button>
        </div>
      </div>
    </div>
  );
}

export default function DashboardEnseignant() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('courses');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState(null);
  const [remarquesModal, setRemarquesModal] = useState(null); // { courseId, titre }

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">

      {/* Modal Remarques */}
      {remarquesModal && (
        <RemarquesModal
          courseId={remarquesModal.courseId}
          titreCours={remarquesModal.titre}
          onClose={() => setRemarquesModal(null)}
        />
      )}
      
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
                const status = course.status;
                const isPending = status === 'pending';
                const isRejected = status === 'rejected';
                const isApproved = status === 'approved' || status === 'publié';
                const badgeClasses = isApproved
                  ? 'bg-green-100 text-green-700 border border-green-200'
                  : isPending
                  ? 'bg-amber-100 text-amber-700 border border-amber-200'
                  : isRejected
                  ? 'bg-red-100 text-red-700 border border-red-200'
                  : 'bg-gray-100 text-gray-600 border border-gray-200';
                const badgeLabel = isApproved ? '✅ Publié' : isPending ? '⏳ En attente de validation' : isRejected ? '❌ Refusé' : 'Brouillon';
                const BadgeIcon = isApproved ? CheckCircle : isPending ? Clock : isRejected ? XCircle : AlertCircle;

                return (
                  <div
                    key={course._id}
                    className={`border rounded-xl p-4 hover:shadow-md transition cursor-pointer ${
                      isPending ? 'border-amber-200 bg-amber-50/30' :
                      isRejected ? 'border-red-200 bg-red-50/20' :
                      'border-gray-200 bg-white'
                    }`}
                    onClick={() => navigate(`/creercours/${course._id}`)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <h4 className="font-semibold text-gray-900 truncate">{course.titre}</h4>
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${badgeClasses}`}>
                            <BadgeIcon className="w-3 h-3" />
                            {badgeLabel}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>{formatStudentCount(Array.isArray(course.participants) ? course.participants.length : course.nbEtudiants)}</span>
                          <span className={(course.averageProgress || 0) > 50 ? 'text-emerald-600' : undefined}>
                            Progression: {course.averageProgress || 0}%
                          </span>
                        </div>
                        {isRejected && (
                          <p className="text-xs text-red-600 mt-2 font-medium">
                            ⚠️ Ce cours a été refusé. Consultez les remarques de l'admin puis soumettez à nouveau.
                          </p>
                        )}
                        {isPending && (
                          <p className="text-xs text-amber-600 mt-2 font-medium">
                            ⏳ En attente de validation par l'administrateur.
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
                        {(isPending || isRejected || isApproved) && (() => {
                          const unreadRemarquesCount = Array.isArray(course.remarques) ? course.remarques.filter(r => !r.lu).length : 0;
                          return (
                            <button
                              type="button"
                              onClick={(e) => { 
                                e.stopPropagation(); 
                                setRemarquesModal({ courseId: course._id, titre: course.titre }); 
                                // Marquer localement comme lu
                                setCourses(prev => prev.map(c => 
                                  c._id === course._id && c.remarques 
                                    ? { ...c, remarques: c.remarques.map(r => ({ ...r, lu: true })) } 
                                    : c
                                ));
                              }}
                              className="relative px-3 py-2 border border-amber-200 text-amber-700 bg-amber-50 rounded-lg hover:bg-amber-100 transition text-xs font-semibold flex items-center gap-1.5"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              Voir remarques
                              {unreadRemarquesCount > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white shadow-sm ring-2 ring-white">
                                  {unreadRemarquesCount}
                                </span>
                              )}
                            </button>
                          );
                        })()}
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleDelete(course._id); }}
                          className="px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition text-sm font-semibold flex items-center gap-2"
                        >
                          Supprimer
                        </button>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); navigate(`/creercours/${course._id}`); }}
                          className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-sm font-semibold flex items-center gap-2"
                        >
                          Modifier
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