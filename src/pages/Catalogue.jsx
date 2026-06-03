import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import CourseCard from "../components/CourseCard";
import authService from "../services/authService";
import ChatbotWidget from '../components/ChatbotWidget';
import { apiPath } from "../services/api";
import HadithDuJour from "../components/HadithDuJour";

export default function Catalogue() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [categoriesList, setCategoriesList] = useState([]);

  const [filters, setFilters] = useState({
    categorie: "",
    niveau: "",
    langue: "",
    enseignant: "",
  });

  useEffect(() => {
    const token = authService.getToken();
    const isAuthenticated = !!token;

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    // Lire le rôle depuis localStorage['user'] OU depuis le token JWT
    let normalizedRole = "";
    try {
      const user = authService.getCurrentUser();
      const rawRole = user?.role || "";
      normalizedRole = rawRole
        .toString()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
    } catch (_) {}

    // Fallback : décoder le token JWT directement
    if (!normalizedRole) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        normalizedRole = (payload.role || "").toLowerCase();
      } catch (_) {}
    }

    // Rediriger si ce n'est pas un étudiant
    if (normalizedRole !== "etudiant" && normalizedRole !== "student") {
      if (
        normalizedRole === "enseignant" ||
        normalizedRole === "teacher" ||
        normalizedRole === "professeur"
      ) {
        navigate("/dashboard-enseignant");
      } else if (normalizedRole === "admin") {
        navigate("/dashboard-admin");
      }
      // Si rôle inconnu, on laisse passer (pas de redirect infinie)
      return;
    }

    setAuthChecking(false);
  }, [navigate]);

  // Récupération des cours depuis le backend
  useEffect(() => {
    if (authChecking) return;

    const fetchAllCourses = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(apiPath('/courses'), {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        });
        const data = res.data.courses || res.data;
        setCourses(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Erreur lors de la récupération des cours:", err);
        if (err.response?.status === 403) {
          setError("Accès refusé. Vous n'avez pas les permissions nécessaires.");
        } else {
          setError("Impossible de charger le catalogue des cours.");
        }
      } finally {
        setLoading(false);
      }
    };

    const fetchCategories = async () => {
      try {
        const res = await axios.get(apiPath('/categories'));
        setCategoriesList(res.data);
      } catch (err) {
        console.error("Erreur lors de la récupération des catégories:", err);
      }
    };

    fetchAllCourses();
    fetchCategories();
  }, [authChecking]);

  // Gestion des changements dans les selects
  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  // Logique de filtrage dynamique
  const filteredCourses = courses.filter((course) => {
    return (
      (filters.categorie === "" || course.categorie === filters.categorie) &&
      (filters.niveau === "" || course.niveau === filters.niveau) &&
      (filters.langue === "" || course.langue === filters.langue) &&
      (filters.enseignant === "" || (course.enseignant_id && course.enseignant_id._id === filters.enseignant))
    );
  });

  // Liste unique des enseignants extraite depuis les cours
  const enseignantsList = Array.from(
    new Map(
      courses
        .filter((c) => c.enseignant_id)
        .map((c) => [c.enseignant_id._id, c.enseignant_id])
    ).values()
  );

  if (authChecking) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="text-center py-10 text-gray-500 font-semibold">
            Vérification de votre accès...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* CONTENU PRINCIPAL */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">Catalogue des cours</h2>

        {/* HADITH DU JOUR */}
        <div className="mb-8">
          <HadithDuJour />
        </div>

        {/* FILTRES */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-emerald-600">
              <path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"></path>
            </svg>
            <h3 className="text-lg font-semibold text-gray-900">Filtres</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Catégorie</label>
              <select name="categorie" value={filters.categorie} onChange={handleFilterChange} className="w-full rounded-lg border border-gray-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="">Toutes</option>
                {categoriesList.map(cat => (
                  <option key={cat._id} value={cat.nom}>{cat.nom}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Niveau</label>
              <select name="niveau" value={filters.niveau} onChange={handleFilterChange} className="w-full rounded-lg border border-gray-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="">Tous</option>
                <option value="Débutant">Débutant</option>
                <option value="Intermédiaire">Intermédiaire</option>
                <option value="Avancé">Avancé</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Langue</label>
              <select name="langue" value={filters.langue} onChange={handleFilterChange} className="w-full rounded-lg border border-gray-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="">Toutes</option>
                <option value="Français">Français</option>
                <option value="Anglais">Anglais</option>
                <option value="Arabe">Arabe</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Enseignant</label>
              <select name="enseignant" value={filters.enseignant} onChange={handleFilterChange} className="w-full rounded-lg border border-gray-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="">Tous</option>
                {enseignantsList.map(ens => (
                  <option key={ens._id} value={ens._id}>
                    {ens.nom_complet || `${ens.nom || ''} ${ens.prenom || ''}`.trim()}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* AFFICHAGE DES COURS */}
        {loading ? (
          <div className="text-center py-10 text-gray-500 font-semibold">Chargement du catalogue...</div>
        ) : error ? (
          <div className="text-center py-10 text-red-500 font-semibold">{error}</div>
        ) : courses.length === 0 ? (
          <div className="text-center py-10 text-gray-500 font-semibold">
            Aucun cours n'est disponible pour le moment.
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="text-center py-10 text-gray-500 font-semibold">
            Aucun cours ne correspond à vos critères.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <CourseCard key={course._id} course={course} />
            ))}
          </div>
        )}
      </div>
      {/* 🌟 LE CHATBOT EST ICI : Il sera donc visible sur TOUTES les pages de ce Layout */}
      <ChatbotWidget />
    </div>
  );
}
