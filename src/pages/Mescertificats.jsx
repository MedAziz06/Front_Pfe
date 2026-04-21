import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Award, Trophy, Download, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import ChatbotWidget from '../components/ChatbotWidget';
// ─── Sous-composant : Certificat obtenu ──────────────────────────────────────
const CertificatObtenu = ({ certificat, onDownload, downloading }) => (
  <div className="bg-white rounded-xl shadow-sm overflow-hidden">
    {/* En-tête visuel */}
    <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-8 border-b-4 border-emerald-600">
      <div className="text-center">
        <Award className="w-16 h-16 text-emerald-600 mx-auto mb-4" aria-hidden="true" />
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Certificat de Réussite</h3>
        <p className="text-lg text-gray-700 mb-4">{certificat.academyName}</p>
        <div className="border-t-2 border-emerald-600 pt-4 inline-block">
          <p className="text-xl font-semibold text-gray-900">{certificat.courseTitle}</p>
          <p className="text-sm text-gray-600 mt-2">Certificat ID : {certificat.certificatId}</p>
          <p className="text-sm text-gray-600">
            Délivré le{' '}
            {new Date(certificat.deliveredAt).toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </p>
        </div>
      </div>
    </div>

    {/* Pied de carte */}
    <div className="p-6 flex items-center justify-between gap-4 flex-wrap">
      <div>
        <p className="text-sm text-gray-600">Ce certificat atteste de votre réussite au cours</p>
        <p className="font-semibold text-gray-900">{certificat.courseTitle}</p>
      </div>
      <button
        onClick={() => onDownload(certificat)}
        disabled={downloading === certificat.id}
        className="bg-emerald-600 text-white px-6 py-3 rounded-lg hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition font-semibold flex items-center gap-2"
      >
        {downloading === certificat.id ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <Download className="w-5 h-5" aria-hidden="true" />
        )}
        Télécharger PDF
      </button>
    </div>
  </div>
);

// ─── Sous-composant : Certificat en cours ────────────────────────────────────
const CertificatEnCours = ({ cours }) => (
  <div className="bg-white rounded-xl shadow-sm overflow-hidden">
    <div className="p-8 text-center">
      <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
        <Trophy className="w-10 h-10 text-gray-400" aria-hidden="true" />
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-2">{cours.courseTitle}</h3>
      <p className="text-gray-600 mb-4">Certificat disponible après complétion du cours</p>
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-emerald-600 transition-all duration-700 ease-out"
          style={{ width: `${cours.progress}%` }}
          role="progressbar"
          aria-valuenow={cours.progress}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      <p className="text-sm text-gray-500 mt-2">Progression : {cours.progress}%</p>
    </div>
  </div>
);

// ─── Composant principal ─────────────────────────────────────────────────────
const MesCertificats = () => {
  const [certificats, setCertificats]   = useState([]);   // cours complétés
  const [coursEnCours, setCoursEnCours] = useState([]);   // cours non complétés
  const [isLoading, setIsLoading]       = useState(true);
  const [error, setError]               = useState(null);
  const [downloading, setDownloading]   = useState(null); // id du certificat en cours de DL

  // ── Chargement ──────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchCertificats = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const token = localStorage.getItem('token');
        if (!token) {
          setError('Session expirée. Veuillez vous reconnecter.');
          return;
        }

        const { data } = await axios.get('http://localhost:5000/api/certificates', {
          headers: { Authorization: `Bearer ${token}` },
        });

        // Accepter { certificates: [...], inProgress: [...] }
        setCertificats(Array.isArray(data.certificates) ? data.certificates : []);
        setCoursEnCours(Array.isArray(data.inProgress) ? data.inProgress : []);

      } catch (err) {
        const status = err.response?.status;
        const msg    = err.response?.data?.message;

        console.error('Erreur certificats:', { status, msg, err });

        if (status === 404) {
          // Route introuvable : afficher état vide plutôt que crasher
          setCertificats([]);
          setCoursEnCours([]);
        } else if (status === 401) {
          setError('Session expirée. Veuillez vous reconnecter.');
        } else {
          setError(msg || 'Impossible de charger vos certificats. Vérifiez votre connexion.');
        }
      } finally {
        setIsLoading(false);
      }
    };


    fetchCertificats();
  }, []);

  // ── Téléchargement PDF ──────────────────────────────────────────────────
  const handleDownload = async (certificat) => {
    try {
      setDownloading(certificat.id);
      const token = localStorage.getItem('token');
      const BASE_URL = import.meta.env.VITE_API_URL || '';

      const response = await axios.get(
        `${BASE_URL}/api/certificates/${certificat.id}/download`,
        {
          headers:      { Authorization: `Bearer ${token}` },
          responseType: 'blob',
        }
      );

      const url  = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href  = url;
      link.setAttribute('download', `certificat-${certificat.certificatId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Erreur téléchargement:', err);
      alert('Impossible de télécharger le certificat. Veuillez réessayer.');
    } finally {
      setDownloading(null);
    }
  };

  // ── États UI ────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <Loader2 size={48} className="text-emerald-600 animate-spin" />
          <p className="text-gray-500 font-medium text-lg">Chargement de vos certificats...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 bg-red-50 rounded-xl border border-red-100 p-8">
          <AlertCircle size={48} className="text-red-400" />
          <p className="text-red-600 font-semibold text-lg text-center">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition-colors flex items-center gap-2"
          >
            <RefreshCw size={16} />
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  const aucunCertificat = certificats.length === 0 && coursEnCours.length === 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Mes certificats</h2>

      {aucunCertificat ? (
        <div className="text-center py-16 text-gray-400">
          <Trophy size={48} className="mx-auto mb-3 opacity-40" />
          <p className="font-medium text-lg">Vous n'avez pas encore de certificats.</p>
          <p className="text-sm mt-1">Complétez un cours pour obtenir votre premier certificat.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Certificats obtenus */}
          {certificats.map((cert) => (
            <CertificatObtenu
              key={cert.id}
              certificat={cert}
              onDownload={handleDownload}
              downloading={downloading}
            />
          ))}

          {/* Cours en cours */}
          {coursEnCours.map((cours) => (
            <CertificatEnCours key={cours.id} cours={cours} />
          ))}
        </div>
      )}
      {/* 🌟 LE CHATBOT EST ICI : Il sera donc visible sur TOUTES les pages de ce Layout */}
      <ChatbotWidget />
    </div>
  );
};

export default MesCertificats;