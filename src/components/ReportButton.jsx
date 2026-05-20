import { useState } from "react";
import ReportModal from "./ReportModal";

/**
 * ReportButton — Bouton réutilisable partout dans l'app
 *
 * Usage :
 *   <ReportButton currentUser={user} />
 *   <ReportButton currentUser={user} relatedCourseId={courseId} variant="inline" label="Signaler ce cours" />
 *   <ReportButton currentUser={user} relatedMessageId={msg._id} variant="icon" />
 */
const ReportButton = ({
  currentUser,
  relatedCourseId,
  relatedMessageId,
  relatedUserId,
  variant = "floating", // "floating" | "inline" | "icon"
  label = "Signaler / Contacter",
}) => {
  const [open, setOpen] = useState(false);

  const buttonEl = {
    floating: (
      <button
        onClick={() => setOpen(true)}
        title="Signaler un problème / Contacter l'admin"
        className="fixed bottom-6 left-6 z-40 w-12 h-12 flex items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg hover:bg-indigo-700 hover:scale-105 transition-all"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round"
            d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
        </svg>
      </button>
    ),
    inline: (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:border-red-300 hover:text-red-500 hover:bg-red-50 transition"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round"
            d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
        </svg>
        {label}
      </button>
    ),
    icon: (
      <button
        onClick={() => setOpen(true)}
        title="Signaler"
        className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-300 hover:text-red-400 hover:bg-red-50 transition"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round"
            d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
        </svg>
      </button>
    ),
  }[variant];

  return (
    <>
      {buttonEl}
      <ReportModal
        isOpen={open}
        onClose={() => setOpen(false)}
        currentUser={currentUser}
        relatedCourseId={relatedCourseId}
        relatedMessageId={relatedMessageId}
        relatedUserId={relatedUserId}
      />
    </>
  );
};

export default ReportButton;