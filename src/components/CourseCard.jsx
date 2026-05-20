import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { assetUrl } from "../services/api";

export default function CourseCard({ course }) {
  const navigate = useNavigate();

  const handleViewDetails = () => {
    navigate(`/course/${course._id}`);
  };

  const rawImagePath = course?.imageCours ? String(course.imageCours) : "";
  const normalizedImagePath = rawImagePath.replace(/\\/g, "/").replace(/^\/+/, "");
  const imageSrc = rawImagePath
    ? rawImagePath.startsWith("http")
      ? rawImagePath
      : normalizedImagePath.startsWith("uploads/")
      ? assetUrl(normalizedImagePath)
      : assetUrl(`uploads/${normalizedImagePath}`)
    : "";

  // ✅ CORRIGÉ : "averageRating" → "rating"
  const ratingLabel = useMemo(() => {
    const value = course?.rating;
    if (value == null) return "Nouveau";
    const n = Number(value);
    if (Number.isNaN(n)) return "Nouveau";
    return n.toFixed(1);
  }, [course?.rating]);

  // ✅ CORRIGÉ : calcul de la note moyenne depuis le tableau "avis"
  const averageRating = useMemo(() => {
    const avis = course?.avis;
    if (!Array.isArray(avis) || avis.length === 0) return ratingLabel;
    const total = avis.reduce((sum, a) => sum + (Number(a.note) || 0), 0);
    return (total / avis.length).toFixed(1);
  }, [course?.avis, ratingLabel]);

  const participantsCount = useMemo(() => {
    const p = course?.participants;
    if (Array.isArray(p)) return p.length;
    const n = Number(p);
    if (Number.isNaN(n)) return 0;
    return n;
  }, [course?.participants]);

  // ✅ CORRIGÉ : "duree" → "dureeTotale" + formatage en heures/minutes
  const dureeLabel = useMemo(() => {
    const d = course?.dureeTotale;
    if (!d && d !== 0) return "Non spécifié";
    const n = Number(d);
    if (Number.isNaN(n) || n === 0) return "Non spécifié";
    if (n < 60) return `${n} min`;
    const h = Math.floor(n / 60);
    const m = n % 60;
    return m > 0 ? `${h}h ${m}min` : `${h}h`;
  }, [course?.dureeTotale]);

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition flex flex-col">
      {/* Image et Badge Niveau */}
      <div
        className="relative h-48 bg-emerald-100 shrink-0 cursor-pointer"
        onClick={handleViewDetails}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") handleViewDetails();
        }}
      >
        {imageSrc ? (
          <img
            alt={course.titre || "Image du cours"}
            className="w-full h-full object-cover"
            src={imageSrc}
            onError={(e) => {
              e.currentTarget.src =
                "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=250&fit=crop";
            }}
          />
        ) : (
          <img
            alt={course.titre || "Image du cours"}
            className="w-full h-full object-cover"
            src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=250&fit=crop"
          />
        )}
        <div className="absolute top-3 left-3">
          <span className="bg-emerald-600 text-white text-xs px-3 py-1 rounded-full font-semibold">
            {course.niveau || "Tous niveaux"}
          </span>
        </div>
        {/* Badge Prix */}
        <div className="absolute top-3 right-3">
          {!course.prix || course.prix === 0 ? (
            <span className="bg-green-500 text-white text-xs px-3 py-1 rounded-full font-bold shadow-md flex items-center gap-1">
              ✓ Gratuit
            </span>
          ) : (
            <span className="bg-amber-500 text-white text-xs px-3 py-1 rounded-full font-bold shadow-md flex items-center gap-1">
              💳 {course.prix} €
            </span>
          )}
        </div>
      </div>

      <div className="p-5 flex flex-col flex-grow">
        {/* Titre et Note */}
        <div className="flex items-start justify-between mb-2 gap-2">
          <h3
            className="text-xl font-bold text-gray-900 line-clamp-2 cursor-pointer"
            onClick={handleViewDetails}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") handleViewDetails();
            }}
          >
            {course.titre}
          </h3>
          {/* ✅ CORRIGÉ : affiche la moyenne calculée depuis avis[] */}
          <div className="flex items-center gap-1 shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-yellow-400 fill-yellow-400">
              <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"></path>
            </svg>
            <span className="font-semibold text-gray-900 text-sm">{averageRating}</span>
            {Array.isArray(course?.avis) && course.avis.length > 0 && (
              <span className="text-xs text-gray-400">({course.avis.length})</span>
            )}
          </div>
        </div>

        {/* Catégorie */}
        <p className="text-sm text-gray-600 mb-3 flex-grow">{course.categorie}</p>

        {/* Méta-données — ✅ CORRIGÉ : dureeTotale + nbLecons */}
        <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
          <div className="flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 6v6l4 2"></path><circle cx="12" cy="12" r="10"></circle>
            </svg>
            <span>{dureeLabel}</span>
          </div>
          <div className="flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><path d="M16 3.128a4 4 0 0 1 0 7.744"></path><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><circle cx="9" cy="7" r="4"></circle>
            </svg>
            <span>{participantsCount} étudiant{participantsCount > 1 ? 's' : ''}</span>
          </div>
          {course?.nbLecons > 0 && (
            <div className="flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
              </svg>
              <span>{course.nbLecons} leçon{course.nbLecons > 1 ? 's' : ''}</span>
            </div>
          )}
        </div>

        {/* Prix et Bouton */}
        <div className="flex items-center justify-between mt-auto">
          <span className="text-emerald-600 font-bold text-xl">
            {course.prix === 0 ? "Gratuit" : `${course.prix} €`}
          </span>
          <button
            type="button"
            onClick={handleViewDetails}
            className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition font-semibold"
          >
            Voir le cours
          </button>
        </div>
      </div>
    </div>
  );
}
