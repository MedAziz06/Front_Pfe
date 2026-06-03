import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function LiveRoom() {
  const { courseId, roomId } = useParams();
  const navigate = useNavigate();
  const jitsiLink = `https://meet.jit.si/${roomId}`;

  const endLive = async () => {
    try {
      // Optionnel : Vous pourriez avoir besoin de l'ID du LiveSession en BDD, mais on peut le gérer plus tard
      // navigate(`/course/${courseId}`);
      navigate('/dashboard-enseignant');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 p-6 text-white flex flex-col items-center justify-center">
      <div className="max-w-2xl w-full bg-gray-800 rounded-2xl shadow-2xl p-8 text-center border border-gray-700">
        <div className="text-6xl mb-6 animate-pulse">🔴</div>
        <h1 className="text-3xl font-bold text-white mb-4">La salle en direct est prête</h1>
        <p className="text-gray-400 mb-8 text-lg">
          Pour des raisons de sécurité et de permissions (caméra/micro), la visioconférence s'ouvrira de manière sécurisée dans un nouvel onglet.
        </p>

        <div className="bg-gray-700 rounded-lg p-6 mb-8 text-left">
          <h3 className="text-xl font-semibold text-blue-400 mb-3">⚠️ Instructions pour l'enseignant :</h3>
          <ul className="list-disc list-inside text-gray-300 space-y-2">
            <li>Si c'est votre première fois, Jitsi vous demandera de cliquer sur <strong>"Je suis l'hôte"</strong>.</li>
            <li>Connectez-vous simplement avec votre compte Google, Facebook ou GitHub pour débloquer la salle.</li>
            <li>Autorisez votre navigateur à utiliser votre caméra et votre microphone.</li>
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a 
            href={jitsiLink} 
            target="_blank" 
            rel="noopener noreferrer"
            className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 px-8 rounded-xl text-lg transition-transform transform hover:scale-105 shadow-lg"
          >
            Ouvrir la salle Jitsi 🚀
          </a>
          
          <button 
            onClick={endLive}
            className="bg-red-600 hover:bg-red-500 text-white font-bold py-4 px-8 rounded-xl text-lg transition-transform transform hover:scale-105 shadow-lg"
          >
            Quitter et Terminer 🛑
          </button>
        </div>
      </div>
    </div>
  );
}