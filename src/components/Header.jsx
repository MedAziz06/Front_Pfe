import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import NotificationBell from './NotificationBell';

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

const Header = () => {
  const navigate = useNavigate();
  const isAuthenticated = !!localStorage.getItem('token');
  const role = getRoleFromToken();
  return (
    <header className="bg-white shadow-md border-t-4 border-emerald-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <Link to="/" className="text-3xl font-extrabold text-emerald-700 tracking-wider">
          Safoua Academy
        </Link>
        <nav className="hidden md:flex space-x-8">
          <Link to="/cours" className="text-gray-600 hover:text-emerald-600">Cours</Link>
          <a href="#" className="text-gray-600 hover:text-emerald-600">Enseignants</a>
          <Link to="/communaute" className="text-gray-600 hover:text-emerald-600">Communauté</Link>
        </nav>
        {isAuthenticated ? (
          <div className="flex items-center gap-4">
            {role === 'Enseignant' && (
              <Link
                to="/profile"
                className="flex items-center text-emerald-600 hover:text-emerald-700 font-semibold gap-2 transition duration-200"
              >
                Mon Profil
              </Link>
            )}
            <NotificationBell />
            <button 
              onClick={() => authService.logout()}
              className="bg-red-50 text-red-600 border border-red-200 px-4 py-2 rounded-lg hover:bg-red-100 transition duration-300 font-semibold"
            >
              Déconnexion
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-gray-500 hover:text-emerald-600 font-medium transition duration-200"
            >
              Connexion
            </Link>
            <Link
              to="/register"
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition duration-300 font-semibold shadow-sm"
            >
              S'inscrire
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;