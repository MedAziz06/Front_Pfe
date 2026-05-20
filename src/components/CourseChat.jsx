import { useState, useEffect, useRef } from "react";
import { useCourseChat } from "../hooks/useCourseChat";
import ReportButton from "./ReportButton";

const CourseChat = ({ courseId, currentUser }) => {
  const { messages, connected, error, typingUsers, sendMessage, handleTyping } =
    useCourseChat(courseId);
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  // Auto-scroll vers le bas quand un nouveau message arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage(input);
    setInput("");
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100 bg-gray-50">
        <div
          className={`w-2.5 h-2.5 rounded-full ${connected ? "bg-green-500" : "bg-gray-300"}`}
        />
        <h3 className="font-semibold text-gray-800 text-sm">Discussion du cours</h3>
        {error && (
          <span className="ml-auto text-xs text-red-500 bg-red-50 px-2 py-1 rounded-full">
            {error}
          </span>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 min-h-0">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-400 text-sm text-center">
              Aucun message pour l'instant.<br />Soyez le premier à écrire !
            </p>
          </div>
        )}

        {messages.map((msg) => {
          if (!msg.sender) return null; // Ignorer les messages dont l'expéditeur a été supprimé
          
          const isMe = String(msg.sender._id) === String(currentUser?._id) || String(msg.sender._id) === String(currentUser?.id);
          return (
            <div
              key={msg._id}
              className={`flex gap-2.5 ${isMe ? "flex-row-reverse" : "flex-row"} group`}
            >
              {/* Avatar */}
              <div className="flex-shrink-0">
                {msg.sender.avatar ? (
                  <img
                    src={msg.sender.avatar}
                    alt={msg.sender.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-semibold text-xs uppercase">
                    {msg.sender.name?.charAt(0) || "?"}
                  </div>
                )}
              </div>

              {/* Bulle */}
              <div className={`max-w-[70%] ${isMe ? "items-end" : "items-start"} flex flex-col gap-1`}>
                {!isMe && (
                  <span className="text-xs text-gray-400 font-medium px-1">
                    {msg.sender.name}
                    {msg.sender.role === "Enseignant" && (
                      <span className="ml-1 text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">
                        Enseignant
                      </span>
                    )}
                  </span>
                )}
                <div
                  className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    isMe
                      ? "bg-indigo-600 text-white rounded-br-sm"
                      : "bg-gray-100 text-gray-800 rounded-bl-sm"
                  }`}
                >
                  {msg.content}
                </div>
                <span className="text-[10px] text-gray-400 px-1">
                  {formatTime(msg.createdAt)}
                </span>
              </div>
              
              {/* Bouton de signalement au survol */}
              {!isMe && (
                <div className="opacity-0 group-hover:opacity-100 transition flex items-end pb-4">
                  <ReportButton
                    currentUser={currentUser}
                    relatedMessageId={msg._id}
                    relatedUserId={msg.sender._id}
                    variant="icon"
                  />
                </div>
              )}
            </div>
          );
        })}

        {/* Indicateur de frappe */}
        {typingUsers.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-gray-400 italic">
            <div className="flex gap-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
            {typingUsers.map((u) => u.name).join(", ")}{" "}
            {typingUsers.length === 1 ? "écrit..." : "écrivent..."}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 px-4 py-3 border-t border-gray-100 bg-white"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            handleTyping();
          }}
          placeholder={connected ? "Écrire un message..." : "Connexion en cours..."}
          disabled={!connected}
          className="flex-1 px-4 py-2.5 rounded-xl bg-gray-100 text-sm text-gray-800 placeholder-gray-400 outline-none focus:ring-2 focus:ring-indigo-300 focus:bg-white transition disabled:opacity-50"
          maxLength={2000}
        />
        <button
          type="submit"
          disabled={!connected || !input.trim()}
          className="w-10 h-10 flex items-center justify-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </form>
    </div>
  );
};

export default CourseChat;