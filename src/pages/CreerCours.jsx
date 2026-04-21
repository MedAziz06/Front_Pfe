import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import axios from 'axios';
import { Trash2, GripVertical } from 'lucide-react';
import { DndContext, closestCenter } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const SortableVideoItem = ({ v, leconId, handleVideoChange, handleDeleteVideo }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: v.id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 bg-white shadow-sm transition-all relative group hover:border-emerald-300 hover:shadow-md z-10">
      <div {...attributes} {...listeners} className="cursor-grab text-gray-400 hover:text-emerald-500 flex-shrink-0 touch-none">
        <GripVertical size={20} />
      </div>
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] font-semibold text-gray-500 mb-1 uppercase tracking-wider">Titre de la vidéo</label>
          <input
            type="text"
            value={v.titre || ''}
            onChange={(e) => handleVideoChange(leconId, v.id, 'titre', e.target.value)}
            placeholder="Ex: Introduction..."
            className="w-full text-xs rounded-lg border border-gray-200 px-3 py-2 bg-gray-50/50 focus:bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
          />
        </div>
        <div>
          <label className="block text-[10px] font-semibold text-gray-500 mb-1 uppercase tracking-wider">Durée (minutes)</label>
          <input
            type="number"
            min="0"
            value={v.duree || ''}
            onChange={(e) => handleVideoChange(leconId, v.id, 'duree', e.target.value)}
            placeholder="Ex: 15"
            className="w-full text-xs rounded-lg border border-gray-200 px-3 py-2 bg-gray-50/50 focus:bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
          />
        </div>
      </div>
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => { e.stopPropagation(); handleDeleteVideo(leconId, v.id); }}
        className="flex items-center justify-center w-9 h-9 flex-shrink-0 rounded-full bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-colors duration-200"
        title="Supprimer la vidéo"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
};

export default function CreerCours() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  const [loading, setLoading] = useState(false);

  const [cours, setCours] = useState({
    titre: '',
    description: '',
    niveau: 'Débutant',
    categorie: '',
    prix: '',
    objectifs: [],
    prerequis: []
  });

  // 2. Image de couverture du cours
  const [imageCours, setImageCours] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // 3. État pour la liste des leçons (dynamique)
  const [lecons, setLecons] = useState([
    {
      id: 1,
      titre: '',
      videos: [],
      pdf: null,
      audio: null,
      collapsed: false,
      hasQuiz: false,
      quiz: {
        titre: '',
        description: '',
        questions: [],
      },
    }, // Une leçon par défaut
  ]);

  const [reviewMode, setReviewMode] = useState(false);

  useEffect(() => {
    if (id) {
      console.log('ID du cours à modifier :', id);
    }

    if (!isEditMode) return;

    const fetchCourse = async () => {
      try {
        const safeId = id.replace(/[^a-fA-F0-9]/g, ''); // Enlever les caractères invisibles
        console.log('ID nettoyé:', safeId);

        let token = localStorage.getItem('token');
        token = token ? token.trim() : '';

        const res = await axios.get(`http://localhost:5000/api/courses/teacher/${safeId}`, {
          headers: {
            Authorization: token ? `Bearer ${token}` : '',
            Accept: 'application/json',
          },
        });

        const data = res.data;
        const course = data.course || data;
        setCours({
          titre: course.titre || '',
          description: course.description || '',
          niveau: course.niveau || 'Débutant',
          categorie: course.categorie || '',
          prix: course.prix || '',
          objectifs: course.objectifs || [],
          prerequis: course.prerequis || []
        });

        if (course.imageCours) {
          const imageUrl = course.imageCours.startsWith('http')
            ? course.imageCours
            : `http://localhost:5000/${course.imageCours}`;
          setImagePreview(imageUrl);
          setImageCours(null);
        }

        const leconsFromApi = Array.isArray(data.lecons) ? data.lecons : [];
        if (leconsFromApi.length) {
          setLecons(
            leconsFromApi.map((l) => ({
              id: l._id || Date.now(),
              titre: l.titre || '',
              videos: Array.isArray(l.videos)
                ? l.videos.map((v, idx) => {
                    if (typeof v === 'string') {
                      const baseUrl = !v.startsWith('http') ? `http://localhost:5000/${v}` : v;
                      return { id: Date.now() + idx, url: baseUrl, file: null, titre: `Vidéo ${idx + 1}`, duree: '' };
                    }
                    if (typeof v === 'object' && v !== null) {
                      const baseUrl = v.url && !v.url.startsWith('http') ? `http://localhost:5000/${v.url}` : v.url;
                      return { id: v.id || Date.now() + idx, url: baseUrl, file: null, titre: v.titre || `Vidéo ${idx + 1}`, duree: v.duree || '' };
                    }
                    return null;
                  }).filter(Boolean)
                : [],
              pdf: l.pdfPath
                ? l.pdfPath.startsWith('http')
                  ? l.pdfPath
                  : `http://localhost:5000/${l.pdfPath}`
                : null,
              audio: l.audioPath
                ? l.audioPath.startsWith('http')
                  ? l.audioPath
                  : `http://localhost:5000/${l.audioPath}`
                : null,
              collapsed: false,
              hasQuiz: !!l.hasQuiz,
              quiz: l.quiz
                ? {
                    titre: l.quiz.titre || '',
                    description: l.quiz.description || '',
                    questions: (l.quiz.questions || []).map((q) => ({
                      id: q._id || Date.now(),
                      texte: q.texte || '',
                      points: q.points ?? 1,
                      reponses: (q.reponses || []).map((r) => ({
                        id: r._id || Date.now(),
                        texte: r.texte || '',
                        estCorrecte: !!r.estCorrecte,
                      })),
                    })),
                  }
                : { titre: '', description: '', questions: [] },
            })),
          );
        }
      } catch (error) {
        console.error('Erreur API:', error);
        toast.error("Impossible de charger le cours à modifier");
      }
    };

    fetchCourse();
  }, [id, isEditMode]);

  // --- GESTION DU COURS ---
  const handleCoursChange = (e) => {
    setCours({ ...cours, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageCours(file);
    const url = URL.createObjectURL(file);
    setImagePreview(url);
  };

  // --- GESTION DES LEÇONS ---
  const ajouterLecon = () => {
    setLecons([
      ...lecons, 
      {
        id: Date.now(),
        titre: '',
        videos: [],
        pdf: null,
        audio: null,
        collapsed: false,
        hasQuiz: false,
        quiz: {
          titre: '',
          description: '',
          questions: [],
        },
      },
    ]);
  };

  const supprimerLecon = (id) => {
    setLecons(lecons.filter(lecon => lecon.id !== id));
  };

  const handleLeconChange = (id, field, value) => {
    setLecons(lecons.map(lecon => 
      lecon.id === id ? { ...lecon, [field]: value } : lecon
    ));
  };

  const toggleCollapse = (id) => {
    setLecons(lecons.map(lecon =>
      lecon.id === id ? { ...lecon, collapsed: !lecon.collapsed } : lecon
    ));
  };

  const handleAddVideo = (id, files) => {
    const fileArray = Array.from(files || []);
    
    fileArray.forEach((file, idx) => {
      const videoId = Date.now() + idx;
      
      const newVideoInfo = {
        id: videoId,
        file: file,
        url: null,
        titre: file.name.split('.')[0] || `Nouvelle vidéo`,
        duree: ''
      };

      setLecons((prevLecons) => prevLecons.map(lecon => {
        if (lecon.id === id) {
          return { ...lecon, videos: [...(lecon.videos || []), newVideoInfo] };
        }
        return lecon;
      }));

      const videoElement = document.createElement('video');
      videoElement.preload = 'metadata';
      videoElement.onloadedmetadata = () => {
        window.URL.revokeObjectURL(videoElement.src);
        const durationInMinutes = Math.round(videoElement.duration / 60);
        
        setLecons((currentLecons) => currentLecons.map(l => 
          l.id === id ? {
            ...l,
            videos: (l.videos || []).map(v => v.id === videoId ? { ...v, duree: String(durationInMinutes) } : v)
          } : l
        ));
      };
      videoElement.src = URL.createObjectURL(file);
    });
  };

  const handleDragEndVideo = (event, lessonId) => {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      setLecons((prevLecons) => {
        return prevLecons.map((lecon) => {
          if (lecon.id === lessonId && lecon.videos) {
            const oldIndex = lecon.videos.findIndex(v => v.id === active.id);
            const newIndex = lecon.videos.findIndex(v => v.id === over.id);
            return {
              ...lecon,
              videos: arrayMove(lecon.videos, oldIndex, newIndex),
            };
          }
          return lecon;
        });
      });
    }
  };

  const handleDeleteVideo = (lessonId, videoId) => {
    setLecons(lecons.map(lecon =>
      lecon.id === lessonId ? {
        ...lecon,
        videos: (lecon.videos || []).filter(v => v.id !== videoId)
      } : lecon
    ));
  };

  const handleVideoChange = (lessonId, videoId, field, value) => {
    setLecons(lecons.map(lecon =>
      lecon.id === lessonId ? {
        ...lecon,
        videos: (lecon.videos || []).map(v => 
          v.id === videoId ? { ...v, [field]: value } : v
        )
      } : lecon
    ));
  };

  const calculerDureeTotale = (videos) => {
    if (!videos || videos.length === 0) return '0 min';
    const totalMinutes = videos.reduce((sum, v) => sum + (Number(v.duree) || 0), 0);
    if (totalMinutes === 0) return '0 min';
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    return hours > 0 ? `${hours}h ${mins}min` : `${mins} min`;
  };

  const handlePdfChange = (id, file) => {
    setLecons(lecons.map(lecon =>
      lecon.id === id ? { ...lecon, pdf: file } : lecon
    ));
  };

  const handleAudioChange = (id, file) => {
    setLecons(lecons.map(lecon =>
      lecon.id === id ? { ...lecon, audio: file } : lecon
    ));
  };

  // --- GESTION DES QUIZ ---
  const toggleQuiz = (id) => {
    setLecons(lecons.map(lecon => {
      if (lecon.id !== id) return lecon;
      const hasQuiz = !lecon.hasQuiz;
      return {
        ...lecon,
        hasQuiz,
        quiz: hasQuiz
          ? lecon.quiz && lecon.quiz.questions
            ? lecon.quiz
            : { titre: '', description: '', questions: [] }
          : { titre: '', description: '', questions: [] },
      };
    }));
  };

  const updateQuizField = (lessonId, field, value) => {
    setLecons(lecons.map(lecon =>
      lecon.id === lessonId
        ? { ...lecon, quiz: { ...lecon.quiz, [field]: value } }
        : lecon
    ));
  };

  const addQuestion = (lessonId) => {
    setLecons(lecons.map(lecon => {
      if (lecon.id !== lessonId) return lecon;
      const questions = lecon.quiz?.questions || [];
      return {
        ...lecon,
        quiz: {
          ...lecon.quiz,
          questions: [
            ...questions,
            {
              id: Date.now(),
              texte: '',
              points: 1,
              reponses: [],
            },
          ],
        },
      };
    }));
  };

  const updateQuestionField = (lessonId, questionId, field, value) => {
    setLecons(lecons.map(lecon => {
      if (lecon.id !== lessonId) return lecon;
      return {
        ...lecon,
        quiz: {
          ...lecon.quiz,
          questions: (lecon.quiz?.questions || []).map(q =>
            q.id === questionId ? { ...q, [field]: value } : q
          ),
        },
      };
    }));
  };

  const deleteQuestion = (lessonId, questionId) => {
    setLecons(lecons.map(lecon => {
      if (lecon.id !== lessonId) return lecon;
      return {
        ...lecon,
        quiz: {
          ...lecon.quiz,
          questions: (lecon.quiz?.questions || []).filter(q => q.id !== questionId),
        },
      };
    }));
  };

  const addAnswer = (lessonId, questionId) => {
    setLecons(lecons.map(lecon => {
      if (lecon.id !== lessonId) return lecon;
      return {
        ...lecon,
        quiz: {
          ...lecon.quiz,
          questions: (lecon.quiz?.questions || []).map(q => {
            if (q.id !== questionId) return q;
            return {
              ...q,
              reponses: [
                ...(q.reponses || []),
                { id: Date.now(), texte: '', estCorrecte: false },
              ],
            };
          }),
        },
      };
    }));
  };

  const updateAnswerField = (lessonId, questionId, answerId, field, value) => {
    setLecons(lecons.map(lecon => {
      if (lecon.id !== lessonId) return lecon;
      return {
        ...lecon,
        quiz: {
          ...lecon.quiz,
          questions: (lecon.quiz?.questions || []).map(q => {
            if (q.id !== questionId) return q;
            return {
              ...q,
              reponses: (q.reponses || []).map(r =>
                r.id === answerId ? { ...r, [field]: value } : r
              ),
            };
          }),
        },
      };
    }));
  };

  const setCorrectAnswer = (lessonId, questionId, answerId) => {
    setLecons(lecons.map(lecon => {
      if (lecon.id !== lessonId) return lecon;
      return {
        ...lecon,
        quiz: {
          ...lecon.quiz,
          questions: (lecon.quiz?.questions || []).map(q => {
            if (q.id !== questionId) return q;
            return {
              ...q,
              reponses: (q.reponses || []).map(r => ({
                ...r,
                estCorrecte: r.id === answerId,
              })),
            };
          }),
        },
      };
    }));
  };

  // --- ENVOI DU COURS (brouillon / publié) ---
  const submitCourse = async (status) => {
    setLoading(true);

    try {
      if (!cours.description.trim()) {
        toast.error("La description du cours est requise.");
        setLoading(false);
        return;
      }

      for (const lecon of lecons) {
        if (lecon.hasQuiz && lecon.quiz && !lecon.quiz.titre.trim()) {
          toast.error("Chaque quiz doit avoir un titre.");
          setLoading(false);
          return;
        }
        if (lecon.videos && lecon.videos.length > 0) {
          const hasEmptyTitle = lecon.videos.some(v => !v.titre || !v.titre.trim());
          if (hasEmptyTitle) {
            toast.error("Toutes les vidéos doivent avoir un titre avant de soumettre le cours.");
            setLoading(false);
            return;
          }
        }
      }

      // Validation basique du quiz en mode publication
      if (status === 'publié') {
        for (const lecon of lecons) {
          if (lecon.hasQuiz && lecon.quiz) {
            for (const q of lecon.quiz.questions || []) {
              if (!q.texte.trim()) {
                toast.error("Chaque question du quiz doit avoir un texte.");
                setLoading(false);
                return;
              }
              const reponsesValides = (q.reponses || []).filter(
                (r) => r.texte && r.estCorrecte,
              );
              if (!reponsesValides.length) {
                toast.error(
                  "Chaque question doit avoir au moins une réponse correcte sélectionnée.",
                );
                setLoading(false);
                return;
              }
            }
          }
        }
      }

      // Calculer nbLecons et dureeTotale
      const nbLecons = lecons.length;
      let dureeTotale = 0;
      lecons.forEach(l => {
        if (l.videos && l.videos.length > 0) {
          l.videos.forEach(v => {
            if (v.duree && !isNaN(v.duree)) {
               dureeTotale += Number(v.duree);
            }
          });
        }
      });

      // Pour envoyer des Fichiers + du Texte, on DOIT utiliser FormData
      const formData = new FormData();
      formData.append('titre', cours.titre);
      formData.append('dureeTotale', dureeTotale);
      formData.append('nbLecons', nbLecons);
      formData.append('description', cours.description);
      formData.append('niveau', cours.niveau);
      formData.append('categorie', cours.categorie);
      formData.append('status', status);
      formData.append('prix', cours.prix);
      formData.append('objectifs', JSON.stringify(cours.objectifs));
      formData.append('prerequis', JSON.stringify(cours.prerequis));

      if (imageCours) {
        formData.append('imageCours', imageCours);
      }

      // On ajoute les leçons (le backend devra les parser)
      formData.append(
        'lecons_data',
        JSON.stringify(
          lecons.map(l => ({
            titre: l.titre,
            videosData: Array.isArray(l.videos)
              ? l.videos.map((v) => ({
                  titre: v.titre,
                  duree: v.duree,
                  hasFile: v.file instanceof File,
                  url: (!v.file && v.url)
                    ? (v.url.startsWith('http://localhost:5000/')
                        ? v.url.replace('http://localhost:5000/', '')
                        : v.url)
                    : null
                }))
              : [],
            pdfExisting:
              typeof l.pdf === 'string'
                ? l.pdf.startsWith('http://localhost:5000/')
                  ? l.pdf.replace('http://localhost:5000/', '')
                  : l.pdf
                : null,
            audioExisting:
              typeof l.audio === 'string'
                ? l.audio.startsWith('http://localhost:5000/')
                  ? l.audio.replace('http://localhost:5000/', '')
                  : l.audio
                : null,
            hasQuiz: !!l.hasQuiz,
            quiz: l.hasQuiz
              ? {
                  titre: l.quiz?.titre || '',
                  description: l.quiz?.description || '',
                  questions: (l.quiz?.questions || []).map(q => ({
                    texte: q.texte,
                    points: q.points ?? 1,
                    reponses: (q.reponses || []).map(r => ({
                      texte: r.texte,
                      estCorrecte: !!r.estCorrecte,
                    })),
                  })),
                }
              : undefined,
          })),
        ),
      );

      // On ajoute les fichiers physiques pour les leçons
      lecons.forEach((lecon, index) => {
        if (lecon.videos && lecon.videos.length) {
          lecon.videos.forEach((v) => {
            if (v.file instanceof File) {
              formData.append(`videos_${index}`, v.file);
            }
          });
        }
        if (lecon.pdf instanceof File) {
          formData.append(`pdf_${index}`, lecon.pdf);
        }
        if (lecon.audio instanceof File) {
          formData.append(`audio_${index}`, lecon.audio);
        }
      });

      const token = localStorage.getItem('token');
      const url = isEditMode
        ? `http://localhost:5000/api/courses/${id}`
        : 'http://localhost:5000/api/courses/full';
      console.log('Token utilisé pour la requête cours :', token);
      
      const response = await axios({
        method: isEditMode ? 'put' : 'post',
        url: url,
        data: formData,
        headers: {
          Authorization: token ? `Bearer ${token}` : '',
          'Content-Type': 'multipart/form-data'
        },
      });

      toast.success(
        isEditMode
          ? 'Cours mis à jour avec succès !'
          : status === 'publié'
          ? "Cours publié avec succès !"
          : "Brouillon enregistré avec succès !",
      );
      navigate('/dashboard-enseignant');

    } catch (error) {
      toast.error("Erreur lors de la création du cours");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Toaster position="top-right" />
      
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">
            {isEditMode ? 'Modifier le cours' : 'Créer un nouveau cours'}
          </h2>
          <p className="text-gray-600 mt-1">Remplissez les informations et ajoutez vos leçons.</p>
        </div>
        <button onClick={() => navigate('/dashboard-enseignant')} className="text-gray-500 hover:text-emerald-600 font-semibold transition">
          Retour au tableau de bord
        </button>
      </div>

      <form onSubmit={(e) => e.preventDefault()} className="space-y-8">
        
        {/* --- SECTION 1 : INFOS DU COURS --- */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">1. Informations générales</h3>
          <div className="space-y-4">
            <label className="block text-sm">
              <span className="font-semibold text-gray-800">Titre du cours</span>
              <input type="text" name="titre" value={cours.titre} onChange={handleCoursChange} required placeholder="Ex: Apprentissage du Tajwid - Niveau 1" className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition" />
            </label>
            
            <label className="block text-sm">
              <span className="font-semibold text-gray-800">Description</span>
              <textarea name="description" value={cours.description} onChange={handleCoursChange} required rows="3" placeholder="Décrivez les objectifs de ce cours..." className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition resize-none"></textarea>
            </label>

            <label className="block text-sm">
              <span className="font-semibold text-gray-800">Niveau</span>
              <select name="niveau" value={cours.niveau} onChange={handleCoursChange} className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition">
                <option value="Débutant">Débutant</option>
                <option value="Intermédiaire">Intermédiaire</option>
                <option value="Avancé">Avancé</option>
              </select>
            </label>

            <label className="block text-sm">
              <span className="font-semibold text-gray-800">Catégorie</span>
              <select
                name="categorie"
                value={cours.categorie}
                onChange={handleCoursChange}
                className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
                required
              >
                <option value="">Choisir une catégorie</option>
                <option value="Coran">Coran</option>
                <option value="Langue Arabe">Langue Arabe</option>
                <option value="Tajwid">Tajwid</option>
                <option value="Sciences Islamiques">Sciences Islamiques</option>
              </select>
            </label>

            <label className="block text-sm">
              <span className="font-semibold text-gray-800">Prix (€)</span>
              <input type="number" name="prix" value={cours.prix} onChange={handleCoursChange} placeholder="0 pour gratuit" className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition" />
            </label>

            <div>
              <span className="font-semibold text-gray-800 block mb-2">Objectifs d'apprentissage</span>
              <div className="space-y-2">
                {cours.objectifs.map((obj, i) => (
                  <div key={i} className="flex gap-2">
                    <input type="text" value={obj} onChange={(e) => {
                      const newObj = [...cours.objectifs];
                      newObj[i] = e.target.value;
                      setCours({ ...cours, objectifs: newObj });
                    }} className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition" placeholder="Ex: Maîtriser les règles du Tajwid..." />
                    <button type="button" onClick={() => {
                      const newObj = cours.objectifs.filter((_, idx) => idx !== i);
                      setCours({ ...cours, objectifs: newObj });
                    }} className="text-red-500 hover:text-red-700 px-3 py-2 bg-red-50 rounded-xl transition">X</button>
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => setCours({ ...cours, objectifs: [...cours.objectifs, ""] })} className="mt-2 text-emerald-600 hover:text-emerald-700 text-sm font-semibold flex items-center gap-1 transition">
                <span>+</span> Ajouter un objectif
              </button>
            </div>

            <div>
              <span className="font-semibold text-gray-800 block mb-2">Prérequis</span>
              <div className="space-y-2">
                {cours.prerequis.map((pre, i) => (
                  <div key={i} className="flex gap-2">
                    <input type="text" value={pre} onChange={(e) => {
                      const newPre = [...cours.prerequis];
                      newPre[i] = e.target.value;
                      setCours({ ...cours, prerequis: newPre });
                    }} className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition" placeholder="Ex: Savoir lire l'alphabet arabe..." />
                    <button type="button" onClick={() => {
                      const newPre = cours.prerequis.filter((_, idx) => idx !== i);
                      setCours({ ...cours, prerequis: newPre });
                    }} className="text-red-500 hover:text-red-700 px-3 py-2 bg-red-50 rounded-xl transition">X</button>
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => setCours({ ...cours, prerequis: [...cours.prerequis, ""] })} className="mt-2 text-emerald-600 hover:text-emerald-700 text-sm font-semibold flex items-center gap-1 transition">
                <span>+</span> Ajouter un prérequis
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-[1.2fr,1fr] gap-4 items-start">
              <div>
                <span className="font-semibold text-gray-800 block mb-2">Image de couverture</span>
                <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-emerald-200 rounded-2xl px-4 py-6 cursor-pointer bg-emerald-50/40 hover:bg-emerald-50 transition">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-8 h-8 text-emerald-600 mb-2"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="9" cy="9" r="2" />
                    <path d="m21 15-3.5-3.5a2 2 0 0 0-3 0L9 17l-2-2-4 4" />
                  </svg>
                  <p className="text-sm font-semibold text-emerald-700">
                    Déposer ou choisir une image
                  </p>
                  <p className="text-xs text-emerald-700/70 mt-1">
                    PNG, JPG, WEBP – 5Mo max
                  </p>
                </label>
              </div>

              {imagePreview && (
                <div className="rounded-2xl border border-gray-100 overflow-hidden shadow-sm bg-gray-50">
                  <img
                    src={imagePreview}
                    alt="Aperçu couverture"
                    className="w-full h-40 object-cover"
                  />
                  <div className="px-3 py-2 text-xs text-gray-600 border-t border-gray-100">
                    Aperçu de l'image de couverture
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* --- SECTION 2 : LEÇONS & MÉDIAS --- */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4 border-b pb-2">
            <h3 className="text-xl font-bold text-gray-800">2. Programme (Leçons & Quiz)</h3>
            <button type="button" onClick={ajouterLecon} className="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-lg font-semibold hover:bg-emerald-200 transition text-sm flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
              Ajouter une leçon
            </button>
          </div>

          <div className="space-y-4">
            {lecons.map((lecon, index) => (
              <div
                key={lecon.id}
                className="p-4 border border-gray-200 rounded-2xl bg-gray-50 relative group shadow-sm"
              >
                {/* Poignée drag & drop visuelle */}
                <div className="absolute left-3 top-4 flex flex-col gap-1 text-gray-300 cursor-move">
                  <span className="block w-1.5 h-1.5 rounded-full bg-gray-300" />
                  <span className="block w-1.5 h-1.5 rounded-full bg-gray-300" />
                  <span className="block w-1.5 h-1.5 rounded-full bg-gray-300" />
                </div>

                {/* Boutons actions */}
                <div className="absolute top-3 right-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleCollapse(lecon.id)}
                    className="text-gray-400 hover:text-emerald-600 transition"
                  >
                    {lecon.collapsed ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="6 15 12 9 18 15" />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    )}
                  </button>

                  {lecons.length > 1 && (
                    <button
                      type="button"
                      onClick={() => supprimerLecon(lecon.id)}
                      className="text-red-400 hover:text-red-600 transition"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 6h18" />
                        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                      </svg>
                    </button>
                  )}
                </div>

                {/* En-tête module */}
                <div className="flex items-center gap-3 pl-8 mb-3">
                  <div className="h-8 w-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">
                    {index + 1}
                  </div>
                  <h4 className="font-semibold text-emerald-700">
                    Module {index + 1}
                    {lecon.titre && (
                      <span className="ml-2 text-xs text-gray-500">
                        — {lecon.titre}
                      </span>
                    )}
                  </h4>
                </div>

                {/* Vue résumée si replié */}
                {lecon.collapsed ? (
                  <div className="pl-8 text-sm text-gray-600 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white border border-gray-200 text-xs">
                        {lecon.videos?.length ? '🎥 Vidéos' : null}
                        {lecon.pdf ? '📄 PDF' : null}
                        {lecon.audio ? '🎧 Audio' : null}
                      </span>
                      {(lecon.videos?.length || lecon.pdf || lecon.audio) && (
                        <span className="text-xs text-gray-500 truncate max-w-[160px]">
                          {lecon.videos?.length
                            ? `${lecon.videos.length} vidéo(s)`
                            : lecon.pdf
                            ? lecon.pdf.name
                            : lecon.audio
                            ? lecon.audio.name
                            : ''}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-gray-400">
                      Cliquer sur la flèche pour modifier
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pl-8">
                      {/* Titre leçon */}
                      <div className="col-span-1 md:col-span-2">
                        <input
                          type="text"
                          placeholder="Titre de la leçon..."
                          value={lecon.titre}
                          onChange={(e) =>
                            handleLeconChange(lecon.id, 'titre', e.target.value)
                          }
                          required
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>

                      <div className="col-span-1" />
                    </div>

                    {/* Groupe de ressources multimédia */}
                    <div className="mt-4 pl-8 space-y-4">
                      {/* Vidéos */}
                      <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-4 py-3">
                        {/* Header with global calculator */}
                        <div className="flex flex-col gap-3 border-b border-gray-100 pb-3 mb-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-lg">
                                🎥
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-gray-800">Vidéos</p>
                                <p className="text-[11px] text-gray-500">
                                  Ajoutez une ou plusieurs vidéos pour cette leçon.
                                </p>
                              </div>
                            </div>
                            <label className="inline-flex items-center px-3 py-2 rounded-full bg-emerald-600 text-white text-xs font-semibold cursor-pointer hover:bg-emerald-700 transition shadow-sm">
                              <input
                                type="file"
                                className="hidden"
                                accept="video/*"
                                multiple
                                onChange={(e) => handleAddVideo(lecon.id, e.target.files)}
                              />
                              Ajouter des vidéos
                            </label>
                          </div>
                          
                          {/* Calculateur Global */}
                          {lecon.videos?.length > 0 && (
                            <div className="flex items-center gap-3 bg-emerald-50/50 px-3 py-2 rounded-lg border border-emerald-100/50 self-start">
                              <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                <span className="text-xs font-semibold text-emerald-800">Total : {lecon.videos.length} vidéo{lecon.videos.length > 1 ? 's' : ''}</span>
                              </div>
                              <div className="flex items-center gap-2 border-l border-emerald-200 pl-3">
                                <span className="text-xs font-semibold text-emerald-800">Durée cumulée :</span>
                                <span className="text-xs font-bold text-emerald-600 bg-white px-2 py-0.5 rounded-md border border-emerald-100 shadow-sm">{calculerDureeTotale(lecon.videos)}</span>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Liste des vidéos */}
                        {lecon.videos?.length > 0 && (
                          <div className="mt-2 space-y-2">
                            <DndContext collisionDetection={closestCenter} onDragEnd={(e) => handleDragEndVideo(e, lecon.id)}>
                              <SortableContext items={lecon.videos.map(v => v.id)} strategy={verticalListSortingStrategy}>
                                {lecon.videos.map((v) => (
                                  <SortableVideoItem 
                                    key={v.id} 
                                    v={v} 
                                    leconId={lecon.id} 
                                    handleVideoChange={handleVideoChange} 
                                    handleDeleteVideo={handleDeleteVideo} 
                                  />
                                ))}
                              </SortableContext>
                            </DndContext>
                          </div>
                        )}
                      </div>

                      {/* PDF */}
                      <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-4 py-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-lg">
                              📄
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-800">
                                Support PDF
                              </p>
                              <p className="text-xs text-gray-500">
                                Document de support ou fiche récapitulative.
                              </p>
                            </div>
                          </div>
                          <label className="inline-flex items-center px-3 py-2 rounded-full bg-emerald-600 text-white text-xs font-semibold cursor-pointer hover:bg-emerald-700 transition">
                            <input
                              type="file"
                              className="hidden"
                              accept=".pdf"
                              onChange={(e) => handlePdfChange(lecon.id, e.target.files[0])}
                            />
                            Ajouter un PDF
                          </label>
                        </div>
                        {lecon.pdf && (
                          <p className="mt-2 text-xs text-gray-600 truncate">
                            Fichier PDF : <span className="font-medium">{lecon.pdf.name}</span>
                          </p>
                        )}
                      </div>

                      {/* Audio */}
                      <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-4 py-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-lg">
                              🎧
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-800">
                                Version audio / podcast
                              </p>
                              <p className="text-xs text-gray-500">
                                Ajoutez une version audio de la leçon.
                              </p>
                            </div>
                          </div>
                          <label className="inline-flex items-center px-3 py-2 rounded-full bg-emerald-600 text-white text-xs font-semibold cursor-pointer hover:bg-emerald-700 transition">
                            <input
                              type="file"
                              className="hidden"
                              accept="audio/*"
                              onChange={(e) => handleAudioChange(lecon.id, e.target.files[0])}
                            />
                            Ajouter un audio
                          </label>
                        </div>
                        {lecon.audio && (
                          <p className="mt-2 text-xs text-gray-600 truncate">
                            Fichier audio : <span className="font-medium">{lecon.audio.name}</span>
                          </p>
                        )}
                      </div>

                      {/* Quiz Builder */}
                      <div className="rounded-2xl border border-purple-200 bg-purple-50/60 px-4 py-3 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-purple-600 text-white text-sm font-bold">
                              ?
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-purple-900">
                                Quiz de la leçon
                              </p>
                              <p className="text-xs text-purple-800/80">
                                Ajoutez des questions à choix multiple pour cette leçon.
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleQuiz(lecon.id)}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                              lecon.hasQuiz
                                ? 'bg-purple-600 text-white border-purple-600'
                                : 'bg-white text-purple-700 border-purple-200 hover:bg-purple-100'
                            }`}
                          >
                            {lecon.hasQuiz ? 'Supprimer le quiz' : 'Ajouter un quiz'}
                          </button>
                        </div>

                        {lecon.hasQuiz && (
                          <div className="mt-3 space-y-4">
                            {/* En-tête du quiz */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-semibold text-purple-900 mb-1">
                                  Titre du quiz
                                </label>
                                <input
                                  type="text"
                                  value={lecon.quiz?.titre || ''}
                                  onChange={(e) =>
                                    updateQuizField(lecon.id, 'titre', e.target.value)
                                  }
                                  className="w-full rounded-lg border border-purple-200 bg-white px-3 py-2 text-xs focus:ring-2 focus:ring-purple-400 focus:border-purple-400"
                                  placeholder="Ex: Quiz de révision du module"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-purple-900 mb-1">
                                  Description
                                </label>
                                <input
                                  type="text"
                                  value={lecon.quiz?.description || ''}
                                  onChange={(e) =>
                                    updateQuizField(lecon.id, 'description', e.target.value)
                                  }
                                  className="w-full rounded-lg border border-purple-200 bg-white px-3 py-2 text-xs focus:ring-2 focus:ring-purple-400 focus:border-purple-400"
                                  placeholder="Bref résumé du quiz (optionnel)"
                                />
                              </div>
                            </div>

                            {/* Questions */}
                            <div className="space-y-3">
                              {(lecon.quiz?.questions || []).map((q) => (
                                <div
                                  key={q.id}
                                  className="rounded-xl border border-purple-200 bg-white px-3 py-3 space-y-2"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex-1 space-y-2">
                                      <div>
                                        <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                                          Question
                                        </label>
                                        <input
                                          type="text"
                                          value={q.texte}
                                          onChange={(e) =>
                                            updateQuestionField(
                                              lecon.id,
                                              q.id,
                                              'texte',
                                              e.target.value,
                                            )
                                          }
                                          className="w-full rounded-lg border border-purple-200 bg-white px-3 py-1.5 text-xs focus:ring-2 focus:ring-purple-300 focus:border-purple-400"
                                          placeholder="Texte de la question"
                                        />
                                      </div>
                                      <div className="w-28">
                                        <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                                          Points
                                        </label>
                                        <input
                                          type="number"
                                          min="1"
                                          value={q.points ?? 1}
                                          onChange={(e) =>
                                            updateQuestionField(
                                              lecon.id,
                                              q.id,
                                              'points',
                                              Number(e.target.value) || 1,
                                            )
                                          }
                                          className="w-full rounded-lg border border-purple-200 bg-white px-2 py-1 text-xs focus:ring-2 focus:ring-purple-300 focus:border-purple-400"
                                        />
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => deleteQuestion(lecon.id, q.id)}
                                      className="text-[11px] text-red-500 hover:text-red-600 font-semibold"
                                    >
                                      Supprimer
                                    </button>
                                  </div>

                                  {/* Réponses */}
                                  <div className="mt-2 space-y-1">
                                    <p className="text-[11px] font-semibold text-purple-900">
                                      Réponses possibles
                                    </p>
                                    {(q.reponses || []).map((r) => (
                                      <div
                                        key={r.id}
                                        className="flex items-center gap-2 text-xs"
                                      >
                                        <input
                                          type="radio"
                                          name={`correct-${lecon.id}-${q.id}`}
                                          className="text-purple-600"
                                          checked={!!r.estCorrecte}
                                          onChange={() =>
                                            setCorrectAnswer(lecon.id, q.id, r.id)
                                          }
                                        />
                                        <input
                                          type="text"
                                          value={r.texte}
                                          onChange={(e) =>
                                            updateAnswerField(
                                              lecon.id,
                                              q.id,
                                              r.id,
                                              'texte',
                                              e.target.value,
                                            )
                                          }
                                          className="flex-1 rounded-lg border border-purple-200 bg-white px-2 py-1 text-xs focus:ring-1 focus:ring-purple-300 focus:border-purple-400"
                                          placeholder="Texte de la réponse"
                                        />
                                        <span className="text-[10px] text-purple-700">
                                          {r.estCorrecte ? 'Correcte' : 'Option'}
                                        </span>
                                      </div>
                                    ))}
                                    <button
                                      type="button"
                                      onClick={() => addAnswer(lecon.id, q.id)}
                                      className="mt-1 text-[11px] text-purple-700 hover:text-purple-900 font-semibold"
                                    >
                                      + Ajouter une réponse
                                    </button>
                                  </div>
                                </div>
                              ))}

                              <button
                                type="button"
                                onClick={() => addQuestion(lecon.id)}
                                className="inline-flex items-center px-3 py-1.5 rounded-full bg-purple-600 text-white text-[11px] font-semibold hover:bg-purple-700 transition"
                              >
                                + Ajouter une question
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
        {/* Mode aperçu */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-800">Mode aperçu</p>
            <p className="text-xs text-gray-500">
              Visualisez le rendu du cours avant de le publier.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setReviewMode(!reviewMode)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
              reviewMode
                ? 'bg-emerald-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {reviewMode ? 'Désactiver l’aperçu' : 'Activer l’aperçu'}
          </button>
        </div>

        {reviewMode && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
            <h3 className="text-lg font-bold text-gray-900">Aperçu du cours</h3>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 space-y-1">
                <p className="text-sm text-gray-500">Titre</p>
                <p className="text-base font-semibold text-gray-900">{cours.titre || '—'}</p>
                <p className="text-sm text-gray-500 mt-3">Catégorie • Niveau</p>
                <p className="text-base text-gray-800">
                  {cours.categorie || '—'} {cours.niveau ? `• ${cours.niveau}` : ''}
                </p>
              </div>
              {imagePreview && (
                <div className="w-full md:w-48 rounded-xl overflow-hidden border border-gray-100">
                  <img src={imagePreview} alt="Preview" className="w-full h-28 object-cover" />
                </div>
              )}
            </div>
            <div className="mt-4 space-y-2">
              <p className="text-sm font-semibold text-gray-800">Modules</p>
              <ul className="space-y-1 text-sm text-gray-700">
                {lecons.map((l, idx) => (
                  <li key={l.id} className="flex items-center justify-between">
                    <span>
                      {idx + 1}. {l.titre || 'Sans titre'}
                    </span>
                    <span className="text-xs text-gray-500">
                      {l.videos?.length ? `🎥 ${l.videos.length}` : ''}
                      {l.pdf ? ' • 📄 1' : ''}
                      {l.audio ? ' • 🎧 1' : ''}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-3">
          {isEditMode && (
            <button
              type="button"
              disabled={loading}
              onClick={() => navigate('/dashboard-enseignant')}
              className="w-full md:w-1/3 bg-white text-gray-700 font-semibold text-sm py-3 rounded-xl border border-gray-200 hover:bg-gray-50 shadow-sm transition disabled:opacity-50"
            >
              Annuler
            </button>
          )}
          <button
            type="button"
            disabled={loading}
            onClick={() => submitCourse('brouillon')}
            className={`w-full ${
              isEditMode ? 'md:w-1/3' : 'md:w-1/2'
            } bg-white text-emerald-700 font-semibold text-sm py-3 rounded-xl border border-emerald-200 hover:bg-emerald-50 shadow-sm transition disabled:opacity-50`}
          >
            {loading
              ? 'Enregistrement...'
              : isEditMode
              ? 'Mettre à jour en brouillon'
              : 'Enregistrer comme brouillon'}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => submitCourse('publié')}
            className={`w-full ${
              isEditMode ? 'md:w-1/3' : 'md:w-1/2'
            } bg-emerald-600 text-white font-bold text-sm py-3 rounded-xl hover:bg-emerald-700 shadow-lg transition disabled:opacity-50 flex justify-center items-center gap-2`}
          >
            {loading
              ? 'Publication en cours...'
              : isEditMode
              ? 'Enregistrer les modifications'
              : 'Publier le cours'}
          </button>
        </div>
      </form>
    </div>
  );
}