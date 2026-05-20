import { useState, useEffect, useCallback } from "react";
import { apiPath } from "../../../services/api";

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

const CATEGORIES = {
  abuse: { label: "Abus", color: "text-red-600", bg: "bg-red-100" },
  content: { label: "Contenu", color: "text-orange-600", bg: "bg-orange-100" },
  bug: { label: "Bug", color: "text-blue-600", bg: "bg-blue-100" },
  payment: { label: "Paiement", color: "text-purple-600", bg: "bg-purple-100" },
  other: { label: "Autre", color: "text-gray-600", bg: "bg-gray-100" },
};

const STATUS_OPTIONS = [
  { value: "open", label: "Ouvert", bg: "bg-blue-100", text: "text-blue-700" },
  { value: "in_progress", label: "En cours", bg: "bg-amber-100", text: "text-amber-700" },
  { value: "resolved", label: "Résolu", bg: "bg-green-100", text: "text-green-700" },
  { value: "closed", label: "Fermé", bg: "bg-gray-100", text: "text-gray-500" },
];

const PRIORITY_OPTIONS = [
  { value: "low", label: "Faible", color: "text-gray-500" },
  { value: "medium", label: "Moyenne", color: "text-blue-600" },
  { value: "high", label: "Haute", color: "text-orange-600" },
  { value: "urgent", label: "Urgente", color: "text-red-600" },
];

const timeAgo = (d) => {
  const diff = Math.floor((Date.now() - new Date(d)) / 1000);
  if (diff < 60) return "À l'instant";
  if (diff < 3600) return `${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} h`;
  return new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
};

// ─── Détail d'un ticket + réponse admin ──────────────────────────────────────
const TicketDetail = ({ reportId, adminUser, onBack, onStatusChange }) => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(apiPath(`/reports/${reportId}`), {
          headers: authHeaders(),
        });
        const data = await res.json();
        if (res.ok) {
          setReport(data);
          setStatus(data.status);
          setPriority(data.priority);
        }
      } catch (_) {}
      setLoading(false);
    };
    load();
  }, [reportId]);

  const notify = (msg, type = "success") => {
    setFeedback({ msg, type });
    setTimeout(() => setFeedback(null), 2500);
  };

  const handleStatusUpdate = async () => {
    try {
      const res = await fetch(apiPath(`/reports/${reportId}/status`), {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify({ status, priority }),
      });
      if (res.ok) {
        setReport((p) => ({ ...p, status, priority }));
        onStatusChange?.();
        notify("Ticket mis à jour.");
      }
    } catch (_) { notify("Erreur réseau", "error"); }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setSending(true);
    try {
      const res = await fetch(apiPath(`/reports/${reportId}/reply`), {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ content: replyText.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setReport((p) => ({
          ...p,
          replies: [...(p.replies || []), data.reply],
          status: data.status,
        }));
        setStatus(data.status);
        setReplyText("");
        notify("Réponse envoyée.");
      }
    } catch (_) { notify("Erreur réseau", "error"); }
    setSending(false);
  };

  if (loading) return (
    <div className="flex justify-center py-16">
      <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"/>
    </div>
  );

  if (!report) return <p className="text-center text-gray-400 py-8">Ticket introuvable.</p>;

  const cat = CATEGORIES[report.category] || CATEGORIES.other;
  const sta = STATUS_OPTIONS.find((s) => s.value === report.status) || STATUS_OPTIONS[0];

  return (
    <div className="flex flex-col gap-5">
      {feedback && (
        <div className={`text-sm px-4 py-2.5 rounded-xl font-medium ${
          feedback.type === "error" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
        }`}>
          {feedback.msg}
        </div>
      )}

      {/* Header ticket */}
      <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cat.bg} ${cat.color}`}>
              {cat.label}
            </span>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${sta.bg} ${sta.text}`}>
              {sta.label}
            </span>
            <span className={`text-xs font-semibold ${PRIORITY_OPTIONS.find(p => p.value === report.priority)?.color}`}>
              Priorité {PRIORITY_OPTIONS.find(p => p.value === report.priority)?.label}
            </span>
          </div>
          <h3 className="font-bold text-gray-900">{report.subject}</h3>
          <p className="text-xs text-gray-500 mt-1">
            De <span className="font-medium">{report.sender?.name}</span> ({report.sender?.email}) ·{" "}
            {timeAgo(report.createdAt)}
            {report.relatedCourse && ` · Cours : ${report.relatedCourse.title}`}
          </p>
        </div>

        {/* Contrôles statut/priorité */}
        <div className="flex flex-col gap-2 flex-shrink-0">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 outline-none"
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 outline-none"
          >
            {PRIORITY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <button
            onClick={handleStatusUpdate}
            className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 transition"
          >
            Enregistrer
          </button>
        </div>
      </div>

      {/* Conversation */}
      <div className="flex flex-col gap-3 max-h-72 overflow-y-auto">
        {/* Message original */}
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 font-bold text-xs flex items-center justify-center uppercase flex-shrink-0">
            {report.sender?.name?.charAt(0)}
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
          const isAdmin = reply.isAdmin;
          return (
            <div key={i} className={`flex items-start gap-3 ${isAdmin ? "flex-row-reverse" : ""}`}>
              <div className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center uppercase flex-shrink-0 ${
                isAdmin ? "bg-amber-100 text-amber-700" : "bg-indigo-100 text-indigo-600"
              }`}>
                {reply.author?.name?.charAt(0)}
              </div>
              <div className={`flex-1 flex flex-col ${isAdmin ? "items-end" : "items-start"} gap-1`}>
                <div className={`flex items-center gap-2 ${isAdmin ? "flex-row-reverse" : ""}`}>
                  <span className="text-xs font-semibold text-gray-700">{reply.author?.name}</span>
                  {isAdmin && <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">Admin</span>}
                  <span className="text-[10px] text-gray-400">{timeAgo(reply.createdAt)}</span>
                </div>
                <div className={`px-4 py-3 text-sm rounded-2xl whitespace-pre-wrap max-w-[85%] ${
                  isAdmin
                    ? "bg-indigo-600 text-white rounded-tr-sm"
                    : "bg-gray-100 text-gray-700 rounded-tl-sm"
                }`}>
                  {reply.content}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Répondre */}
      {!["closed"].includes(report.status) && (
        <form onSubmit={handleReply} className="flex items-end gap-2 pt-2 border-t border-gray-100">
          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Répondre à l'utilisateur..."
            rows={3}
            maxLength={3000}
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
          />
          <button
            type="submit"
            disabled={sending || !replyText.trim()}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition disabled:opacity-40 flex-shrink-0"
          >
            {sending ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            )}
          </button>
        </form>
      )}
    </div>
  );
};

// ─── Composant principal AdminReports ────────────────────────────────────────
const AdminReports = ({ adminUser }) => {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [filters, setFilters] = useState({ status: "", category: "", priority: "" });

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.status) params.set("status", filters.status);
      if (filters.category) params.set("category", filters.category);
      if (filters.priority) params.set("priority", filters.priority);

      const res = await fetch(apiPath(`/reports?${params}&limit=50`), {
        headers: authHeaders(),
      });
      const data = await res.json();
      if (res.ok) {
        setReports(data.reports || []);
        setStats(data.stats || []);
      }
    } catch (_) {}
    setLoading(false);
  }, [filters]);

  useEffect(() => { loadReports(); }, [loadReports]);

  // Stats rapides
  const getCount = (status) =>
    stats.find((s) => s._id === status)?.count || 0;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      {selectedId ? (
        <>
          <button
            onClick={() => { setSelectedId(null); loadReports(); }}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-5 transition"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
            Retour aux tickets
          </button>
          <TicketDetail
            reportId={selectedId}
            adminUser={adminUser}
            onBack={() => setSelectedId(null)}
            onStatusChange={loadReports}
          />
        </>
      ) : (
        <>
          <h2 className="text-lg font-bold text-gray-900 mb-5">Signalements & Tickets</h2>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-3 mb-6">
            {STATUS_OPTIONS.map((s) => (
              <div key={s.value} className={`rounded-xl p-3 text-center ${s.bg}`}>
                <p className={`text-2xl font-bold ${s.text}`}>{getCount(s.value)}</p>
                <p className={`text-xs font-medium ${s.text} mt-0.5`}>{s.label}</p>
              </div>
            ))}
          </div>

          {/* Filtres */}
          <div className="flex gap-2 flex-wrap mb-4">
            <select
              value={filters.status}
              onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))}
              className="text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none"
            >
              <option value="">Tous les statuts</option>
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <select
              value={filters.category}
              onChange={(e) => setFilters((p) => ({ ...p, category: e.target.value }))}
              className="text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none"
            >
              <option value="">Toutes catégories</option>
              {Object.entries(CATEGORIES).map(([v, c]) => (
                <option key={v} value={v}>{c.label}</option>
              ))}
            </select>
            <select
              value={filters.priority}
              onChange={(e) => setFilters((p) => ({ ...p, priority: e.target.value }))}
              className="text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none"
            >
              <option value="">Toutes priorités</option>
              {PRIORITY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          {/* Liste */}
          {loading ? (
            <div className="flex justify-center py-10">
              <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"/>
            </div>
          ) : reports.length === 0 ? (
            <p className="text-center text-gray-400 py-10 text-sm">Aucun ticket trouvé.</p>
          ) : (
            <div className="space-y-2">
              {reports.map((r) => {
                const cat = CATEGORIES[r.category] || CATEGORIES.other;
                const sta = STATUS_OPTIONS.find((s) => s.value === r.status) || STATUS_OPTIONS[0];
                const pri = PRIORITY_OPTIONS.find((p) => p.value === r.priority);
                return (
                  <button
                    key={r._id}
                    onClick={() => setSelectedId(r._id)}
                    className="w-full text-left flex items-start gap-3 p-4 rounded-xl border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition group"
                  >
                    {/* Indicateur priorité */}
                    <div className={`w-1 self-stretch rounded-full flex-shrink-0 ${
                      r.priority === "urgent" ? "bg-red-500" :
                      r.priority === "high" ? "bg-orange-400" :
                      r.priority === "medium" ? "bg-blue-400" : "bg-gray-300"
                    }`}/>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${cat.bg} ${cat.color}`}>
                          {cat.label}
                        </span>
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${sta.bg} ${sta.text}`}>
                          {sta.label}
                        </span>
                        <span className={`text-[10px] font-semibold ${pri?.color}`}>
                          {pri?.label}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-gray-800 truncate">{r.subject}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {r.sender?.name} · {timeAgo(r.updatedAt || r.createdAt)} ·{" "}
                        {r.replies?.length || 0} réponse{(r.replies?.length || 0) > 1 ? "s" : ""}
                        {r.relatedCourse && ` · ${r.relatedCourse.title}`}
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
          )}
        </>
      )}
    </div>
  );
};

export default AdminReports;
