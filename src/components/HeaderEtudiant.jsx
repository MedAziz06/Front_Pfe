import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ChevronDown, LogOut, User } from 'lucide-react';
import NotificationBell from './NotificationBell';
import { assetUrl } from '../services/api';

const HeaderEtudiant = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const userString = localStorage.getItem('user');
  const user = userString ? JSON.parse(userString) : {};
  const userName = user.nom_complet || localStorage.getItem('userName') || 'Étudiant';
  const userImage = user.image;

  const renderUserIcon = () => {
    if (userImage) {
      const src = assetUrl(userImage);
      return <img src={src} alt="Profil" className="w-5 h-5 rounded-full object-cover border border-emerald-200" referrerPolicy="no-referrer" />;
    }
    return <User size={16} />;
  };

  const navLinks = [
    { to: '/catalogue', label: 'Catalogue' },
    { to: '/communaute', label: 'Communauté' },
    { to: '/mes-certificats', label: 'Mes certificats' },
    { to: '/progression', label: 'Progression' },
    { to: '/correction-tajwid', label: 'Tajwid' },
  ];

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    localStorage.removeItem('role');
    navigate('/login');
  };

  return (
    <header className="bg-white shadow-md border-t-4 border-emerald-600 relative z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        {/* Logo */}
        <Link to="/catalogue" className="text-2xl lg:text-3xl font-extrabold text-emerald-700 tracking-wider">
          Safoua Academy
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex space-x-8 items-center">
          {navLinks.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={`text-sm font-medium transition-colors duration-200 ${
                isActive(to)
                  ? 'text-emerald-600 font-semibold border-b-2 border-emerald-600 pb-0.5'
                  : 'text-gray-600 hover:text-emerald-600'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Account Dropdown (Desktop) */}
        <div className="hidden md:flex items-center gap-2 relative">
          <NotificationBell />
          <button
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-2 rounded-lg hover:bg-emerald-100 transition duration-200 font-semibold text-sm"
          >
            {renderUserIcon()}
            Mon compte
            <ChevronDown size={14} className={`transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-xs text-gray-400 uppercase tracking-wide">Connecté en tant que</p>
                <p className="text-sm font-semibold text-gray-800 truncate">{userName}</p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-150"
              >
                <LogOut size={15} />
                Déconnexion
              </button>
            </div>
          )}
        </div>

        {/* Hamburger (Mobile) */}
        <button
          className="md:hidden text-gray-600 hover:text-emerald-600 transition-colors"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg px-4 pb-4 pt-2 space-y-1">
          {navLinks.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                isActive(to)
                  ? 'bg-emerald-50 text-emerald-600 font-semibold'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-emerald-600'
              }`}
            >
              {label}
            </Link>
          ))}
          <div className="border-t border-gray-100 pt-2 mt-2">
            <p className="text-xs text-gray-400 px-3 pb-1">Connecté : <span className="font-semibold text-gray-700">{userName}</span></p>
            <button
              onClick={() => { setMenuOpen(false); handleLogout(); }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-150"
            >
              <LogOut size={15} />
              Déconnexion
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default HeaderEtudiant;
