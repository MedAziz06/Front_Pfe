import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useForm, useFieldArray } from 'react-hook-form';
import { User, Mail, BookOpen, Briefcase, Edit2, Save, X, Camera, Plus, Trash2, GraduationCap } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { apiPath, assetUrl } from '../services/api';

const API_URL = apiPath('/users');

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm();

  const { fields: specFields, append: appendSpec, remove: removeSpec } = useFieldArray({
    control,
    name: "specialites_sup"
  });

  const { fields: dipFields, append: appendDip, remove: removeDip } = useFieldArray({
    control,
    name: "diplomes"
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      // Tentative de récupération depuis l'API
      const response = await axios.get(`${API_URL}/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const mappedData = {
        ...response.data,
        specialites_sup: (response.data.specialites_sup || []).map(s => typeof s === 'string' ? { value: s } : s)
      };
      setProfileData(mappedData);
      reset(mappedData);
    } catch (error) {
      if (error.response?.status === 404 || error.response?.status === 401) {
        // En cas d'erreur de route ou d'authentification, on fallback sur le localStorage
        const fallbackData = JSON.parse(localStorage.getItem('user')) || {
          nom: '',
          email: '',
          bio: '',
          specialite: '',
          photo_profil: '',
          specialites_sup: [],
          diplomes: []
        };
        const mappedFallback = {
          ...fallbackData,
          specialites_sup: (fallbackData.specialites_sup || []).map(s => typeof s === 'string' ? { value: s } : s)
        };
        setProfileData(mappedFallback);
        reset(mappedFallback);
      } else {
        toast.error("Erreur lors du chargement du profil");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (data) => {
    try {
      const token = localStorage.getItem('token');
      
      const formData = new FormData();
      formData.append('nom', data.nom);
      formData.append('email', data.email);
      if (data.specialite !== undefined) formData.append('specialite', data.specialite);
      if (data.bio !== undefined) formData.append('bio', data.bio);
      
      const specSup = (data.specialites_sup || []).map(item => item?.value || item).filter(Boolean);
      formData.append('specialites_sup', JSON.stringify(specSup));
      formData.append('diplomes', JSON.stringify(data.diplomes || []));
      
      if (selectedFile) formData.append('image', selectedFile);

      const response = await axios.put(`${API_URL}/profile`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setProfileData(response.data.user || response.data);
      setIsEditing(false);
      setSelectedFile(null);
      setPreviewUrl(null);
      toast.success("Profil mis à jour avec succès");
      
      // Mettre à jour le localStorage si nécessaire
      const user = JSON.parse(localStorage.getItem('user'));
      localStorage.setItem('user', JSON.stringify({ ...user, ...data }));
    } catch (error) {
      toast.error("Erreur lors de la mise à jour");
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header/Cover */}
        <div className="h-32 bg-gradient-to-r from-emerald-500 to-teal-400"></div>

        <div className="px-6 sm:px-10 pb-10">
          {/* Avatar */}
          <div className="relative flex justify-between items-end -mt-16 mb-8">
            <div className="relative group">
              {loading ? (
                <div className="w-32 h-32 bg-gray-200 rounded-full border-4 border-white animate-pulse"></div>
              ) : (
                <>
                  <img
                    src={previewUrl || (profileData?.photo_profil ? assetUrl(profileData.photo_profil) : "https://ui-avatars.com/api/?name=" + (profileData?.nom || "User") + "&background=10b981&color=fff")}
                    alt="Profil"
                    className="w-32 h-32 rounded-full border-4 border-white object-cover bg-white"
                  />
                  {isEditing && (
                    <label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="w-8 h-8 text-white" />
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            setSelectedFile(file);
                            setPreviewUrl(URL.createObjectURL(file));
                          }
                        }}
                      />
                    </label>
                  )}
                </>
              )}
            </div>
            
            {!loading && (
              <div>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 font-medium transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                    Modifier
                  </button>
                ) : (
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        reset(profileData);
                        setIsEditing(false);
                        setSelectedFile(null);
                        setPreviewUrl(null);
                      }}
                      className="flex items-center gap-2 px-5 py-2.5 bg-gray-50 text-gray-600 rounded-xl hover:bg-gray-100 font-medium transition-colors"
                    >
                      <X className="w-4 h-4" />
                      Annuler
                    </button>
                    <button
                      onClick={handleSubmit(handleUpdate)}
                      className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 font-medium transition-colors shadow-sm shadow-emerald-200"
                    >
                      <Save className="w-4 h-4" />
                      Enregistrer
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="space-y-8">
            {loading ? (
              <div className="space-y-6">
                <div>
                  <div className="h-8 bg-gray-200 rounded-md w-1/3 animate-pulse mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded-md w-1/4 animate-pulse"></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                  <div className="h-28 bg-gray-50 rounded-xl animate-pulse"></div>
                  <div className="h-28 bg-gray-50 rounded-xl animate-pulse"></div>
                  <div className="h-36 bg-gray-50 rounded-xl animate-pulse md:col-span-2"></div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit(handleUpdate)}>
                <div className="mb-8">
                  {isEditing ? (
                    <div className="space-y-4 max-w-lg">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <User className="h-5 w-5 text-gray-400" />
                          </div>
                          <input
                            {...register("nom", { required: "Le nom est requis" })}
                            className={`block w-full pl-10 pr-3 py-2.5 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow ${errors.nom ? 'border-red-500 focus:ring-red-500' : 'border-gray-200'}`}
                            placeholder="Votre nom"
                          />
                        </div>
                        {errors.nom && <p className="mt-1 text-sm text-red-500">{errors.nom.message}</p>}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <h1 className="text-3xl font-bold text-gray-900">{profileData?.nom || "Non renseigné"}</h1>
                      <p className="text-gray-500 flex items-center gap-2 mt-2 text-lg">
                        <Briefcase className="w-5 h-5" />
                        {profileData?.specialite || "Spécialité non renseignée"}
                      </p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Email */}
                  <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 bg-white rounded-lg shadow-sm">
                        <Mail className="w-5 h-5 text-emerald-500" />
                      </div>
                      <h3 className="font-semibold text-gray-900">Email</h3>
                    </div>
                    {isEditing ? (
                      <div className="mt-3">
                        <input
                          {...register("email", { 
                            required: "L'email est requis",
                            pattern: {
                              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                              message: "Adresse email invalide"
                            }
                          })}
                          className={`block w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow ${errors.email ? 'border-red-500' : 'border-gray-200'}`}
                        />
                        {errors.email && <p className="mt-1.5 text-sm text-red-500">{errors.email.message}</p>}
                      </div>
                    ) : (
                      <p className="text-gray-700 font-medium pl-1">{profileData?.email || "Non renseigné"}</p>
                    )}
                  </div>

                  {/* Specialty (only show field in edit mode here) */}
                  {isEditing && (
                    <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-white rounded-lg shadow-sm">
                          <Briefcase className="w-5 h-5 text-emerald-500" />
                        </div>
                        <h3 className="font-semibold text-gray-900">Spécialité</h3>
                      </div>
                      <div className="mt-3">
                        <input
                          {...register("specialite")}
                          className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow"
                          placeholder="Ex: Développement Web"
                        />
                      </div>
                    </div>
                  )}

                  {/* Bio */}
                  <div className={`bg-gray-50 p-5 rounded-xl border border-gray-100 ${isEditing ? 'md:col-span-2' : 'md:col-span-2'}`}>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 bg-white rounded-lg shadow-sm">
                        <BookOpen className="w-5 h-5 text-emerald-500" />
                      </div>
                      <h3 className="font-semibold text-gray-900">Biographie</h3>
                    </div>
                    {isEditing ? (
                      <div className="mt-3">
                        <textarea
                          {...register("bio")}
                          rows="4"
                          className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none transition-shadow"
                          placeholder="Parlez-nous un peu de vous..."
                        ></textarea>
                      </div>
                    ) : (
                      <p className="text-gray-700 pl-1 leading-relaxed whitespace-pre-wrap">
                        {profileData?.bio || "Aucune biographie disponible. Cliquez sur modifier pour en ajouter une."}
                      </p>
                    )}
                  </div>

                  {/* Autres compétences / Spécialités */}
                  <div className="bg-gray-50 p-5 rounded-xl border border-gray-100 md:col-span-2">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 bg-white rounded-lg shadow-sm">
                        <Briefcase className="w-5 h-5 text-emerald-500" />
                      </div>
                      <h3 className="font-semibold text-gray-900">Autres compétences / Spécialités</h3>
                    </div>
                    {isEditing ? (
                      <div className="space-y-3">
                        {specFields.map((field, index) => (
                          <div key={field.id} className="flex gap-2">
                            <input
                              {...register(`specialites_sup.${index}.value`)}
                              className="block w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                              placeholder="Ex: Sciences du Hadith"
                            />
                            <button type="button" onClick={() => removeSpec(index)} className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors">
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        ))}
                        <button type="button" onClick={() => appendSpec({ value: "" })} className="flex items-center gap-2 text-sm text-emerald-600 hover:text-emerald-700 font-medium mt-2 transition-colors">
                          <Plus className="w-4 h-4" /> Ajouter une compétence
                        </button>
                      </div>
                    ) : (
                      <div className="mt-2 text-gray-700">
                        {profileData?.specialites_sup?.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {profileData.specialites_sup.map((spec, idx) => (
                              <span key={idx} className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-sm font-medium border border-emerald-100">
                                {spec.value || spec}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500 italic">Aucune compétence supplémentaire renseignée.</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Diplômes et Certifications */}
                  <div className="bg-gray-50 p-5 rounded-xl border border-gray-100 md:col-span-2">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 bg-white rounded-lg shadow-sm">
                        <GraduationCap className="w-5 h-5 text-emerald-500" />
                      </div>
                      <h3 className="font-semibold text-gray-900">Diplômes et Certifications</h3>
                    </div>
                    {isEditing ? (
                      <div className="space-y-4">
                        {dipFields.map((field, index) => (
                          <div key={field.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start border-b border-gray-200 pb-4">
                            <div className="md:col-span-5">
                              <input
                                {...register(`diplomes.${index}.titre`)}
                                className="block w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                placeholder="Titre du diplôme ou certificat"
                              />
                            </div>
                            <div className="md:col-span-4">
                              <input
                                {...register(`diplomes.${index}.etablissement`)}
                                className="block w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                placeholder="Établissement"
                              />
                            </div>
                            <div className="md:col-span-2">
                              <input
                                {...register(`diplomes.${index}.annee`)}
                                className="block w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                placeholder="Année"
                              />
                            </div>
                            <div className="md:col-span-1 flex justify-end">
                              <button type="button" onClick={() => removeDip(index)} className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors">
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </div>
                          </div>
                        ))}
                        <button type="button" onClick={() => appendDip({ titre: "", etablissement: "", annee: "" })} className="flex items-center gap-2 text-sm text-emerald-600 hover:text-emerald-700 font-medium transition-colors">
                          <Plus className="w-4 h-4" /> Ajouter un diplôme
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3 mt-2">
                        {profileData?.diplomes?.length > 0 ? profileData.diplomes.map((dip, idx) => (
                          <div key={idx} className="flex flex-col bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                            <span className="font-semibold text-gray-900">{dip.titre || "Titre non renseigné"}</span>
                            <span className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                              {dip.etablissement || "Établissement non renseigné"} 
                              {dip.annee && <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-medium rounded text-xs ml-2">{dip.annee}</span>}
                            </span>
                          </div>
                        )) : (
                          <p className="text-sm text-gray-500 italic">Aucun diplôme renseigné.</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
