import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Mail, BookOpen, Briefcase, GraduationCap, Award, Loader2 } from 'lucide-react';
import { apiPath, assetUrl } from '../services/api';

const TeacherProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTeacher = async () => {
      try {
        const response = await axios.get(apiPath(`/users/teacher/${id}`));
        setProfileData(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Erreur lors du chargement du profil");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchTeacher();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
      </div>
    );
  }

  if (error || !profileData) {
    return (
      <div className="text-center py-20 bg-gray-50 min-h-screen">
        <p className="text-red-500 font-semibold text-lg">{error || "Profil introuvable"}</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
        >
          Retour
        </button>
      </div>
    );
  }

  const avatarSrc = profileData.photo_profil
    ? assetUrl(profileData.photo_profil)
    : `https://ui-avatars.com/api/?name=${profileData.nom}&background=10b981&color=fff&size=128`;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 flex items-center gap-2 text-gray-600 hover:text-emerald-600 transition-colors font-medium"
        >
          <ArrowLeft className="w-5 h-5" /> Retour
        </button>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Header/Cover */}
          <div className="h-32 bg-gradient-to-r from-emerald-600 to-teal-500"></div>

          <div className="px-6 sm:px-10 pb-10">
            {/* Avatar & Infos de base */}
            <div className="relative flex justify-between items-end -mt-16 mb-8">
              <img
                src={avatarSrc}
                alt={profileData.nom}
                className="w-32 h-32 rounded-full border-4 border-white object-cover bg-white shadow-md"
              />
              <div className="bg-emerald-100 text-emerald-700 px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-2">
                <Award className="w-4 h-4" /> Enseignant
              </div>
            </div>

            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900">{profileData.nom}</h1>
              <p className="text-gray-500 flex items-center gap-2 mt-2 text-lg">
                <Briefcase className="w-5 h-5" />
                {profileData.specialite || "Spécialité non renseignée"}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Biographie */}
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 md:col-span-2">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-white rounded-lg shadow-sm">
                    <BookOpen className="w-5 h-5 text-emerald-500" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">À propos</h3>
                </div>
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {profileData.bio || "Cet enseignant n'a pas encore ajouté de biographie."}
                </p>
              </div>

              {/* Compétences / Spécialités supplémentaires */}
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 md:col-span-2">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-white rounded-lg shadow-sm">
                    <Briefcase className="w-5 h-5 text-emerald-500" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">Domaines d'expertise</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profileData.specialites_sup?.length > 0 ? (
                    profileData.specialites_sup.map((spec, idx) => (
                      <span
                        key={idx}
                        className="bg-emerald-50 text-emerald-700 px-4 py-1.5 rounded-full text-sm font-medium border border-emerald-100 shadow-sm"
                      >
                        {spec.value || spec}
                      </span>
                    ))
                  ) : (
                    <p className="text-gray-500 italic">Aucune expertise spécifique renseignée.</p>
                  )}
                </div>
              </div>

              {/* Diplômes */}
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 md:col-span-2">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-white rounded-lg shadow-sm">
                    <GraduationCap className="w-5 h-5 text-emerald-500" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">Diplômes & Certifications</h3>
                </div>
                <div className="space-y-4">
                  {profileData.diplomes?.length > 0 ? (
                    profileData.diplomes.map((dip, idx) => (
                      <div key={idx} className="flex flex-col bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                        <span className="font-bold text-gray-900 text-base">{dip.titre || "Titre non renseigné"}</span>
                        <div className="flex items-center text-sm text-gray-500 mt-1">
                          <span>{dip.etablissement || "Établissement non renseigné"}</span>
                          {dip.annee && (
                            <>
                              <span className="mx-2">•</span>
                              <span className="font-semibold text-emerald-600">{dip.annee}</span>
                            </>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 italic">Aucun diplôme renseigné.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherProfile;
