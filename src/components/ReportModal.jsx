import { useState } from "react";
import { useReports } from "../hooks/useReports";

const CATEGORIES = [
  { value: "abuse", label: "🚨 Abus / Comportement inapproprié", color: "text-red-600" },
  { value: "content", label: "📚 Contenu du cours problématique", color: "text-orange-600" },
  { value: "bug", label: "🐛 Problème technique", color: "text-blue-600" },
  { value: "payment", label: "💳 Problème de paiement", color: "text-purple-600" },
  { value: "other", label: "💬 Autre", color: "text-gray-600" },
];

const STATUS_CONFIG = {
  open: { label: "Ouvert", bg: "bg-blue-100", text: "text-blue-700" },
  in_progress: { label: "En cours", bg: "bg-amber-100", text: "text-amber-700" },
  resolved: { label: "Résolu", bg: "bg-green-100", text: "text-green-700" },
  closed: { label: "Fermé", bg: "bg-gray-100", text: "text-gray-600" },
};

const timeAgo = (d) => {
  const diff = Math.floor((Date.now() - new Date(d)) / 1000);
  if (diff < 60) return "À l'instant";
  if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)} h`;
  return new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
};

// ─── Formulaire nouveau signalement ──────────────────────────────────────────
const ReportForm = ({ onSuccess, relatedCourseId, relatedMessageId, relatedUserId }) => {
  const { submitReport, loading, error } = useReports();
  const [form, setForm] = useState({
    category: "",
    subject: "",
    message: "",
  });
  const [sent, setSent] = useState(false);

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category || !form.subject.trim() || !form.message.trim()) return;

    const result = await submitReport({
      ...form,
      relatedCourse: relatedCourseId,
      relatedMessage: relatedMessageId,
      relatedUser: relatedUserId,
    });

    if (result.success) {
      setSent(true);
      onSuccess?.();
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-4 py-8 text-center">
        <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-7 h-7 text-green-600">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </div>
        <div>
          <p className="font-semibold text-gray-800 text-base">Signalement envoyé !</p>
          <p className="text-sm text-gray-500 mt-1">
            Un administrateur vous répondra dans les meilleurs délais.
            Consultez vos tickets pour suivre l'avancement.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Catégorie */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Catégorie <span className="text-red-400">*</span>
        </label>
        <div className="grid grid-cols-1 gap-2">
          {CATEGORIES.map((cat) => (
            <label
              key={cat.value}
              className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
                form.category === cat.value
                  ? "border-indigo-400 bg-indigo-50"
                  : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              <input
                type="radio"
                name="category"
                value={cat.value}
                checked={form.category === cat.value}
                onChange={handleChange}
                className="accent-indigo-600"
              />
              <span className={`text-sm font-medium ${cat.color}`}>{cat.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Sujet */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Sujet <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          name="subject"
          value={form.subject}
          onChange={handleChange}
          placeholder="Décrivez brièvement votre problème"
          maxLength={200}
          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition"
          required
        />
        <p className="text-xs text-gray-400 mt-1 text-right">{form.subject.length}/200</p>
      </div>

      {/* Message */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Description <span className="text-red-400">*</span>
        </label>
        <textarea
          name="message"
          value={form.message}
          onChange={handleChange}
          placeholder="Décrivez votre problème en détail (que s'est-il passé, quand, qui est impliqué...)"
          rows={5}
          maxLength={3000}
          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition resize-none"
          required
        />
        <p className="text-xs text-gray-400 mt-1 text-right">{form.message.length}/3000</p>
      </div>

      {error && (
        <p className="text-sm text-red-500 bg-red-50 px-4 py-2.5 rounded-xl">{error}</p>
      )}

      <button
        type="submit"
        disabled={loading || !form.category || !form.subject.trim() || !form.message.trim()}
        className="w-full py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Envoi en cours...
          </>
        ) : (
          <>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
              <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
            Envoyer le signalement
          </>
        )}
      </button>
    </form>
  );
};

// ─── Conversation ticket ──────────────────────────────────────────────────────
const TicketConversation = ({ report, currentUserId, onReply }) => {
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const cfg = STATUS_CONFIG[report.status] || STATUS_CONFIG.open;

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setSending(true);
    await onReply(report._id, replyText.trim());
    setReplyText("");
    setSending(false);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* En-tête ticket */}
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-gray-100">
        <div>
          <h3 className="font-semibold text-gray-900 text-base">{report.subject}</h3>
          <p className="text-xs text-gray-400 mt-0.5">
            {CATEGORIES.find((c) => c.value === report.category)?.label} ·{" "}
            {timeAgo(report.createdAt)}
          </p>
        </div>
        <span className={`flex-shrink-0 text-xs font-medium px-2.5 py-1 rounded-full ${cfg.bg} ${cfg.text}`}>
          {cfg.label}
        </span>
      </div>

      {/* Messages */}
      <div className="flex flex-col gap-3 max-h-80 overflow-y-auto pr-1">
        {/* Message original */}
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs uppercase flex-shrink-0">
            {report.sender?.name?.charAt(0) || "?"}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-gray-700">{report.sender?.name}</span>
              <span className="text-[10px] text-gray-400">{timeAgo(report.createdAt)}</span>
            </div>
            <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-gray-700 whitespace-pre-wrap">
              {report.message}
            </div>
          </div>
        </div>

        {/* Réponses */}
        {(report.replies || []).map((reply, i) => {
          const isMe = String(reply.author?._id || reply.author) === String(currentUserId);
          return (
            <div key={i} className={`flex items-start gap-3 ${isMe ? "flex-row-reverse" : ""}`}>
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs uppercase flex-shrink-0 ${
                  reply.isAdmin
                    ? "bg-amber-100 text-amber-700"
                    : "bg-indigo-100 text-indigo-600"
                }`}
              >
                {reply.author?.name?.charAt(0) || "?"}
              </div>
              <div className={`flex-1 ${isMe ? "items-end" : "items-start"} flex flex-col gap-1`}>
                <div className={`flex items-center gap-2 ${isMe ? "flex-row-reverse" : ""}`}>
                  <span className="text-xs font-semibold text-gray-700">
                    {reply.author?.name}
                  </span>
                  {reply.isAdmin && (
                    <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">
                      Admin
                    </span>
                  )}
                  <span className="text-[10px] text-gray-400">{timeAgo(reply.createdAt)}</span>
                </div>
                <div
                  className={`px-4 py-3 text-sm rounded-2xl whitespace-pre-wrap ${
                    isMe
                      ? "bg-indigo-600 text-white rounded-tr-sm"
                      : reply.isAdmin
                      ? "bg-amber-50 text-gray-800 border border-amber-200 rounded-tl-sm"
                      : "bg-gray-100 text-gray-700 rounded-tl-sm"
                  }`}
                >
                  {reply.content}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Zone réponse (si pas fermé/résolu) */}
      {!["resolved", "closed"].includes(report.status) && (
        <form onSubmit={handleReply} className="flex items-end gap-2 pt-2 border-t border-gray-100">
          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Ajouter un message..."
            rows={2}
            maxLength={3000}
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-indigo-300 resize-none transition"
          />
          <button
            type="submit"
            disabled={sending || !replyText.trim()}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition disabled:opacity-40 flex-shrink-0"
          >
            {sending ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            )}
          </button>
        </form>
      )}

      {["resolved", "closed"].includes(report.status) && (
        <p className="text-xs text-center text-gray-400 pt-2 border-t border-gray-100">
          Ce ticket est {report.status === "resolved" ? "résolu" : "fermé"}.
        </p>
      )}
    </div>
  );
};

// ─── Composant principal ReportModal ─────────────────────────────────────────
const ReportModal = ({
  isOpen,
  onClose,
  currentUser,
  relatedCourseId,
  relatedMessageId,
  relatedUserId,
}) => {
  const { reports, loading, fetchMyReports, fetchReportById, selectedReport,
          setSelectedReport, replyToReport } = useReports();
  const [view, setView] = useState("form"); // "form" | "list" | "detail"

  const handleTabChange = (tab) => {
    setView(tab);
    if (tab === "list") fetchMyReports();
    if (tab === "form") setSelectedReport(null);
  };

  const openTicket = (id) => {
    fetchReportById(id);
    setView("detail");
  };

  if (!isOpen) return null;

  const cfg = (status) => STATUS_CONFIG[status] || STATUS_CONFIG.open;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            {(view === "detail" || view === "list") && (
              <button
                onClick={() => view === "detail" ? setView("list") : setView("form")}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition -ml-1"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                  <polyline points="15 18 9 12 15 6"/>
                </svg>
              </button>
            )}
            <h2 className="font-bold text-gray-900 text-base">
              {view === "form" && "Contacter l'administration"}
              {view === "list" && "Mes signalements"}
              {view === "detail" && "Détail du ticket"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Tabs (form + list) */}
        {view !== "detail" && (
          <div className="flex gap-1 mx-6 mt-4 bg-gray-100 rounded-xl p-1">
            {[
              { id: "form", label: "Nouveau signalement" },
              { id: "list", label: "Mes tickets" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => handleTabChange(t.id)}
                className={`flex-1 py-2 rounded-lg text-xs font-medium transition ${
                  view === t.id
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}

        {/* Contenu */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {/* Vue : Formulaire */}
          {view === "form" && (
            <ReportForm
              onSuccess={() => {}}
              relatedCourseId={relatedCourseId}
              relatedMessageId={relatedMessageId}
              relatedUserId={relatedUserId}
            />
          )}

          {/* Vue : Liste tickets */}
          {view === "list" && (
            <div>
              {loading && (
                <div className="flex justify-center py-8">
                  <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"/>
                </div>
              )}
              {!loading && reports.length === 0 && (
                <div className="text-center py-10 text-gray-400 text-sm">
                  Vous n'avez encore aucun ticket.
                </div>
              )}
              <div className="space-y-2">
                {reports.map((r) => {
                  const c = cfg(r.status);
                  return (
                    <button
                      key={r._id}
                      onClick={() => openTicket(r._id)}
                      className="w-full text-left flex items-start gap-3 p-4 rounded-xl border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition group"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${c.bg} ${c.text}`}>
                            {c.label}
                          </span>
                          <span className="text-[10px] text-gray-400">
                            {timeAgo(r.updatedAt || r.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-gray-800 truncate">{r.subject}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {CATEGORIES.find((c) => c.value === r.category)?.label} ·{" "}
                          {r.replies?.length || 0} réponse{(r.replies?.length || 0) > 1 ? "s" : ""}
                        </p>
                      </div>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
                        className="w-4 h-4 text-gray-300 group-hover:text-indigo-400 transition flex-shrink-0 mt-1">
                        <polyline points="9 18 15 12 9 6"/>
                      </svg>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Vue : Détail ticket */}
          {view === "detail" && (
            loading ? (
              <div className="flex justify-center py-8">
                <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"/>
              </div>
            ) : selectedReport ? (
              <TicketConversation
                report={selectedReport}
                currentUserId={currentUser?._id}
                onReply={replyToReport}
              />
            ) : null
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportModal;