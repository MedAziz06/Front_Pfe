import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, FileText, BookOpen } from 'lucide-react';

const CourseProgram = ({ lessons, courseId, isEnrolled = true, enrollmentData }) => {
  const navigate = useNavigate();

  if (!lessons || lessons.length === 0) {
    return (
      <div className="p-6 text-center text-gray-400 italic">
        Aucun programme disponible pour ce cours.
      </div>
    );
  }

  const getVideoCount = (videos) => {
    if (!videos) return 0;
    if (!Array.isArray(videos)) return 0;
    return videos.filter((v) => v !== null && v !== undefined).length;
  };

  const handleLessonClick = (moduleId) => {
    if (!isEnrolled) return;
    navigate(`/cours/${courseId}/lecon/${moduleId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 tracking-tight">
          Programme du cours
        </h2>

        <div className="space-y-3">
          {lessons.map((lesson, index) => {
            const videoCount = getVideoCount(lesson.videos);

            // Calcul progression locale
            let watchedCount = 0;
            if (enrollmentData?.lessonsProgress) {
                const lp = enrollmentData.lessonsProgress.find(p => String(p.lesson_id) === String(lesson._id));
                if (lp && lp.watchedVideos) {
                    watchedCount = lp.watchedVideos.length;
                }
            }
            // Fix: Plafonner watchedCount et progressPct
            const actualWatchedCount = Math.min(watchedCount, videoCount);
            const progressPct = videoCount > 0 ? Math.min(100, Math.round((actualWatchedCount / videoCount) * 100)) : 0;

            return (
              <div
                key={lesson._id || index}
                onClick={() => handleLessonClick(lesson._id)}
                className={`bg-white rounded-2xl overflow-hidden border ${isEnrolled ? 'cursor-pointer hover:border-emerald-200 hover:shadow hover:shadow-emerald-50' : 'cursor-default border-gray-100'} shadow-sm transition-all duration-200`}
              >
                <div className="flex items-center justify-between px-6 py-5">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-sm flex-shrink-0">
                      {lesson.ordre || index + 1}
                    </div>

                    <div>
                      <p className="font-semibold text-gray-800 text-[15px] leading-snug">
                        {lesson.titre}
                      </p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="flex items-center gap-1 text-xs text-gray-500">
                          <BookOpen size={12} />
                          {videoCount} vidéo{videoCount > 1 ? 's' : ''}
                        </span>
                        
                        {isEnrolled && videoCount > 0 && (
                          <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                            {progressPct}% complété
                          </span>
                        )}

                        {lesson.pdfPath && (
                          <span className="flex items-center gap-1 text-xs text-blue-500">
                            <FileText size={12} /> PDF
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <ChevronRight size={18} className="text-gray-300" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CourseProgram;