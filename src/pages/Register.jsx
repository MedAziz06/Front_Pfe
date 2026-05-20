import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import toast, { Toaster } from 'react-hot-toast';
import { GoogleLogin } from '@react-oauth/google';

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // État texte du formulaire
  const [formData, setFormData] = useState({
    nom_complet: '',
    role: '',
    email: '',
    mot_de_passe: '',
    confirmation_mot_de_passe: '',
    specialite: '',
    biographie: '',
    conditions_acceptees: false
  });

  // État séparé pour le fichier CV (non sérialisable en JSON)
  const [cvFile, setCvFile] = useState(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);
    try {
      const data = await authService.googleLogin(credentialResponse.credential);
      if (data.requiresSignup) {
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
          toast.error("Accès refusé : rôle inconnu.");
        }
      }
    } catch (err) {
      if (err.httpStatus === 403) {
        toast("Votre demande est en cours d'examen ou refusée.", { icon: '⏳' });
      } else {
        toast.error(err.message || "Erreur lors de la connexion via Google.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Gestion du fichier PDF
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type !== 'application/pdf') {
      toast.error('Veuillez sélectionner un fichier PDF uniquement.');
      e.target.value = '';
      setCvFile(null);
      return;
    }
    setCvFile(file || null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.mot_de_passe !== formData.confirmation_mot_de_passe) {
      return toast.error("Les mots de passe ne correspondent pas !");
    }

    // Le CV est obligatoire pour les enseignants
    if (formData.role === 'Enseignant' && !cvFile) {
      return toast.error("Veuillez uploader votre CV en format PDF.");
    }

    // Construction du FormData (multipart/form-data)
    const data = new FormData();
    data.append('nom_complet', formData.nom_complet);
    data.append('email', formData.email);
    data.append('mot_de_passe', formData.mot_de_passe);
    data.append('role', formData.role);
    if (formData.role === 'Enseignant') {
      data.append('specialite', formData.specialite);
      data.append('biographie', formData.biographie);
      // Le champ doit s'appeler "cv" (correspond à upload.single('cv') dans le backend)
      data.append('cv', cvFile);
    }

    setLoading(true);
    try {
      await authService.register(data);

      toast.success("Un code de vérification a été envoyé à votre adresse e-mail.", { duration: 4000 });

      setTimeout(() => {
        navigate('/verify-otp', {
          state: {
            email: formData.email,
            role: formData.role
          }
        });
      }, 3000);
    } catch (err) {
      toast.error(err.message || "Un problème est survenu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-20 bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl rounded-3xl overflow-hidden shadow-2xl border border-gray-100 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-2">
            
            {/* --- PARTIE GAUCHE (Design) --- */}
            <div className="relative p-10 text-white bg-gradient-to-br from-emerald-600 via-teal-600 to-sky-600">
              <svg viewBox="0 0 600 600" aria-hidden="true" className="absolute inset-0 w-full h-full" preserveAspectRatio="none" style={{ opacity: 0.28 }}>
                <defs>
                  <radialGradient id="rb1" cx="30%" cy="30%" r="60%">
                    <stop offset="0" stopColor="rgba(255,255,255,0.95)"></stop>
                    <stop offset="1" stopColor="rgba(255,255,255,0)"></stop>
                  </radialGradient>
                  <radialGradient id="rb2" cx="70%" cy="40%" r="55%">
                    <stop offset="0" stopColor="rgba(255,255,255,0.85)"></stop>
                    <stop offset="1" stopColor="rgba(255,255,255,0)"></stop>
                  </radialGradient>
                  <radialGradient id="rb3" cx="55%" cy="75%" r="55%">
                    <stop offset="0" stopColor="rgba(255,255,255,0.9)"></stop>
                    <stop offset="1" stopColor="rgba(255,255,255,0)"></stop>
                  </radialGradient>
                </defs>
                <rect x="0" y="0" width="600" height="600" fill="transparent"></rect>
                <circle cx="140" cy="150" r="120" fill="url(#rb1)"></circle>
                <circle cx="440" cy="190" r="150" fill="url(#rb2)"></circle>
                <circle cx="340" cy="460" r="170" fill="url(#rb3)"></circle>
              </svg>
              <div className="relative">
                <div className="inline-flex items-center space-x-2 bg-white/15 border border-white/20 px-3 py-1.5 rounded-full text-xs font-semibold">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                    <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"></path>
                    <path d="M20 2v4"></path><path d="M22 4h-4"></path><circle cx="4" cy="20" r="2"></circle>
                  </svg>
                  <span>Safoua Academy</span>
                </div>
                <h2 className="mt-6 text-4xl font-extrabold tracking-tight">CRÉER UN COMPTE</h2>
                <p className="mt-3 text-white/85 leading-relaxed">Inscrivez-vous pour accéder aux cours et au suivi personnalisé.</p>
                <div className="mt-8 space-y-3 text-sm text-white/85">
                  <p className="flex items-center space-x-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path><path d="m9 12 2 2 4-4"></path></svg>
                    <span>Profil vérifié</span>
                  </p>
                  <p className="flex items-center space-x-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"></path><rect x="2" y="4" width="20" height="16" rx="2"></rect></svg>
                    <span>Confirmation par email</span>
                  </p>
                </div>
              </div>
            </div>

            {/* --- PARTIE DROITE (Formulaire React) --- */}
            <div className="p-10 h-full overflow-y-auto max-h-[800px]">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-gray-500 font-semibold">Inscription</p>
                  <p className="text-lg font-bold text-gray-900 mt-2">Safoua Academy</p>
                </div>
                <div className="h-10 w-10 rounded-2xl bg-gray-900 text-white flex items-center justify-center shadow-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="flex justify-center mb-4">
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() => toast.error("Échec de la connexion Google")}
                    text="signup_with"
                    shape="pill"
                    width="100%"
                  />
                </div>
                
                <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-gray-200"></div>
                    <span className="flex-shrink-0 mx-4 text-gray-400 text-sm">Ou créer un compte</span>
                    <div className="flex-grow border-t border-gray-200"></div>
                </div>

                {/* Ligne 1 : Nom et Rôle */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="block text-sm">
                    <span className="font-semibold text-gray-800">Nom complet</span>
                    <div className="mt-2 relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                      </div>
                      <input name="nom_complet" value={formData.nom_complet} onChange={handleChange} placeholder="Ex: Mohamed Ait Ali" required className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition pl-11" type="text" />
                    </div>
                  </label>

                  <label className="block text-sm">
                    <span className="font-semibold text-gray-800">Profil</span>
                    <div className="mt-2 relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path><path d="m9 12 2 2 4-4"></path></svg>
                      </div>
                      <select name="role" value={formData.role} onChange={handleChange} required className="w-full appearance-none rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition pl-11">
                        <option value="" disabled>Choisir…</option>
                        <option value="Étudiant">Étudiant</option>
                        <option value="Enseignant">Enseignant</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 rotate-90"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"></path><circle cx="12" cy="12" r="3"></circle></svg>
                      </div>
                    </div>
                  </label>
                </div>

                {/* Email */}
                <label className="block text-sm">
                  <span className="font-semibold text-gray-800">Email</span>
                  <div className="mt-2 relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"></path><rect x="2" y="4" width="20" height="16" rx="2"></rect></svg>
                    </div>
                    <input name="email" value={formData.email} onChange={handleChange} required placeholder="etudiant@exemple.com" className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition pl-11" type="email" />
                  </div>
                </label>

                {/* --- CHAMPS CONDITIONNELS (ENSEIGNANT) --- */}
                {formData.role === 'Enseignant' && (
                  <div className="space-y-4 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl">

                    <label className="block text-sm">
                      <span className="font-semibold text-emerald-900">Spécialité d'enseignement</span>
                      <input name="specialite" value={formData.specialite} onChange={handleChange} placeholder="Ex: Tajwid, Arabe Littéraire..." required className="mt-2 w-full rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-sm text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition" type="text" />
                    </label>

                    <label className="block text-sm">
                      <span className="font-semibold text-emerald-900">Courte biographie</span>
                      <textarea name="biographie" value={formData.biographie} onChange={handleChange} placeholder="Présentez votre parcours et vos diplômes (Ijazah, etc.) en quelques phrases..." required rows="3" className="mt-2 w-full rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-sm text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition resize-none"></textarea>
                    </label>

                    {/* --- CV UPLOAD (obligatoire pour les enseignants) --- */}
                    <label className="block text-sm">
                      <span className="font-semibold text-emerald-900">
                        CV / Diplômes
                        <span className="ml-1 text-red-500">*</span>
                        <span className="ml-2 text-xs font-normal text-emerald-700">(PDF uniquement)</span>
                      </span>
                      <div className="mt-2">
                        <label
                          htmlFor="cv-upload"
                          className={`flex items-center gap-3 cursor-pointer rounded-xl border-2 border-dashed px-4 py-3 transition ${
                            cvFile
                              ? 'border-emerald-400 bg-emerald-100 text-emerald-800'
                              : 'border-emerald-300 bg-white text-gray-500 hover:border-emerald-500'
                          }`}
                        >
                          {/* Icône PDF */}
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          <span className="text-sm truncate">
                            {cvFile ? cvFile.name : 'Cliquez ici pour uploader votre CV (PDF)'}
                          </span>
                        </label>
                        <input
                          id="cv-upload"
                          type="file"
                          accept="application/pdf,.pdf"
                          onChange={handleFileChange}
                          className="sr-only"
                          required
                        />
                      </div>
                      <p className="mt-1.5 text-xs text-emerald-700">
                        Votre CV servira à valider votre profil enseignant. Max 10 Mo.
                      </p>
                    </label>
                    {/* ------------------------------------------------- */}

                    {/* Bandeau informatif */}
                    <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2.5 text-xs text-amber-800">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Votre compte sera activé après validation de votre dossier par l'administration.</span>
                    </div>

                  </div>
                )}
                {/* ------------------------------------------ */}

                {/* Mots de passe */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="block text-sm">
                    <span className="font-semibold text-gray-800">Mot de passe</span>
                    <div className="mt-2 relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                      </div>
                      <input name="mot_de_passe" value={formData.mot_de_passe} onChange={handleChange} required placeholder="••••••••" className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition pl-11" type="password" />
                    </div>
                  </label>

                  <label className="block text-sm">
                    <span className="font-semibold text-gray-800">Confirmer</span>
                    <div className="mt-2 relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                      </div>
                      <input name="confirmation_mot_de_passe" value={formData.confirmation_mot_de_passe} onChange={handleChange} required placeholder="••••••••" className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition pl-11" type="password" />
                    </div>
                  </label>
                </div>

                {/* Bouton Soumettre */}
                {/* Composant indispensable pour afficher les toasts */}
      <Toaster position="top-right" reverseOrder={false} />

{/* ... (Reste du code HTML/JSX identique au précédent) ... */}

{/* Pense juste à modifier le bouton pour le loading */}
<button 
  type="submit" 
  disabled={loading}
  className="w-full py-3.5 rounded-2xl font-semibold text-white shadow-lg transition bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"
>
  {loading ? 'Inscription en cours...' : 'S’inscrire'}
</button>

                {/* Footer du formulaire */}
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <label className="inline-flex items-center space-x-2 cursor-pointer">
                    <input name="conditions_acceptees" checked={formData.conditions_acceptees} onChange={handleChange} required className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 focus:ring-offset-0" type="checkbox" />
                    <span>J’accepte les conditions</span>
                  </label>
                  <button type="button" onClick={() => navigate('/login')} className="text-gray-700 hover:text-emerald-700 font-semibold transition">
                    Déjà un compte ?
                  </button>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4 text-sm text-gray-700">
                  <p className="font-semibold text-gray-900 mb-1">Conseil</p>
                  <p className="text-gray-600">Sélectionnez Étudiant ou Enseignant pour activer le bon espace.</p>
                </div>

              </form>
            </div>
          </div>
        </div>
      </div>
      
    </section>
  );
}