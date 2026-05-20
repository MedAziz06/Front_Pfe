import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import toast, { Toaster } from 'react-hot-toast';

export default function CompleteGoogleSignup() {
  const location = useLocation();
  const navigate = useNavigate();
  const googleData = location.state?.googleData;

  const [formData, setFormData] = useState({
    role: '',
    specialite: '',
    biographie: '',
    conditions_acceptees: false
  });
  const [cvFile, setCvFile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!googleData) {
      navigate('/register');
    }
  }, [googleData, navigate]);

  if (!googleData) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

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

    if (!formData.role) {
      return toast.error("Veuillez sélectionner un profil.");
    }

    if (formData.role === 'Enseignant' && !cvFile) {
      return toast.error("Veuillez uploader votre CV en format PDF.");
    }

    const data = new FormData();
    data.append('nom_complet', googleData.nom_complet);
    data.append('email', googleData.email);
    data.append('role', formData.role);
    data.append('googleId', googleData.googleId);
    if (googleData.picture) {
      data.append('picture', googleData.picture);
    }

    if (formData.role === 'Enseignant') {
      data.append('specialite', formData.specialite);
      data.append('biographie', formData.biographie);
      data.append('cv', cvFile);
    }

    setLoading(true);
    try {
      const res = await authService.googleSignup(data);

      if (formData.role === 'Enseignant') {
        toast.success(res.message || "Votre demande a été envoyée. En attente de l'administrateur.", { duration: 5000 });
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        toast.success(res.message || "Inscription réussie ! Bienvenue.", { duration: 3000 });
        if (res.token && res.user) {
          localStorage.setItem('token', res.token);
          localStorage.setItem('user', JSON.stringify(res.user));
        }
        setTimeout(() => {
          navigate('/catalogue');
        }, 1500);
      }
    } catch (err) {
      toast.error(err.message || "Erreur lors de la finalisation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-20 bg-gradient-to-b from-slate-50 to-white min-h-screen">
      <Toaster position="top-right" reverseOrder={false} />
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
                  <span>Safoua Academy</span>
                </div>
                <h2 className="mt-6 text-4xl font-extrabold tracking-tight">PRESQUE TERMINÉ</h2>
                <p className="mt-3 text-white/85 leading-relaxed">Veuillez choisir votre profil pour finaliser votre inscription via Google.</p>
                
                <div className="mt-8 flex items-center space-x-4 bg-white/10 p-4 rounded-2xl border border-white/20">
                  <img src={googleData.picture} alt="Profil Google" className="w-12 h-12 rounded-full border-2 border-white" referrerPolicy="no-referrer" />
                  <div>
                    <p className="font-semibold">{googleData.nom_complet}</p>
                    <p className="text-sm opacity-80">{googleData.email}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* --- PARTIE DROITE (Formulaire React) --- */}
            <div className="p-10 h-full overflow-y-auto max-h-[800px]">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-gray-500 font-semibold">Finalisation</p>
                  <p className="text-lg font-bold text-gray-900 mt-2">Détails du compte</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <label className="block text-sm">
                  <span className="font-semibold text-gray-800">Profil</span>
                  <div className="mt-2 relative">
                    <select name="role" value={formData.role} onChange={handleChange} required className="w-full appearance-none rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition">
                      <option value="" disabled>Choisir…</option>
                      <option value="Étudiant">Étudiant</option>
                      <option value="Enseignant">Enseignant</option>
                    </select>
                  </div>
                </label>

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

                    <label className="block text-sm">
                      <span className="font-semibold text-emerald-900">
                        CV / Diplômes (PDF) <span className="text-red-500">*</span>
                      </span>
                      <div className="mt-2">
                        <label
                          htmlFor="cv-upload"
                          className={`flex items-center gap-3 cursor-pointer rounded-xl border-2 border-dashed px-4 py-3 transition ${
                            cvFile ? 'border-emerald-400 bg-emerald-100 text-emerald-800' : 'border-emerald-300 bg-white text-gray-500 hover:border-emerald-500'
                          }`}
                        >
                          <span className="text-sm truncate">
                            {cvFile ? cvFile.name : 'Cliquez ici pour uploader votre CV (PDF)'}
                          </span>
                        </label>
                        <input id="cv-upload" type="file" accept="application/pdf,.pdf" onChange={handleFileChange} className="sr-only" required />
                      </div>
                    </label>
                  </div>
                )}

                <button type="submit" disabled={loading} className="w-full py-3.5 rounded-2xl font-semibold text-white shadow-lg transition bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 flex justify-center items-center">
                  {loading ? 'Finalisation en cours...' : 'Envoyer'}
                </button>

                <div className="flex items-center justify-between text-sm text-gray-600">
                  <label className="inline-flex items-center space-x-2 cursor-pointer">
                    <input name="conditions_acceptees" checked={formData.conditions_acceptees} onChange={handleChange} required className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 focus:ring-offset-0" type="checkbox" />
                    <span>J’accepte les conditions</span>
                  </label>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
