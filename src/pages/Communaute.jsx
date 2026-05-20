import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import authService from "../services/authService";
import CourseChat from "../components/CourseChat";
import { apiPath, assetUrl } from "../services/api";
import {
  MessageSquare,
  Users,
  BookOpen,
  ChevronRight,
  Loader2,
  Search,
  ArrowLeft,
  Hash,
} from "lucide-react";

// ── Carte de cours dans la sidebar ────────────────────────────────────────────
const CourseCard = ({ course, isActive, onClick }) => {
  const imageSrc = course.imageCours
    ? course.imageCours.startsWith("http")
      ? course.imageCours
      : assetUrl(course.imageCours)
    : null;

  return (
    <button
      onClick={onClick}
      className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
        isActive
          ? "bg-indigo-50 border border-indigo-200 shadow-sm"
          : "hover:bg-gray-50 border border-transparent"
      }`}
    >
      {/* Avatar du cours */}
      <div className="flex-shrink-0 w-11 h-11 rounded-lg overflow-hidden bg-indigo-100 flex items-center justify-center">
        {imageSrc ? (
          <img src={imageSrc} alt={course.titre} className="w-full h-full object-cover" />
        ) : (
          <Hash className="w-5 h-5 text-indigo-400" />
        )}
      </div>

      {/* Infos */}
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm font-semibold truncate ${
            isActive ? "text-indigo-700" : "text-gray-800 group-hover:text-indigo-600"
          }`}
        >
          {course.titre}
        </p>
        <p className="text-xs text-gray-400 truncate mt-0.5">
          {course.participants?.length || 0} membre{(course.participants?.length || 0) > 1 ? "s" : ""}
        </p>
      </div>

      <ChevronRight
        className={`w-4 h-4 flex-shrink-0 transition-colors ${
          isActive ? "text-indigo-400" : "text-gray-300 group-hover:text-indigo-400"
        }`}
      />
    </button>
  );
};

// ── Page principale ────────────────────────────────────────────────────────────
export default function Communaute() {
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();
  const token = localStorage.getItem("token");

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [search, setSearch] = useState("");

  // ── Charger les cours selon le rôle ──────────────────────────────────────────
  useEffect(() => {
    if (!token) { navigate("/login"); return; }

    const fetchCourses = async () => {
      try {
        setLoading(true);
        const config = { headers: { Authorization: `Bearer ${token}` } };

        // L'API /my-courses retourne les cours selon le rôle (enseignant ou étudiant)
        const res = await axios.get(apiPath('/chat/my-courses'), config);
        const data = res.data || [];

        setCourses(data);
        if (data.length > 0) setSelectedCourse(data[0]);
      } catch (err) {
        setError("Impossible de charger vos cours. Vérifiez votre connexion.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const filtered = courses.filter((c) =>
    c.titre?.toLowerCase().includes(search.toLowerCase())
  );

  // ── États de chargement / erreur ─────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Chargement de vos communautés...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center max-w-sm">
          <MessageSquare className="w-12 h-12 text-red-300 mx-auto mb-4" />
          <p className="text-red-500 font-semibold mb-2">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="text-sm text-indigo-600 hover:underline"
          >
            ← Retour
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* ── SIDEBAR ────────────────────────────────────────────────────────────── */}
      <aside className="w-80 flex-shrink-0 bg-white border-r border-gray-100 flex flex-col shadow-sm">
        {/* Header sidebar */}
        <div className="px-5 py-5 border-b border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <button
              onClick={() => navigate(-1)}
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-500" />
                Communauté
              </h1>
              <p className="text-xs text-gray-400 mt-0.5">
                {currentUser?.role === "Enseignant"
                  ? "Discussions de vos cours"
                  : "Discussions de vos cours inscrits"}
              </p>
            </div>
          </div>

          {/* Barre de recherche */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un cours..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-indigo-300 focus:bg-white transition placeholder:text-gray-400"
            />
          </div>
        </div>

        {/* Liste des cours */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {filtered.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="w-8 h-8 text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-400">
                {search ? "Aucun cours trouvé." : "Aucun cours disponible."}
              </p>
            </div>
          ) : (
            filtered.map((course) => (
              <CourseCard
                key={course._id}
                course={course}
                isActive={selectedCourse?._id === course._id}
                onClick={() => setSelectedCourse(course)}
              />
            ))
          )}
        </div>

        {/* Footer sidebar : stats */}
        <div className="px-5 py-3 border-t border-gray-100 bg-gray-50">
          <p className="text-xs text-gray-400">
            <span className="font-semibold text-gray-600">{courses.length}</span>{" "}
            cours • {currentUser?.nom_complet || "Utilisateur"}
          </p>
        </div>
      </aside>

      {/* ── ZONE DE CHAT ───────────────────────────────────────────────────────── */}
      <main className="flex-1 flex flex-col min-w-0">
        {selectedCourse ? (
          <>
            {/* Barre supérieure du chat */}
            <div className="flex items-center gap-4 px-6 py-4 bg-white border-b border-gray-100 shadow-sm flex-shrink-0">
              <div className="w-9 h-9 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
                <Hash className="w-4 h-4 text-indigo-500" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900 text-base leading-tight">
                  {selectedCourse.titre}
                </h2>
                <p className="text-xs text-gray-400">
                  {selectedCourse.participants?.length || 0} membre
                  {(selectedCourse.participants?.length || 0) > 1 ? "s" : ""} ·{" "}
                  {selectedCourse.niveau || "Cours"}
                </p>
              </div>
              <div className="ml-auto">
                <button
                  onClick={() => navigate(`/course/${selectedCourse._id}`)}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition flex items-center gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Voir le cours
                </button>
              </div>
            </div>

            {/* Chat */}
            <div className="flex-1 min-h-0 p-4">
              <CourseChat
                courseId={selectedCourse._id}
                currentUser={currentUser}
              />
            </div>
          </>
        ) : (
          /* État vide */
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center max-w-sm">
              <div className="w-20 h-20 rounded-2xl bg-indigo-50 flex items-center justify-center mx-auto mb-5">
                <MessageSquare className="w-9 h-9 text-indigo-300" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">
                Bienvenue dans la Communauté
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Sélectionnez un cours dans la liste à gauche pour accéder à sa
                discussion de groupe.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
