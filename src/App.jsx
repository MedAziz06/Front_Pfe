import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from './components/Header';
import HeaderEtudiant from './components/HeaderEtudiant';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboardenseignant1 from './pages/Dashboardenseignant1';
import CreerCours from './pages/CreerCours';
import Catalogue from './pages/Catalogue';
import CourseDetails from './pages/CourseDetails';
import LessonPlayer from './pages/LessonPlayer';
import AdminDashboard from './pages/AdminDashboard';
import VerifyOTP from './pages/VerifyOTP';
import CompleteGoogleSignup from './pages/CompleteGoogleSignup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import StudentProgress from './pages/StudentProgress';
import MesCertificats from './pages/Mescertificats';
import Profile from './components/Profile';
import TajweedCorrection from './pages/TajweedCorrection';
import Communaute from './pages/Communaute';
import authService from './services/authService';
import ReportButton from './components/ReportButton';
import TeacherProfile from './pages/TeacherProfile';
import LiveRoom from './pages/LiveRoom';

// ─── Utilitaire : décodage du rôle depuis le JWT ───────────────────────────
function getRoleFromToken() {
  try {
    const token = localStorage.getItem('token');
    if (!token) return null;
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.role || null;
  } catch {
    return null;
  }
}
// ─── Protection des routes privées ─────────────────────────────────────────
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};

// ─── Layout principal : choisit le bon header selon le rôle ────────────────
function AppLayout() {
  const location = useLocation();

  // ── Pages d'authentification : pas de header ni footer ──────────────────
  const authExactPaths = ['/login', '/register', '/forgot-password', '/complete-google-signup'];
  const authPrefixes = ['/reset-password', '/verify-otp'];

  const isAuthPage =
    authExactPaths.includes(location.pathname) ||
    authPrefixes.some(prefix => location.pathname.startsWith(prefix));

  // Pages exactes de l'espace étudiant
  const studentExactPaths = ['/catalogue', '/progression', '/mes-certificats', '/communaute'];
  // Préfixes des routes dynamiques étudiant (détails cours, leçon)
  const studentPrefixes = ['/cours/', '/course/'];

  const isStudentPage =
    studentExactPaths.includes(location.pathname) ||
    studentPrefixes.some(prefix => location.pathname.startsWith(prefix));

  const currentUser = authService.getCurrentUser();
  const canReport = currentUser && (currentUser.role === 'Étudiant' || currentUser.role === 'Enseignant');

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header conditionnel : masqué sur les pages d'auth */}
      {!isAuthPage && (isStudentPage ? <HeaderEtudiant /> : <Header />)}

      <main className="flex-grow">
        <Routes>
          {/* --- Routes Publiques --- */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/complete-google-signup" element={<CompleteGoogleSignup />} />
          <Route path="/verify-otp" element={<VerifyOTP />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/course/:id" element={<CourseDetails />} />
          <Route path="/correction-tajwid" element={<TajweedCorrection />} />
          <Route path="/teacher/:id" element={<TeacherProfile />} />
          {/* --- Routes Protégées (Espace Étudiant) --- */}
          <Route
            path="/catalogue"
            element={
              <PrivateRoute>
                <Catalogue />
              </PrivateRoute>
            }
          />
          <Route
            path="/progression"
            element={
              <PrivateRoute>
                <StudentProgress />
              </PrivateRoute>
            }
          />
          <Route
            path="/mes-certificats"
            element={
              <PrivateRoute>
                <MesCertificats />
              </PrivateRoute>
            }
          />

          {/* --- Routes Protégées (Espace Enseignant) --- */}
          <Route
            path="/dashboard-enseignant"
            element={
              <PrivateRoute>
                <Dashboardenseignant1 />
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            }
          />
          <Route
            path="/cours/:courseId/lecon/:lessonId"
            element={
              <PrivateRoute>
                <LessonPlayer />
              </PrivateRoute>
            }
          />
          <Route
            path="/creercours/:id?"
            element={
              <PrivateRoute>
                <CreerCours />
              </PrivateRoute>
            }
          />
          <Route
            path="/modifier-cours/:id"
            element={
              <PrivateRoute>
                <CreerCours />
              </PrivateRoute>
            }
          />

          <Route
            path="/communaute"
            element={
              <PrivateRoute>
                <Communaute />
              </PrivateRoute>
            }
          />

          {/* --- Routes Admin --- */}
          <Route
            path="/dashboard-admin"
            element={
              <PrivateRoute>
                <AdminDashboard />
              </PrivateRoute>
            }
          />

          {/* --- Live --- */}
          <Route 
            path="/course/:courseId/live/:roomId" 
            element={
              <PrivateRoute>
                <LiveRoom />
              </PrivateRoute>
            } 
          />

          {/* --- Route 404 --- */}
          <Route path="*" element={<div className="py-20 text-center">Page introuvable</div>} />
        </Routes>
      </main>

      {/* Footer conditionnel : masqué sur les pages d'auth */}
      {!isAuthPage && <Footer />}

      {/* Bouton de signalement / contact global */}
      {canReport && !isAuthPage && (
        <ReportButton currentUser={currentUser} variant="floating" />
      )}
    </div>
  );
}

// ─── Composant racine ───────────────────────────────────────────────────────
function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}

export default App;