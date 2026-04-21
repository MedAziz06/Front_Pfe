import React, { useState } from 'react';
import { X, Send } from 'lucide-react';

// Icône SVG personnalisée de Mosquée
const MosqueIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7">
    <path d="M12 2c-.5 0-1 .4-1 1v1.2C8.7 5.1 7 7.3 7 10v2H5c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-6c0-1.1-.9-2-2-2h-2v-2c0-2.7-1.7-4.9-4-5.8V3c0-.6-.5-1-1-1Zm-2 20v-3.5c0-1.1.9-2 2-2s2 .9 2 2V22H10Z" />
  </svg>
);

const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-[100] font-sans">
      
      {/* LA FENÊTRE DU CHATBOT */}
      {isOpen && (
        <div className="absolute bottom-20 right-0 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col h-[450px] animate-in slide-in-from-bottom-5 fade-in duration-300">
          
          {/* Header du Chatbot */}
          <div className="bg-emerald-600 px-5 py-4 flex items-center justify-between text-white">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-xl">
                <MosqueIcon />
              </div>
              <div>
                <h3 className="font-bold text-sm">Assistant Safoua</h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
                  <p className="text-xs text-emerald-100 font-medium">En ligne</p>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Zone des messages (Corps du chat) */}
          <div className="flex-1 p-5 overflow-y-auto bg-gray-50 flex flex-col gap-4">
            
            {/* Message du bot */}
            <div className="flex items-start gap-2.5 max-w-[85%]">
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
                <MosqueIcon />
              </div>
              <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm border border-gray-100 text-sm text-gray-700">
                <p>As-salamu alaykum ! 👋 Je suis l'assistant de Safoua Academy. Comment puis-je t'aider dans tes cours aujourd'hui ?</p>
              </div>
            </div>

            {/* Message de l'étudiant (Exemple) */}
            <div className="flex items-start justify-end gap-2.5 w-full">
              <div className="bg-emerald-600 p-3 rounded-2xl rounded-tr-none shadow-sm text-sm text-white max-w-[85%]">
                <p>Je cherche le cours de Tajwid de cette semaine.</p>
              </div>
            </div>
          </div>

          {/* Zone de saisie (Footer) */}
          <div className="p-4 bg-white border-t border-gray-100">
            <div className="relative">
              <input 
                type="text" 
                placeholder="Écrivez votre message..." 
                className="w-full bg-gray-50 border border-gray-200 rounded-full py-3 pl-5 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
              <button className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full transition-colors">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LE BOUTON FLOTTANT (Mosquée) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`relative flex items-center justify-center w-14 h-14 bg-emerald-600 text-white rounded-2xl shadow-lg hover:bg-emerald-700 transition-all hover:scale-105 active:scale-95 ${isOpen ? 'rotate-12' : ''}`}
      >
        {/* Effet de "ping" derrière le bouton pour attirer l'attention */}
        {!isOpen && (
          <span className="absolute w-full h-full rounded-2xl bg-emerald-500 opacity-50 animate-ping"></span>
        )}
        
        {/* L'icône change si c'est ouvert ou fermé */}
        <div className="relative z-10">
          {isOpen ? <X className="w-7 h-7" /> : <MosqueIcon />}
        </div>
      </button>

    </div>
  );
};

export default ChatbotWidget;