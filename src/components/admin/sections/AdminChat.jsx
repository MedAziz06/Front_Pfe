import { useState, useEffect, useCallback } from "react";
import { apiPath } from "../../../services/api";

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

// ─── Sous-composant : liste des messages d'un cours ───────────────────────────
const CourseMessages = ({ courseId, onBack }) => {
  const [messages, setMessages] = useState([]);
  const [showDeleted, setShowDeleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [confirmId, setConfirmId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        apiPath(`/moderation/${courseId}/messages?showDeleted=${showDeleted}&limit=100`),
        { headers: authHeaders() }
      );
      const data = await res.json();
      setMessages(data.messages || []);
    } catch (_) {}
    setLoading(false);
  }, [courseId, showDeleted]);

  useEffect(() => { load(); }, [load]);

  const deleteMessage = async (id) => {
    try {
      const res = await fetch(apiPath(`/moderation/messages/${id}`), {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (res.ok) {
        setMessages((prev) =>
          prev.map((m) => (m._id === id ? { ...m, deleted: true } : m))
        );
      }
    } catch (_) {}
    setConfirmId(null);
  };

  const fmt = (d) =>
    new Date(d).toLocaleString("fr-FR", {
      day: "2-digit", month: "2-digit",
      hour: "2-digit", minute: "2-digit",
    });

  return (
    <div>
      <div className="flex items-center gap-3 mb-5">
        <button onClick={onBack} className="text-gray-400 hover:text-gray-600 transition">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <h3 className="font-semibold text-gray-800">Messages du cours</h3>
        <label className="ml-auto flex items-center gap-2 text-sm text-gray-500 cursor-pointer">
          <input
            type="checkbox"
            checked={showDeleted}
            onChange={(e) => setShowDeleted(e.target.checked)}
            className="accent-indigo-600"
          />
          Afficher supprimés
        </label>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"/>
        </div>
      ) : messages.length === 0 ? (
        <p className="text-center text-gray-400 py-10 text-sm">Aucun message.</p>
      ) : (
        <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
          {messages.map((msg) => (
            <div
              key={msg._id}
              className={`flex items-start gap-3 p-3 rounded-xl border transition ${
                msg.deleted
                  ? "bg-red-50 border-red-100 opacity-60"
                  : "bg-white border-gray-100 hover:border-gray-200"
              }`}
            >
              {/* Avatar */}
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs uppercase">
                {msg.sender?.name?.charAt(0) || "?"}
              </div>

              {/* Contenu */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs font-semibold text-gray-700">{msg.sender?.name}</span>
                  <span className="text-[10px] text-gray-400">{fmt(msg.createdAt)}</span>
                  {msg.sender?.role === "instructor" && (
                    <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">Enseignant</span>
                  )}
                  {msg.deleted && (
                    <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full">
                      Supprimé par {msg.deletedBy?.name}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 break-words">{msg.content}</p>
              </div>

              {/* Action supprimer */}
              {!msg.deleted && (
                confirmId === msg._id ? (
                  <div className="flex-shrink-0 flex items-center gap-1.5">
                    <button
                      onClick={() => deleteMessage(msg._id)}
                      className="text-xs bg-red-500 text-white px-2.5 py-1 rounded-lg hover:bg-red-600 transition"
                    >
                      Confirmer
                    </button>
                    <button
                      onClick={() => setConfirmId(null)}
                      className="text-xs text-gray-400 hover:text-gray-600 transition"
                    >
                      Annuler
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmId(msg._id)}
                    className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-lg text-gray-300 hover:text-red-400 hover:bg-red-50 transition"
                    title="Supprimer ce message"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4">
                      <polyline points="3 6 5 6 21 6"/>
                      <path strokeLinecap="round" d="M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>
                    </svg>
                  </button>
                )
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Composant principal AdminChat ────────────────────────────────────────────
const AdminChat = () => {
  const [tab, setTab] = useState("courses"); // "courses" | "blocked"
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courses, setCourses] = useState([]);
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [blockReason, setBlockReason] = useState("");
  const [blockUserId, setBlockUserId] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const notify = (msg, type = "success") => {
    setFeedback({ msg, type });
    setTimeout(() => setFeedback(null), 3000);
  };

  // Charger la liste des cours
  useEffect(() => {
    if (tab !== "courses") return;
    fetch(apiPath('/admin/courses'), { headers: authHeaders() })
      .then((r) => r.json())
      .then((d) => setCourses(Array.isArray(d) ? d : d.courses || []))
      .catch(() => {});
  }, [tab]);

  // Charger les utilisateurs bloqués
  useEffect(() => {
    if (tab !== "blocked") return;
    setLoading(true);
    fetch(apiPath('/moderation/blocked'), { headers: authHeaders() })
      .then((r) => r.json())
      .then((d) => setBlockedUsers(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [tab]);

  const unblockUser = async (userId) => {
    try {
      const res = await fetch(apiPath(`/moderation/block/${userId}`), {
        method: "DELETE",
        headers: authHeaders(),
      });
      const data = await res.json();
      if (res.ok) {
        setBlockedUsers((prev) => prev.filter((u) => String(u.userId._id) !== userId));
        notify(data.message);
      }
    } catch (_) { notify("Erreur réseau", "error"); }
  };

  const blockUser = async () => {
    if (!blockUserId.trim()) return;
    try {
      const res = await fetch(apiPath(`/moderation/block/${blockUserId.trim()}`), {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ reason: blockReason }),
      });
      const data = await res.json();
      if (res.ok) {
        notify(data.message);
        setBlockUserId("");
        setBlockReason("");
        // Recharger la liste
        const r2 = await fetch(apiPath('/moderation/blocked'), { headers: authHeaders() });
        const d2 = await r2.json();
        setBlockedUsers(Array.isArray(d2) ? d2 : []);
      } else {
        notify(data.message, "error");
      }
    } catch (_) { notify("Erreur réseau", "error"); }
  };

  const fmt = (d) =>
    new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      {/* Feedback toast */}
      {feedback && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium transition ${
            feedback.type === "error"
              ? "bg-red-500 text-white"
              : "bg-green-500 text-white"
          }`}
        >
          {feedback.msg}
        </div>
      )}

      <h2 className="text-lg font-bold text-gray-900 mb-5">Modération des discussions</h2>

      {/* Onglets */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6 w-fit">
        {[
          { id: "courses", label: "Messages par cours" },
          { id: "blocked", label: "Utilisateurs bloqués" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => { setTab(t.id); setSelectedCourse(null); }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              tab === t.id
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Onglet Cours ─────────────────────────────────────────────────────── */}
      {tab === "courses" && !selectedCourse && (
        <div>
          <p className="text-sm text-gray-500 mb-4">
            Sélectionnez un cours pour voir et modérer ses messages.
          </p>
          <div className="grid gap-2">
            {courses.map((course) => (
              <button
                key={course._id}
                onClick={() => setSelectedCourse(course._id)}
                className="flex items-center gap-3 p-4 rounded-xl border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/40 transition text-left group"
              >
                <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5 text-indigo-600">
                    <path strokeLinecap="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 text-sm">{course.titre || "Cours sans titre"}</p>
                  {(course.prof || course.enseignant_id?.nom_complet) && (
                    <p className="text-xs text-gray-400">{course.prof || course.enseignant_id?.nom_complet}</p>
                  )}
                </div>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4 text-gray-300 group-hover:text-indigo-400 transition">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              </button>
            ))}
            {courses.length === 0 && (
              <p className="text-center text-gray-400 text-sm py-6">Aucun cours trouvé.</p>
            )}
          </div>
        </div>
      )}

      {tab === "courses" && selectedCourse && (
        <CourseMessages
          courseId={selectedCourse}
          onBack={() => setSelectedCourse(null)}
        />
      )}

      {/* ── Onglet Utilisateurs bloqués ──────────────────────────────────────── */}
      {tab === "blocked" && (
        <div>
          {/* Formulaire bloquer par ID */}
          <div className="bg-gray-50 rounded-xl p-4 mb-5 border border-gray-100">
            <p className="text-sm font-semibold text-gray-700 mb-3">Bloquer un utilisateur</p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={blockUserId}
                onChange={(e) => setBlockUserId(e.target.value)}
                placeholder="ID MongoDB de l'utilisateur"
                className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-red-300 font-mono"
              />
              <input
                type="text"
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder="Raison (optionnel)"
                className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-red-300"
              />
              <button
                onClick={blockUser}
                disabled={!blockUserId.trim()}
                className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition disabled:opacity-40"
              >
                Bloquer
              </button>
            </div>
          </div>

          {/* Liste */}
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"/>
            </div>
          ) : blockedUsers.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">
              Aucun utilisateur bloqué.
            </div>
          ) : (
            <div className="space-y-2">
              {blockedUsers.map((bu) => (
                <div
                  key={bu._id}
                  className="flex items-center gap-3 p-4 rounded-xl border border-red-100 bg-red-50/40"
                >
                  <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold text-sm uppercase flex-shrink-0">
                    {bu.userId?.name?.charAt(0) || "?"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 text-sm">{bu.userId?.name}</p>
                    <p className="text-xs text-gray-400">{bu.userId?.email}</p>
                    {bu.reason && (
                      <p className="text-xs text-red-500 mt-0.5">Raison : {bu.reason}</p>
                    )}
                    <p className="text-[10px] text-gray-400">
                      Bloqué le {fmt(bu.createdAt)} par {bu.blockedBy?.name}
                    </p>
                  </div>
                  <button
                    onClick={() => unblockUser(String(bu.userId._id))}
                    className="flex-shrink-0 px-3 py-1.5 text-xs bg-white border border-gray-200 text-gray-600 rounded-lg hover:border-green-300 hover:text-green-600 transition"
                  >
                    Débloquer
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminChat;
