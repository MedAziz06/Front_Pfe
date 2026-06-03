import React, { useState, useEffect } from 'react';
import axios from 'axios';

const HadithDuJour = () => {
  const [dailyData, setDailyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const fetchHadith = async () => {
      try {
        // Retrieve token from local storage
        const token = localStorage.getItem('token');
        if (!token) {
          setError('Vous devez être connecté pour voir le hadith du jour.');
          setLoading(false);
          return;
        }

        // Use environment variable for API URL or default to localhost
        const API_URL = import.meta.env?.VITE_API_URL || 'http://localhost:5000';
        
        const response = await axios.get(`${API_URL}/api/hadith/today`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (response.data && response.data.success) {
          setDailyData(response.data.data);
        } else {
          setError('Impossible de charger le hadith du jour.');
        }
      } catch (err) {
        console.error("Erreur lors du chargement du hadith:", err);
        setError('Une erreur est survenue lors du chargement du hadith.');
      } finally {
        setLoading(false);
      }
    };

    fetchHadith();
  }, []);

  if (!isVisible) return null;

  if (loading) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="flex justify-center items-center p-8 bg-white rounded-2xl shadow-lg border border-emerald-100 h-64 animate-pulse">
          <div className="w-10 h-10 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="relative w-full max-w-md mx-auto my-auto animate-in fade-in zoom-in duration-300">
          <button 
            onClick={() => setIsVisible(false)}
            className="absolute -top-3 -right-3 bg-white text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-full p-2 shadow-xl z-50 transition-all focus:outline-none"
            title="Fermer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
          <div className="p-6 bg-red-50 text-red-600 rounded-2xl shadow-md border border-red-100 flex items-center justify-center text-center h-64">
            <p className="font-medium text-lg">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!dailyData || !dailyData.hadith) return null;

  const { hadith, explication } = dailyData;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl mx-auto my-auto animate-in fade-in zoom-in duration-300">
        
        {/* Bouton Fermer (X) */}
        <button 
          onClick={() => setIsVisible(false)}
          className="absolute -top-3 -right-3 md:-top-4 md:-right-4 bg-white text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-full p-2.5 shadow-xl z-50 transition-all focus:outline-none"
          title="Fermer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <div className="bg-gradient-to-br from-emerald-50 to-white rounded-3xl shadow-2xl overflow-hidden border border-emerald-100 relative group transition-all duration-300">
          {/* Decorative background elements */}
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-emerald-200 rounded-full opacity-30 blur-2xl transition-transform group-hover:scale-110"></div>
          <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-emerald-300 rounded-full opacity-20 blur-2xl transition-transform group-hover:scale-110"></div>
          
          <div className="p-8 md:p-10 relative z-10">
            {/* Header */}
            <div className="flex items-center justify-between mb-8 border-b border-emerald-100/50 pb-4">
              <h3 className="text-2xl font-bold text-emerald-950 flex items-center gap-3">
                <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>
                  </svg>
                </div>
                Hadith du Jour
              </h3>
              <span className="text-xs md:text-sm font-bold text-emerald-700 bg-emerald-100 px-4 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
                Al-Arba'in Al-Nawawiyya
              </span>
            </div>

            {/* Hadith Content */}
            <div className="mb-8 text-right" dir="rtl">
              <h4 className="text-2xl font-bold text-emerald-900 mb-5">{hadith.titre}</h4>
              <p className="text-2xl md:text-3xl leading-loose text-gray-800 font-arabic mb-6" style={{ lineHeight: '2.2' }}>
                « {hadith.texte_ar} »
              </p>
              <div className="flex flex-wrap justify-end items-center gap-3">
                {hadith.narrateur && (
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-teal-50 rounded-lg border border-teal-100">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-teal-600">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                    </svg>
                    <span className="text-sm text-teal-800 font-medium">{hadith.narrateur}</span>
                  </div>
                )}
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 rounded-lg border border-emerald-100">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600">
                    <circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>
                  </svg>
                  <span className="text-sm text-emerald-800 font-medium">{hadith.source}</span>
                </div>
              </div>
            </div>

            {/* Explication Section */}
            {explication && (
              <div className="mt-8 pt-6 border-t border-emerald-100/60">
                <h5 className="text-sm font-bold text-emerald-600 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                  </svg>
                  Explication (par Mistral AI)
                </h5>
                <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl border border-emerald-50 text-gray-700 text-lg leading-loose shadow-sm font-arabic hover:shadow-md transition-shadow" dir="rtl" style={{ lineHeight: '2' }}>
                  {explication}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HadithDuJour;
