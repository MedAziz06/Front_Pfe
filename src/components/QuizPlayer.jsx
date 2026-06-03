import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { CheckCircle, XCircle, ArrowRight, Trophy, RotateCcw } from 'lucide-react';

const QuizPlayer = ({ quizData, courseId, lessonId, onQuizComplete, isAdmin = false }) => {
  const defaultQuiz = {
    titre: "Test de validation : Les Bases",
    questions: [
      {
        question: "Quel est le rôle principal d'une API REST ?",
        options: [
          "Créer des interfaces graphiques",
          "Permettre la communication entre un client et un serveur",
          "Stocker des bases de données",
          "Compiler du code JavaScript"
        ],
        reponseCorrecte: 1
      },
      {
        question: "Laquelle de ces bases de données est de type NoSQL ?",
        options: ["MySQL", "PostgreSQL", "MongoDB", "Oracle"],
        reponseCorrecte: 2
      }
    ]
  };

  const quiz = quizData || defaultQuiz;

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption]             = useState(null);
  const [score, setScore]                               = useState(0);
  const [showResults, setShowResults]                   = useState(false);

  // Ref pour éviter la double-sauvegarde en mode strict React
  const savedRef = useRef(false);

  const totalQuestions    = quiz?.questions?.length || 0;
  const currentQuestion   = quiz?.questions?.[currentQuestionIndex];
  const progressPercentage = totalQuestions > 0 ? (currentQuestionIndex / totalQuestions) * 100 : 0;
  const percentageScore   = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  const isSuccess         = percentageScore >= 90;

  // ── Sauvegarde automatique à chaque fin de tentative ──────────────────────
  useEffect(() => {
    if (!showResults) {
      savedRef.current = false; // reset pour la prochaine tentative
      return;
    }
    if (savedRef.current) return;  // déjà sauvegardé pour cette tentative
    if (!courseId || !lessonId || isAdmin) return;

    savedRef.current = true;

    const token = localStorage.getItem('token');
    axios.post(
      'http://localhost:5000/api/progress/save-quiz-result',
      {
        coursId: courseId,
        lessonId,
        quizId: quiz?._id || undefined,
        score: percentageScore,
        total: totalQuestions
      },
      { headers: { Authorization: `Bearer ${token}` } }
    )
      .then(() => console.log('✅ Tentative sauvegardée :', percentageScore, '%'))
      .catch(err => console.error('Erreur sauvegarde tentative:', err.response?.data || err.message));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showResults]);

  // ─────────────────────────────────────────────────────────────────────────
  if (!quiz || !quiz.questions) {
    return <p className="text-center mt-10 text-gray-500">Chargement du quiz...</p>;
  }

  const handleOptionClick = (index) => setSelectedOption(index);

  const handleNextQuestion = () => {
    let isCorrect = false;
    if (selectedOption === currentQuestion.reponseCorrecte) {
      isCorrect = true;
    } else if (currentQuestion.reponses && currentQuestion.reponses[selectedOption]?.estCorrecte) {
      isCorrect = true;
    }

    const newScore = isCorrect ? score + 1 : score;

    if (currentQuestionIndex + 1 < totalQuestions) {
      if (isCorrect) setScore(newScore);
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedOption(null);
    } else {
      if (isCorrect) setScore(newScore);
      setShowResults(true);
    }
  };

  const handleRetry = () => {
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setScore(0);
    setShowResults(false);
  };

  // ── ÉCRAN DES RÉSULTATS ────────────────────────────────────────────────────
  if (showResults) {
    const handleFinishQuiz = async () => {
      try {
        const token = localStorage.getItem('token');
        if (courseId && lessonId && !isAdmin) {
          await axios.patch(
            'http://localhost:5000/api/progress/update',
            { courseId, lessonId, quizScore: percentageScore },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          console.log('✅ Progression leçon mise à jour.');
        }
        if (onQuizComplete) onQuizComplete(percentageScore, isSuccess);
      } catch (err) {
        console.error('Erreur finalisation quiz:', err.response?.data || err.message);
        if (onQuizComplete) onQuizComplete(percentageScore, isSuccess);
      }
    };

    return (
      <div className="max-w-2xl mx-auto mt-10 bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
        <div className="p-10 text-center">
          <div className="flex justify-center mb-6">
            {isSuccess ? (
              <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center animate-bounce">
                <Trophy size={48} className="text-emerald-500" />
              </div>
            ) : (
              <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center">
                <XCircle size={48} className="text-red-500" />
              </div>
            )}
          </div>

          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            {isSuccess ? "Félicitations !" : "Vous devez obtenir au moins 90% pour continuer."}
          </h2>
          <p className="text-gray-500 mb-8">Vous avez terminé le quiz : {quiz.titre}</p>

          <div className="flex justify-center items-center gap-4 mb-10">
            <div className={`text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r ${isSuccess ? 'from-emerald-500 to-teal-400' : 'from-red-500 to-orange-400'}`}>
              {percentageScore}%
            </div>
            <div className="text-left text-sm text-gray-400 font-medium leading-tight">
              de bonnes<br />réponses
            </div>
          </div>

          <div className="flex justify-center gap-4">
            <button
              onClick={handleRetry}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                !isSuccess
                  ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-200 active:scale-95'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
              }`}
            >
              <RotateCcw size={18} /> Recommencer
            </button>
            {isSuccess && (
              <button
                onClick={handleFinishQuiz}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-200 transition-all active:scale-95"
              >
                <CheckCircle size={18} /> Continuer le cours
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── ÉCRAN DU QUIZ ──────────────────────────────────────────────────────────
  return (
    <div className="max-w-2xl mx-auto mt-10 bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
      {/* HEADER & BARRE DE PROGRESSION */}
      <div className="bg-gray-50 border-b border-gray-100 p-6">
        <div className="flex justify-between items-end mb-4">
          <div>
            <p className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-1">Quiz en cours</p>
            <h2 className="text-lg font-bold text-gray-800">{quiz.titre}</h2>
          </div>
          <span className="text-sm font-semibold text-gray-400">
            {currentQuestionIndex + 1} / {totalQuestions}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* CORPS DE LA QUESTION */}
      <div className="p-8">
        {!currentQuestion ? (
          <p className="text-red-500 text-center font-semibold">Erreur: Impossible de charger la question actuelle.</p>
        ) : (
          <>
            <h3 className="text-xl font-bold text-gray-800 mb-8 leading-snug">
              {currentQuestion.question || currentQuestion.texte}
            </h3>

            <div className="space-y-3">
              {(currentQuestion?.reponses || currentQuestion?.options || []).length > 0 ? (
                (currentQuestion.reponses || currentQuestion.options).map((option, index) => {
                  const isSelected = selectedOption === index;
                  const optionTexte = typeof option === 'string' ? option : option.texte;
                  return (
                    <button
                      key={index}
                      onClick={() => handleOptionClick(index)}
                      className={`w-full flex items-center p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-4 ring-emerald-50'
                          : 'border-gray-100 bg-white text-gray-600 hover:border-emerald-200 hover:bg-gray-50'
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-4 flex-shrink-0 transition-colors ${
                        isSelected ? 'border-emerald-500 bg-emerald-500' : 'border-gray-300'
                      }`}>
                        {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                      <span className="text-[15px] font-medium">{optionTexte}</span>
                    </button>
                  );
                })
              ) : (
                <p className="text-gray-500 italic text-center py-4">Aucune option disponible</p>
              )}
            </div>

            {/* FOOTER */}
            <div className="mt-10 flex justify-end">
              <button
                onClick={handleNextQuestion}
                disabled={selectedOption === null}
                className={`flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold transition-all duration-200 ${
                  selectedOption !== null
                    ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-200 active:scale-95'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                {currentQuestionIndex + 1 === totalQuestions ? 'Terminer' : 'Suivant'}
                <ArrowRight size={18} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default QuizPlayer;