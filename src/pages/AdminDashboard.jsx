import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  BookOpen, Users, GraduationCap, LayoutDashboard, CreditCard,
  Award, FileText, Menu, Bell, Settings, X, MessageSquare, AlertTriangle
} from 'lucide-react';

// Importer les sous-composants
import AdminOverview from '../components/admin/sections/AdminOverview';
import AdminCourses from '../components/admin/sections/AdminCourses';
import AdminStudents from '../components/admin/sections/AdminStudents';
import AdminApplications from '../components/admin/sections/AdminApplications';
import AdminPayments from '../components/admin/sections/AdminPayments';
import AdminQuizzes from '../components/admin/sections/AdminQuizzes';
import AdminCertificates from '../components/admin/sections/AdminCertificates';
import AdminChat from '../components/admin/sections/AdminChat';
import AdminReports from '../components/admin/sections/AdminReports';
import HadithDuJour from '../components/HadithDuJour';

// Importer les mocks au lieu d'avoir tout en dur dans ce fichier
import {
  STATS, COURSES, STUDENTS, TEACHERS_PENDING, PAYMENTS, QUIZ_DATA, CERTIFICATES, MODULES_SAMPLE
} from '../components/admin/AdminMockData';

const NAV_ITEMS = [
  { key: 'dashboard',    label: 'Tableau de bord',         icon: LayoutDashboard },
  { key: 'cours',        label: 'Cours',                   icon: BookOpen },
  { key: 'etudiants',    label: 'Étudiants',               icon: Users },
  { key: 'enseignants',  label: 'Candidatures Enseignants', icon: GraduationCap },
  { key: 'paiements',    label: 'Paiements',                icon: CreditCard },
  { key: 'quiz',         label: 'Quiz & Évaluations',       icon: Award },
  { key: 'certificats',  label: 'Certificats',              icon: FileText },
  { key: 'chat',         label: 'Discussions',              icon: MessageSquare },
  { key: 'reports',      label: 'Signalements',             icon: AlertTriangle },
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ─────────────────────────────────────────────
  // ETATS
  // ─────────────────────────────────────────────
  const [stats, setStats] = useState(STATS);
  const [overviewStats, setOverviewStats] = useState(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  // null = global, 0..11 = mois
  const [selectedMonth, setSelectedMonth] = useState(null);

  const [courses, setCourses] = useState([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);
  const [coursesError, setCoursesError] = useState(null);
  const [students, setStudents] = useState(STUDENTS);
  const [pendingTeachers, setPendingTeachers] = useState([]);
  const [isLoadingTeachers, setIsLoadingTeachers] = useState(true);
  const [teachersError, setTeachersError] = useState(null);
  const [payments, setPayments] = useState(PAYMENTS);
  const [quizzes, setQuizzes] = useState(QUIZ_DATA);
  const [certificates, setCertificates] = useState(CERTIFICATES);
  const [modulesSample] = useState(MODULES_SAMPLE);

  // ── Fetch Statistiques Tableau de Bord ──
  useEffect(() => {
    const fetchOverviewStats = async () => {
      try {
        const token = localStorage.getItem('token');
        setOverviewLoading(true);
        const params = selectedMonth !== null ? { month: selectedMonth } : {};
        const { data } = await axios.get('/api/admin/overview-stats', {
          headers: { Authorization: `Bearer ${token}` },
          params,
        });
        setOverviewStats(data);
      } catch (err) {
        console.error('Erreur overview stats', err);
      } finally {
        setOverviewLoading(false);
      }
    };
    fetchOverviewStats();
  }, [selectedMonth]);

  // Hook pour charger les données réelles de l'API
  useEffect(() => {
    const fetchPendingTeachers = async () => {
      try {
        const token = localStorage.getItem('token');
        setIsLoadingTeachers(true);
        const { data } = await axios.get('/api/admin/teachers/pending', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        // Mappage des champs du backend (nom_complet -> nom, etc.)
        const mappedTeachers = data.teachers.map(t => ({
          id: t._id,
          nom: t.nom_complet,
          email: t.email,
          image: t.image,
          specialite: t.specialite || 'Non précisée',
          experience: t.biographie || 'Non précisée',
          cv: !!t.cvPath,
          cvPath: t.cvPath,
          inscrit: t.createdAt ? new Date(t.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Date inconnue'
        }));
        
        setPendingTeachers(mappedTeachers);
      } catch (err) {
        console.error("Erreur de récupération des candidatures", err);
        setTeachersError(err.response?.data?.message || 'Erreur lors du chargement des candidatures.');
      } finally {
        setIsLoadingTeachers(false);
      }
    };

    fetchPendingTeachers();
  }, []);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem('token');
        setIsLoadingCourses(true);
        const { data } = await axios.get('/api/admin/courses', {
          headers: { Authorization: `Bearer ${token}` }
        });

        // Map backend
        const mappedCourses = data.courses.map(c => ({
          ...c,
          id: c._id,
          enseignant: c.prof || c.enseignant_id?.nom_complet || 'Non assigné',
          etudiants: c.participants?.length || 0,
          modules: c.modules?.length || 0,
          statut: c.status // ex: 'pending', 'approved', 'publié'
        }));

        setCourses(mappedCourses);
      } catch (err) {
        setCoursesError(err.response?.data?.message || 'Erreur lors du chargement des cours.');
      } finally {
        setIsLoadingCourses(false);
      }
    };
    fetchCourses();
  }, []);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const token = localStorage.getItem('token');
        const { data } = await axios.get('/api/admin/students', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        const mappedStudents = data.students.map(s => ({
          id: s._id,
          nom: s.nom,
          email: s.email,
          totalCoursInscrits: s.totalCoursInscrits || 0,
          totalLeconsCompletees: s.totalLeconsCompletees || 0,
          totalLecons: s.totalLecons || 0,
          totalTimeSpent: s.totalTimeSpent || 0,
          inscrit: s.inscrit,
          statut: s.isActive,
          // Adding dummy defaults for missing fields used elsewhere if needed, but not needed in new table
        }));
        
        setStudents(mappedStudents);
      } catch (err) {
        console.error('Erreur lors du chargement des étudiants.', err);
      }
    };
    fetchStudents();
  }, []);

  // ─────────────────────────────────────────────
  // HANDLERS GLOBAUX : Exemples de fonctions gérant la mutation côté parent
  // ─────────────────────────────────────────────

  // -- Cours
  const handleAddCourse = () => {};
  
  const handleUpdateCourseStatus = async (id, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`/api/admin/courses/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourses(prev => prev.map(c => c.id === id ? { ...c, statut: status } : c));
    } catch (err) {
      console.error("Erreur mise à jour statut cours", err);
      alert(err.response?.data?.message || "Erreur de mise à jour");
    }
  };

  const handleAddRemarque = async (courseId, texte) => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.post(`/api/admin/courses/${courseId}/remarque`, { texte }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Mettre à jour les remarques localement
      setCourses(prev => prev.map(c =>
        c.id === courseId ? { ...c, remarques: data.remarques } : c
      ));
      return data;
    } catch (err) {
      console.error('Erreur addRemarque', err);
      throw err;
    }
  };

  const handleUpdateCourse = () => {};
  const handleDeleteCourse = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/admin/courses/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourses(courses.filter(c => c.id !== id));
    } catch (error) {
       console.error("Erreur suppression cours", error);
    }
  };

  // -- Etudiants
  const handleAddStudent = () => {};
  const handleUpdateStudent = () => {};
  const handleDeleteStudent = (id) => setStudents(students.filter(s => s.id !== id));

  // -- Enseignants (Candidatures)
  const updateTeacherStatus = async (id, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`/api/admin/teachers/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Mettre à jour l'état local après succès
      setPendingTeachers(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      console.error("Erreur de mise à jour du statut", err);
      alert(err.response?.data?.message || "Une erreur est survenue lors de la mise à jour.");
    }
  };

  const handleAcceptTeacher = (id) => updateTeacherStatus(id, 'approved');
  const handleRejectTeacher = (id) => updateTeacherStatus(id, 'rejected');

  // ─────────────────────────────────────────────
  // SWITCH CONTENU
  // ─────────────────────────────────────────────
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div>
            <div className="px-6 pt-6 pb-2">
              <HadithDuJour />
            </div>
            <AdminOverview
              overviewStats={overviewStats}
              overviewLoading={overviewLoading}
              selectedMonth={selectedMonth}
              onMonthChange={setSelectedMonth}
              topCourses={[...courses].sort((a, b) => b.etudiants - a.etudiants).slice(0, 4)}
              recentStudents={students.slice(0, 5)}
              pendingTeachers={pendingTeachers}
            />
          </div>
        );
      case 'cours':
        return (
          <AdminCourses 
            courses={courses} 
            modulesSample={modulesSample}
            onAddCourse={handleAddCourse}
            onUpdateCourse={handleUpdateCourse}
            onDeleteCourse={handleDeleteCourse}
            onUpdateStatus={handleUpdateCourseStatus}
            onAddRemarque={handleAddRemarque}
            isLoading={isLoadingCourses}
            error={coursesError}
          />
        );
      case 'etudiants':
        return (
          <AdminStudents 
            students={students} 
            courses={courses}
            onAddStudent={handleAddStudent}
            onUpdateStudent={handleUpdateStudent}
            onDeleteStudent={handleDeleteStudent}
          />
        );
      case 'enseignants':
        return (
          <AdminApplications 
            pendingTeachers={pendingTeachers} 
            onAcceptTeacher={handleAcceptTeacher}
            onRejectTeacher={handleRejectTeacher}
            isLoading={isLoadingTeachers}
            error={teachersError}
          />
        );
      case 'paiements':
        return <AdminPayments />;
      case 'quiz':
        return (
          <AdminQuizzes 
            quizzes={quizzes} 
            courses={courses}
            onAddQuiz={() => {}}
          />
        );
      case 'certificats':
        return (
          <AdminCertificates 
            certificates={certificates}
            onDeliverCertificate={() => {}}
            onDownloadCertificate={() => {}}
          />
        );
      case 'chat':
        return <AdminChat />;
      case 'reports':
        return <AdminReports />;
      default:
        return <div>Section introuvable</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans">
      {/* Overlay mobile */}
      {sidebarOpen && <div className="fixed inset-0 z-20 bg-black/30 md:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed md:sticky top-0 left-0 h-screen w-72 z-30 flex flex-col bg-white border-r border-gray-100 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        {/* Logo */}
        <div className="px-6 py-5 bg-emerald-700 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-emerald-200 font-semibold">Admin</p>
            <p className="text-base font-extrabold text-white leading-none">Safoua Academy</p>
          </div>
          <button className="ml-auto md:hidden text-white/70 hover:text-white" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <p className="px-3 text-[10px] uppercase tracking-widest text-gray-400 font-semibold mb-2">Gestion</p>
          <div className="space-y-0.5">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
              const isPending = key === 'cours' && courses.filter(c => c.statut === 'pending').length > 0;
              const pendingCount = courses.filter(c => c.statut === 'pending').length;
              return (
                <button
                  key={key}
                  onClick={() => { setActiveTab(key); setSidebarOpen(false); }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${activeTab === key ? 'bg-emerald-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="flex-1 text-left">{label}</span>
                  {isPending && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${activeTab === key ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-700'}`}>
                      {pendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Footer sidebar */}
        <div className="px-4 py-4 border-t border-gray-100">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs flex-shrink-0">AD</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800 truncate">Administrateur</p>
              <p className="text-xs text-gray-400">admin@safoua.tn</p>
            </div>
            <Settings className="w-4 h-4 text-gray-400 flex-shrink-0" />
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Topbar */}
        <header className="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 sm:px-6 py-3 flex items-center gap-4">
          <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2 rounded-xl hover:bg-gray-100">
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
          <div className="flex-1">
            <h2 className="font-extrabold text-gray-800 text-sm">
              {NAV_ITEMS.find(n => n.key === activeTab)?.label}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button className="relative p-2 rounded-xl hover:bg-gray-100">
              <Bell className="w-5 h-5 text-gray-500" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto w-full">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
