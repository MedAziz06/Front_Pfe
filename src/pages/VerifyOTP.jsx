import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import authService from '../services/authService';
import toast, { Toaster } from 'react-hot-toast';

export default function VerifyOTP() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;

  const [otp, setOtp] = useState(new Array(6).fill(""));
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    if (!email) {
      toast.error("Session expirée");
      navigate('/register');
    }
    // Auto-focus le premier input au chargement
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [email, navigate]);

  const handleChange = (element, index) => {
    if (isNaN(element.value)) return false;

    setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);

    // Focus l'input suivant s'il y a une valeur
    if (element.value !== "") {
        if (index < 5 && inputRefs.current[index + 1]) {
            inputRefs.current[index + 1].focus();
        }
    }
  };

  const handleKeyDown = (e, index) => {
    // Si l'utilisateur appuie sur retour arrière et que l'input est vide, focus l'input précédent
    if (e.key === "Backspace") {
        if (otp[index] === "" && index > 0 && inputRefs.current[index - 1]) {
            inputRefs.current[index - 1].focus();
        } else {
            setOtp([...otp.map((d, idx) => (idx === index ? "" : d))]);
        }
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text/plain").trim();
    if (/^\d{6}$/.test(pastedData)) {
      setOtp(pastedData.split(""));
      inputRefs.current[5]?.focus();
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    const otpValue = otp.join("");
    if (otpValue.length !== 6) return;

    setLoading(true);

    try {
      const data = await authService.verifyEmail(email, otpValue);
      
      const role = data.role || (data.user && data.user.role) || '';
      const normalizedRole = role.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

      if (normalizedRole === 'etudiant' || normalizedRole === 'student') {
        if (data.token && data.user) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
        }
        toast.success(data.message || "Compte vérifié ! Redirection...", { duration: 4000 });
        setTimeout(() => {
          navigate('/catalogue');
        }, 1500);
      } else {
        toast.info(data.message || "E-mail validé. L'accès au dashboard attend l'approbation de l'admin.", { duration: 5000 });
        setTimeout(() => {
          navigate('/login');
        }, 4000);
      }
    } catch (err) {
      toast.error(err.message || "Erreur de vérification OTP.");
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    setResendLoading(true);
    try {
      const data = await authService.resendOtp(email);
      toast.success(data.message || "OTP renvoyé avec succès.");
      setOtp(new Array(6).fill(""));
      inputRefs.current[0]?.focus();
    } catch (err) {
      toast.error(err.message || "Erreur lors du renvoi de l'OTP.");
    } finally {
      setResendLoading(false);
    }
  };

  if (!email) return null; // Prévention anti-flicker avant la redirection

  return (
    <section className="min-h-screen py-20 bg-gradient-to-b from-slate-50 to-white flex items-center justify-center">
      <Toaster position="top-center" reverseOrder={false} />
      <div className="max-w-md w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white p-8 rounded-3xl shadow-2xl border border-gray-100 relative overflow-hidden">
          {/* Design elements */}
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
          
          <div className="text-center mb-8">
            <div className="h-16 w-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-mail-check"><path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8"></path><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path><path d="m16 19 2 2 4-4"></path></svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Vérifiez votre E-mail</h2>
            <p className="mt-2 text-sm text-gray-500">
              Nous avons envoyé un code à 6 chiffres à <span className="font-semibold text-gray-800">{email}</span>. Le code expire dans 15 minutes.
            </p>
          </div>

          <form onSubmit={verifyOtp} onPaste={handlePaste} className="space-y-6">
            <div className="flex justify-between gap-2">
              {otp.map((data, index) => {
                return (
                  <input
                    className="w-12 h-14 text-center text-xl font-bold text-gray-900 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                    type="text"
                    name="otp"
                    maxLength="1"
                    key={index}
                    value={data}
                    ref={(el) => (inputRefs.current[index] = el)}
                    onChange={(e) => handleChange(e.target, index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    autoComplete="off"
                  />
                );
              })}
            </div>

            <button 
              type="submit" 
              disabled={loading || otp.join("").length !== 6} 
              className="w-full py-3.5 rounded-2xl font-semibold text-white shadow-lg transition bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 flex justify-center items-center"
            >
              {loading ? (
                <span className="flex items-center space-x-2">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  <span>Vérification...</span>
                </span>
              ) : 'Vérifier mon compte'}
            </button>
          </form>

          <div className="mt-8 text-center text-sm">
            <p className="text-gray-500 mb-2">Vous n'avez pas reçu le code ?</p>
            <button 
                type="button" 
                onClick={resendOtp} 
                disabled={resendLoading}
                className="font-semibold text-emerald-600 hover:text-emerald-700 disabled:opacity-50 flex items-center justify-center mx-auto space-x-1"
            >
                {resendLoading ? (
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-refresh-cw"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>
                )}
                <span>Renvoyer le code</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
