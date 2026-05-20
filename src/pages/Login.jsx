import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import authService from '../services/authService';
import toast, { Toaster } from 'react-hot-toast';
import { GoogleLogin } from '@react-oauth/google';


export default function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    mot_de_passe: '',
  });

  const [loading, setLoading] = useState(false);
  // Erreur générique (mauvais identifiants, serveur, etc.)
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);
    setError('');
    try {
      const data = await authService.googleLogin(credentialResponse.credential);
      if (data.requiresSignup) {
        // Rediriger vers la page pour compléter l'inscription (rôle, etc.)
        navigate('/complete-google-signup', { state: { googleData: data.googleData } });
      } else if (data.user && data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        const rawRole = data.user?.role || '';
        const normalizedRole = rawRole.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

        if (normalizedRole === 'etudiant' || normalizedRole === 'student') {
          navigate('/catalogue');
        } else if (normalizedRole === 'enseignant' || normalizedRole === 'teacher' || normalizedRole === 'professeur') {
          navigate('/dashboard-enseignant');
        } else if (normalizedRole === 'admin' || normalizedRole === 'administrateur') {
          navigate('/dashboard-admin');
        } else {
          setError("Accès refusé : rôle inconnu.");
        }
      }
    } catch (err) {
      if (err.httpStatus === 403) {
        if (err.accountStatus === 'pending') {
          toast("Votre demande est en cours d'examen. Vous serez notifié(e) par email.", {
            icon: '⏳', style: { background: '#fffbeb', border: '1px solid #fbbf24', color: '#92400e', fontWeight: '500' }, duration: 6000,
          });
        } else if (err.accountStatus === 'rejected') {
          toast.error("Votre demande a été refusée par l'administration.", {
            style: { background: '#fef2f2', border: '1px solid #fca5a5', color: '#7f1d1d', fontWeight: '500' }, duration: 6000,
          });
        } else {
          toast.error("Accès refusé.");
        }
      } else {
        setError(err.message || "Erreur lors de la connexion via Google.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await authService.login(formData.email, formData.mot_de_passe);

      if (data.user && data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        // Normalisation du rôle pour la redirection
        const rawRole = data.user?.role || '';
        const normalizedRole = rawRole
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase();

        if (normalizedRole === 'etudiant' || normalizedRole === 'student') {
          navigate('/catalogue');
        } else if (
          normalizedRole === 'enseignant' ||
          normalizedRole === 'teacher' ||
          normalizedRole === 'professeur'
        ) {
          navigate('/dashboard-enseignant');
        } else if (normalizedRole === 'admin' || normalizedRole === 'administrateur') {
          navigate('/dashboard-admin');
        } else {
          console.error('Rôle non reconnu :', rawRole);
          setError("Accès refusé : rôle inconnu.");
        }
      } else {
        setError(data.message || 'Identifiants incorrects ou token manquant');
      }

    } catch (err) {
      // --- 403 : statut enseignant (pending / rejected) ---
      if (err.httpStatus === 403) {
        if (err.accountStatus === 'pending') {
          toast(err.message || "Votre demande est en cours d'examen. Vous serez notifié(e) par email.", {
            icon: '⏳',
            style: {
              background: '#fffbeb',
              border: '1px solid #fbbf24',
              color: '#92400e',
              fontWeight: '500',
            },
            duration: 6000,
          });
        } else if (err.accountStatus === 'rejected') {
          toast.error(err.message || "Votre demande a été refusée par l'administration.", {
            style: {
              background: '#fef2f2',
              border: '1px solid #fca5a5',
              color: '#7f1d1d',
              fontWeight: '500',
            },
            duration: 6000,
          });
        } else {
          toast.error(err.message || "Accès refusé.");
        }
      // --- 401 : mauvais identifiants ou compte non vérifié ---
      } else if (err.httpStatus === 401) {
        if (err.needsVerification) {
          toast.error(err.message || "Veuillez vérifier votre compte.", {
            style: {
              background: '#fef2f2',
              border: '1px solid #fca5a5',
              color: '#7f1d1d',
              fontWeight: '500',
            },
            duration: 6000,
          });
          navigate('/verify-otp', { state: { email: err.email || formData.email } });
        } else {
          toast.error(err.message || "Email ou mot de passe incorrect.", {
            style: {
              background: '#fef2f2',
              border: '1px solid #fca5a5',
              color: '#7f1d1d',
              fontWeight: '500',
            },
            duration: 5000,
          });
        }
      // --- Autre erreur (réseau, serveur 500…) ---
      } else {
        setError(err.message || "Erreur de connexion au serveur.");
      }
    } finally {
      setLoading(false);
    }
  };
  return (
    <section className="py-20 bg-gradient-to-b from-slate-50 to-white">
      {/* Toaster global pour les notifications */}
      <Toaster position="top-center" reverseOrder={false} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl rounded-3xl overflow-hidden shadow-2xl border border-gray-100 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-2">
            
            {/* --- PARTIE GAUCHE (Design) --- */}
            <div className="relative p-10 text-white bg-gradient-to-br from-emerald-600 via-teal-600 to-sky-600">
              <svg viewBox="0 0 600 600" aria-hidden="true" className="absolute inset-0 w-full h-full" preserveAspectRatio="none" style={{ opacity: 0.28 }}>
                <defs>
                  <radialGradient id="b1" cx="30%" cy="30%" r="60%">
                    <stop offset="0" stopColor="rgba(255,255,255,0.95)"></stop>
                    <stop offset="1" stopColor="rgba(255,255,255,0)"></stop>
                  </radialGradient>
                  <radialGradient id="b2" cx="70%" cy="40%" r="55%">
                    <stop offset="0" stopColor="rgba(255,255,255,0.85)"></stop>
                    <stop offset="1" stopColor="rgba(255,255,255,0)"></stop>
                  </radialGradient>
                  <radialGradient id="b3" cx="55%" cy="75%" r="55%">
                    <stop offset="0" stopColor="rgba(255,255,255,0.9)"></stop>
                    <stop offset="1" stopColor="rgba(255,255,255,0)"></stop>
                  </radialGradient>
                </defs>
                <rect x="0" y="0" width="600" height="600" fill="transparent"></rect>
                <circle cx="140" cy="150" r="120" fill="url(#b1)"></circle>
                <circle cx="440" cy="190" r="150" fill="url(#b2)"></circle>
                <circle cx="340" cy="460" r="170" fill="url(#b3)"></circle>
              </svg>
              <div className="relative">
                <div className="inline-flex items-center space-x-2 bg-white/15 border border-white/20 px-3 py-1.5 rounded-full text-xs font-semibold">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5"><path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"></path><path d="M20 2v4"></path><path d="M22 4h-4"></path><circle cx="4" cy="20" r="2"></circle></svg>
                  <span>Safoua Academy</span>
                </div>
                <h2 className="mt-6 text-4xl font-extrabold tracking-tight">WELCOME BACK</h2>
                <p className="mt-3 text-white/85 leading-relaxed">Accès aux cours, suivi vocal et espace enseignants.</p>
                <div className="mt-8 space-y-3 text-sm text-white/85">
                  <p className="flex items-center space-x-2"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path><path d="m9 12 2 2 4-4"></path></svg><span>Connexion sécurisée par JWT</span></p>
                  <p className="flex items-center space-x-2"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"></path><rect x="2" y="4" width="20" height="16" rx="2"></rect></svg><span>Support: support@safoua.com</span></p>
                </div>
              </div>
            </div>

            {/* --- PARTIE DROITE (Formulaire React) --- */}
            <div className="p-10">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-gray-500 font-semibold">Login Account</p>
                  <p className="text-lg font-bold text-gray-900 mt-2">Safoua Academy</p>
                </div>
                <div className="h-10 w-10 rounded-2xl bg-gray-900 text-white flex items-center justify-center shadow-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                </div>
              </div>

              {/* Erreur générique */}
              {error && <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-xl text-sm border border-red-200">{error}</div>}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="flex justify-center mb-4">
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() => {
                      setError("Échec de la connexion Google");
                    }}
                    text="continue_with"
                    shape="pill"
                    width="100%"
                  />
                </div>
                
                <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-gray-200"></div>
                    <span className="flex-shrink-0 mx-4 text-gray-400 text-sm">Ou</span>
                    <div className="flex-grow border-t border-gray-200"></div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <label className="block text-sm">
                    <span className="font-semibold text-gray-800">Email</span>
                    <div className="mt-2 relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"></path><rect x="2" y="4" width="20" height="16" rx="2"></rect></svg>
                      </div>
                      <input name="email" value={formData.email} onChange={handleChange} required placeholder="email@exemple.com" className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition pl-11" type="email" />
                    </div>
                  </label>
                </div>

                <label className="block text-sm">
                  <span className="font-semibold text-gray-800">Mot de passe</span>
                  <div className="mt-2 relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                    </div>
                    <input name="mot_de_passe" value={formData.mot_de_passe} onChange={handleChange} required placeholder="Votre mot de passe" className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition pl-11" type="password" />
                  </div>
                </label>

                <button type="submit" disabled={loading} className="w-full py-3.5 rounded-2xl font-semibold text-white shadow-lg transition bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 flex justify-center items-center">
                  {loading ? (
                    <span className="flex items-center space-x-2">
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      <span>Connexion en cours...</span>
                    </span>
                  ) : 'Se connecter'}
                </button>

                <div className="flex items-center justify-between text-sm text-gray-600">
                  <label className="inline-flex items-center space-x-2 cursor-pointer">
                    <input className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 focus:ring-offset-0" type="checkbox" />
                    <span>Se souvenir de moi</span>
                  </label>
                  <Link 
  to="/forgot-password" 
  className="inline-flex items-center space-x-1 text-gray-700 hover:text-emerald-700 font-semibold transition"
>
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"></path>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>
  <span>Mot de passe oublié ?</span>
</Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
