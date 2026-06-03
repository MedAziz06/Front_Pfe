import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_URL, assetUrl } from "../services/api";
import HadithDuJour from "../components/HadithDuJour";

const G = "#0D9373";
const GL = "#ecfdf5";
const API = API_URL;
const AVATAR_COLORS = ["#0D9373", "#6366f1", "#f59e0b", "#ec4899"];

function getToken() { return localStorage.getItem("token"); }
function authHeader() { return { headers: { Authorization: `Bearer ${getToken()}` } }; }

// ── HELPERS
function statusBadge(s) {
  if (s === "approved" || s === "publié") return { label: "Publié", bg: "#dcfce7", color: "#166534", dot: "#16a34a" };
  if (s === "pending") return { label: "En attente", bg: "#fef9c3", color: "#854d0e", dot: "#eab308" };
  if (s === "rejected") return { label: "Refusé", bg: "#fee2e2", color: "#991b1b", dot: "#ef4444" };
  return { label: "Brouillon", bg: "#f3f4f6", color: "#374151", dot: "#9ca3af" };
}

function Pill({ label, bg, color, dot }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: bg, color, fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 99 }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: dot }} />{label}
    </span>
  );
}

function CompBar({ value, height = 6 }) {
  const c = value >= 70 ? G : value >= 30 ? "#f59e0b" : "#ef4444";
  const tc = value >= 70 ? "#065f46" : value >= 30 ? "#92400e" : "#991b1b";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ flex: 1, height, background: "#e5e7eb", borderRadius: 99, overflow: "hidden" }}>
        <div style={{ width: `${Math.max(value, 2)}%`, height: "100%", background: c, borderRadius: 99 }} />
      </div>
      <span style={{ fontSize: 12, fontWeight: 600, color: tc, minWidth: 34 }}>{value}%</span>
    </div>
  );
}

function Avatar({ initials, size = 36, color = G, src }) {
  if (src) return <img src={assetUrl(src)} alt="" style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />;
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: color + "22", color, fontWeight: 700, fontSize: size * 0.35, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      {initials}
    </div>
  );
}

function Card({ children, style = {} }) {
  return <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22, ...style }}>{children}</div>;
}

function Spinner() {
  return <div style={{ display: "flex", justifyContent: "center", padding: 40 }}><div style={{ width: 32, height: 32, border: `3px solid #e5e7eb`, borderTopColor: G, borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /><style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></div>;
}

function initials(name) {
  return (name || "?").trim().split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
}

function timeAgo(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "À l'instant";
  if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)} h`;
  if (diff < 604800) return `Il y a ${Math.floor(diff / 86400)} j`;
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

// ── MODAL REMARQUES (dynamic)
function ModalRemarques({ courseId, title, onClose }) {
  const [remarks, setRemarks] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    axios.get(`${API}/courses/${courseId}/remarques`, authHeader())
      .then(r => setRemarks(r.data.remarques || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [courseId]);
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: "#fff", borderRadius: 18, width: "100%", maxWidth: 460, overflow: "hidden", boxShadow: "0 24px 64px rgba(0,0,0,0.25)" }}>
        <div style={{ background: "#f59e0b", padding: "18px 22px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <p style={{ fontSize: 10, fontWeight: 700, color: "#78350f", textTransform: "uppercase", letterSpacing: 1, margin: "0 0 4px" }}>Remarques admin</p>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: "#451a03", margin: 0 }}>{title}</h3>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.35)", border: "none", borderRadius: "50%", width: 30, height: 30, fontSize: 18, cursor: "pointer", color: "#451a03", display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
        </div>
        <div style={{ padding: "20px 22px", maxHeight: 300, overflowY: "auto" }}>
          {loading ? <Spinner /> : remarks.length === 0
            ? <div style={{ textAlign: "center", padding: "28px 0", color: "#9ca3af" }}><div style={{ fontSize: 36, marginBottom: 8 }}>💬</div><p style={{ fontSize: 14, fontWeight: 600 }}>Aucune remarque.</p></div>
            : remarks.map((r, i) => (
              <div key={i} style={{ background: "#fffbeb", borderLeft: "4px solid #f59e0b", borderRadius: "0 10px 10px 0", padding: "12px 16px", marginBottom: 10 }}>
                <p style={{ fontSize: 14, color: "#374151", lineHeight: 1.6, margin: 0 }}>{r.texte}</p>
                <p style={{ fontSize: 11, color: "#9ca3af", marginTop: 6 }}>{new Date(r.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</p>
              </div>
            ))
          }
        </div>
        <div style={{ padding: "12px 22px", borderTop: "1px solid #f3f4f6", display: "flex", justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ background: "#f3f4f6", border: "none", borderRadius: 8, padding: "8px 20px", fontSize: 13, fontWeight: 600, color: "#374151", cursor: "pointer" }}>Fermer</button>
        </div>
      </div>
    </div>
  );
}

// ── MODAL CONFIRM
function ModalConfirm({ title, text, confirmLabel, confirmColor = "#ef4444", onConfirm, onCancel }) {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 400, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: "#fff", borderRadius: 16, width: "100%", maxWidth: 380, padding: 28, boxShadow: "0 24px 64px rgba(0,0,0,0.25)", textAlign: "center" }}>
        <div style={{ fontSize: 44, marginBottom: 12 }}>⚠️</div>
        <h3 style={{ fontSize: 17, fontWeight: 700, color: "#111827", margin: "0 0 8px" }}>{title}</h3>
        <p style={{ fontSize: 14, color: "#6b7280", margin: "0 0 24px", lineHeight: 1.6 }}>{text}</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <button onClick={onCancel} style={{ padding: "9px 22px", borderRadius: 8, border: "1px solid #e5e7eb", background: "#f9fafb", fontSize: 13, fontWeight: 600, color: "#374151", cursor: "pointer" }}>Annuler</button>
          <button onClick={onConfirm} style={{ padding: "9px 22px", borderRadius: 8, border: "none", background: confirmColor, fontSize: 13, fontWeight: 700, color: "#fff", cursor: "pointer" }}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

// ── MODAL PERF STUDENT (sans quiz)
function ModalPerfStudent({ student, onClose }) {
  const ac = AVATAR_COLORS[(student._id?.charCodeAt(0) || 0) % AVATAR_COLORS.length];
  const avgCompletion = student.enrollments?.length > 0 ? Math.round(student.enrollments.reduce((a, e) => a + e.completion, 0) / student.enrollments.length) : 0;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: "#fff", borderRadius: 20, width: "100%", maxWidth: 560, overflow: "hidden", boxShadow: "0 24px 64px rgba(0,0,0,0.25)", maxHeight: "90vh", overflowY: "auto" }}>
        <div style={{ background: `linear-gradient(135deg,${ac},${ac}cc)`, padding: "22px 24px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Avatar initials={initials(student.name)} size={52} color="#fff" src={student.image} />
            <div>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: "#fff", margin: "0 0 4px" }}>{student.name}</h3>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.8)", margin: 0 }}>📧 {student.email}</p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.25)", border: "none", borderRadius: "50%", width: 32, height: 32, fontSize: 18, cursor: "pointer", color: "#fff" }}>×</button>
        </div>
        <div style={{ padding: "22px 24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 20 }}>
            {[
              { label: "Complétion moy.", value: `${avgCompletion}%`, color: avgCompletion >= 70 ? G : "#f59e0b" },
              { label: "Cours inscrits", value: student.enrollments?.length || 0, color: "#6366f1" },
              { label: "Statut", value: student.status === "active" ? "Actif" : "Inactif", color: student.status === "active" ? G : "#ef4444" },
            ].map((s, i) => (
              <div key={i} style={{ background: "#f9fafb", borderRadius: 12, padding: "14px 10px", textAlign: "center" }}>
                <p style={{ fontSize: 11, color: "#6b7280", margin: "0 0 6px" }}>{s.label}</p>
                <p style={{ fontSize: 18, fontWeight: 800, color: s.color, margin: 0 }}>{s.value}</p>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 10 }}>📚 Progression par cours</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
            {(student.enrollments || []).map((e, i) => (
              <div key={i} style={{ padding: "12px 14px", background: "#f9fafb", borderRadius: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>{e.courseTitle}</span>
                  <span style={{ fontSize: 12, color: "#6b7280" }}>{e.lessonsCompleted}/{e.totalLessons} leçons</span>
                </div>
                <CompBar value={e.completion} />
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {[
              { icon: "📅", label: "Inscrit le", value: student.enrollments?.[0]?.enrolledAt ? new Date(student.enrollments[0].enrolledAt).toLocaleDateString("fr-FR") : "—" },
              { icon: "🕐", label: "Dernière activité", value: timeAgo(student.lastActive) },
            ].map((r, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 12px", background: "#f9fafb", borderRadius: 10 }}>
                <span style={{ fontSize: 13, color: "#6b7280" }}>{r.icon} {r.label}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>{r.value}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ padding: "12px 24px", borderTop: "1px solid #f3f4f6", display: "flex", justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ background: "#f3f4f6", border: "none", borderRadius: 8, padding: "8px 20px", fontSize: 13, fontWeight: 600, color: "#374151", cursor: "pointer" }}>Fermer</button>
        </div>
      </div>
    </div>
  );
}


// ── TAB COURSES (dynamic)
function TabCourses() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [liveLoading, setLiveLoading] = useState(null);

  useEffect(() => {
    axios.get(`${API}/courses/my-courses`, authHeader())
      .then(r => setCourses(Array.isArray(r.data) ? r.data : r.data?.courses || []))
      .catch(() => setCourses([]))
      .finally(() => setLoading(false));
  }, []);

  async function startLiveSession(courseId) {
    const generatedRoomId = `safoua-live-${courseId}-${Date.now()}`;
    setLiveLoading(courseId);
    try {
      await axios.post(`${API}/live/start`, {
        courseId,
        roomId: generatedRoomId
      }, authHeader());
      navigate(`/course/${courseId}/live/${generatedRoomId}`);
    } catch (error) {
      alert("Erreur lors du lancement du live");
    } finally {
      setLiveLoading(null);
    }
  }

  function handleDelete(courseId) {
    setConfirmModal({
      title: "Supprimer ce cours ?",
      text: "Cette action est irréversible. Tous les contenus seront perdus.",
      confirmLabel: "🗑 Supprimer",
      confirmColor: "#ef4444",
      onConfirm: () => {
        axios.delete(`${API}/courses/${courseId}`, authHeader())
          .then(() => setCourses(p => p.filter(c => c._id !== courseId)))
          .catch(() => {});
        setConfirmModal(null);
      }
    });
  }

  if (loading) return <Spinner />;
  if (courses.length === 0) return (
    <Card style={{ textAlign: "center", padding: "64px 24px" }}>
      <div style={{ fontSize: 56, marginBottom: 14 }}>📚</div>
      <h3 style={{ fontSize: 20, fontWeight: 700, color: "#111827", marginBottom: 8 }}>Aucun cours pour l'instant</h3>
      <p style={{ fontSize: 14, color: "#6b7280", marginBottom: 24 }}>Créez votre premier cours et commencez à enseigner.</p>
      <button onClick={() => navigate("/creercours")} style={{ background: G, color: "#fff", border: "none", borderRadius: 10, padding: "12px 28px", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>+ Créer un cours</button>
    </Card>
  );
  return (
    <>
      {modal && <ModalRemarques courseId={modal.id} title={modal.title} onClose={() => setModal(null)} />}
      {confirmModal && <ModalConfirm {...confirmModal} onCancel={() => setConfirmModal(null)} />}
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ fontSize: 17, fontWeight: 700, color: "#111827", margin: 0 }}>Mes cours ({courses.length})</h3>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {courses.map(c => {
            const sb = statusBadge(c.status);
            const unread = Array.isArray(c.remarques) ? c.remarques.filter(r => !r.lu).length : 0;
            const studentCount = Array.isArray(c.participants) ? c.participants.length : (c.nbEtudiants || 0);
            return (
              <div key={c._id} style={{
                border: `1px solid ${c.status === "rejected" ? "#fecaca" : c.status === "pending" ? "#fde68a" : "#e5e7eb"}`,
                background: c.status === "rejected" ? "#fff5f5" : c.status === "pending" ? "#fffdf0" : "#fff",
                borderRadius: 12, padding: "16px 18px",
                display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16,
              }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}>{c.titre}</span>
                    <Pill {...sb} />
                  </div>
                  <div style={{ display: "flex", gap: 20, fontSize: 13, color: "#6b7280", marginBottom: 10 }}>
                    <span>👤 {studentCount} étudiant{studentCount !== 1 ? "s" : ""}</span>
                    {c.rating > 0 && <span>⭐ {c.rating}/5</span>}
                  </div>
                  <CompBar value={c.averageProgress || 0} />
                  {c.status === "rejected" && <p style={{ fontSize: 12, color: "#dc2626", fontWeight: 600, margin: "8px 0 0" }}>⚠️ Cours refusé — révisez et soumettez à nouveau.</p>}
                  {c.status === "pending" && <p style={{ fontSize: 12, color: "#b45309", fontWeight: 600, margin: "8px 0 0" }}>⏳ En attente de validation administrateur.</p>}
                </div>
                <div style={{ display: "flex", gap: 8, flexShrink: 0, flexWrap: "wrap", justifyContent: "flex-end" }}>
                  {(c.status === "approved" || c.status === "publié") && (
                    <button
                      onClick={() => startLiveSession(c._id)}
                      disabled={liveLoading === c._id}
                      style={{
                        display: "inline-flex", alignItems: "center", gap: 6,
                        fontSize: 12, fontWeight: 700, padding: "7px 14px", borderRadius: 8,
                        border: "none",
                        background: liveLoading === c._id ? "#9ca3af" : "linear-gradient(135deg,#ef4444,#dc2626)",
                        color: "#fff", cursor: liveLoading === c._id ? "not-allowed" : "pointer",
                        boxShadow: liveLoading === c._id ? "none" : "0 2px 8px rgba(239,68,68,0.4)",
                        transition: "all 0.2s",
                      }}
                    >
                      {liveLoading === c._id ? (
                        <><span style={{ width: 10, height: 10, borderRadius: "50%", border: "2px solid #fff", borderTopColor: "transparent", display: "inline-block", animation: "spin 0.7s linear infinite" }} /> Lancement…</>
                      ) : (
                        <><span style={{ width: 8, height: 8, borderRadius: "50%", background: "#fff", display: "inline-block", boxShadow: "0 0 0 2px rgba(255,255,255,0.5)", animation: "livePulse 1.2s ease-in-out infinite" }} /> 🔴 Lancer le Live</>
                      )}
                    </button>
                  )}
                  <button onClick={() => setModal({ id: c._id, title: c.titre })}
                    style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, padding: "7px 12px", borderRadius: 8, border: "1px solid #fde68a", background: "#fffbeb", color: "#92400e", cursor: "pointer" }}>
                    💬 Remarques
                    {unread > 0 && <span style={{ position: "absolute", top: -6, right: -6, width: 17, height: 17, borderRadius: "50%", background: "#ef4444", color: "#fff", fontSize: 9, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid #fff" }}>{unread}</span>}
                  </button>
                  <button onClick={() => navigate(`/creercours/${c._id}`)} style={{ fontSize: 12, fontWeight: 600, padding: "7px 12px", borderRadius: 8, border: "1px solid #e5e7eb", background: "#fff", color: "#374151", cursor: "pointer" }}>✏️ Modifier</button>
                  <button onClick={() => handleDelete(c._id)} style={{ fontSize: 12, fontWeight: 600, padding: "7px 12px", borderRadius: 8, border: "1px solid #fecaca", background: "#fff", color: "#dc2626", cursor: "pointer" }}>🗑</button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </>
  );
}

// ── TAB INSCRITS (dynamic, sans quiz)
function TabInscrits() {
  const [students, setStudents] = useState([]);
  const [coursesList, setCoursesList] = useState([]);
  const [summary, setSummary] = useState({ totalStudents: 0, activeStudents: 0, inactiveStudents: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [confirmModal, setConfirmModal] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    axios.get(`${API}/courses/my-students`, authHeader())
      .then(r => {
        setStudents(r.data.students || []);
        setCoursesList(r.data.courses || []);
        setSummary(r.data.summary || {});
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function showToast(msg, color = G) { setToast({ msg, color }); setTimeout(() => setToast(null), 3000); }

  // Flatten students: one row per enrollment
  const flatRows = students.flatMap(s =>
    (s.enrollments || []).map(e => ({
      ...s,
      courseId: e.courseId,
      courseTitle: e.courseTitle,
      completion: e.completion,
      rating: e.rating,
      enrolledAt: e.enrolledAt,
      lastActivity: e.lastActivity,
    }))
  );

  const filtered = flatRows
    .filter(s => filter === "all" || (filter === "active" ? s.status === "active" : s.status !== "active"))
    .filter(s => courseFilter === "all" || s.courseId === courseFilter)
    .filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.courseTitle.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "completion") return b.completion - a.completion;
      return 0;
    });

  const statCards = [
    { label: "Total inscrits", value: summary.totalStudents, icon: "👥", color: G, bg: "#ecfdf5" },
    { label: "Actifs", value: summary.activeStudents, icon: "🟢", color: G, bg: "#ecfdf5" },
    { label: "Inactifs +7j", value: summary.inactiveStudents, icon: "⏰", color: "#b45309", bg: "#fffbeb" },
  ];

  if (loading) return <Spinner />;
  return (
    <>
      {toast && <div style={{ position: "fixed", top: 24, right: 24, zIndex: 999, background: "#111827", color: "#fff", padding: "12px 20px", borderRadius: 12, fontSize: 14, fontWeight: 600, boxShadow: "0 8px 32px rgba(0,0,0,0.2)", borderLeft: `4px solid ${toast.color}` }}>{toast.msg}</div>}
      {confirmModal && <ModalConfirm {...confirmModal} onCancel={() => setConfirmModal(null)} />}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          {statCards.map((k, i) => (
            <Card key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: 18 }}>
              <div style={{ width: 42, height: 42, borderRadius: 11, background: k.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{k.icon}</div>
              <div>
                <p style={{ fontSize: 12, color: "#6b7280", margin: "0 0 4px" }}>{k.label}</p>
                <p style={{ fontSize: 26, fontWeight: 800, color: k.color, margin: 0 }}>{k.value}</p>
              </div>
            </Card>
          ))}
        </div>

        <Card>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
            <h3 style={{ fontSize: 17, fontWeight: 700, color: "#111827", margin: 0 }}>Gérer les inscrits</h3>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <input placeholder="🔍 Rechercher…" value={search} onChange={e => setSearch(e.target.value)}
                style={{ padding: "7px 12px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 13, outline: "none", minWidth: 150 }} />
              <select value={courseFilter} onChange={e => setCourseFilter(e.target.value)}
                style={{ padding: "7px 12px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 13, background: "#fff", cursor: "pointer" }}>
                <option value="all">Tous les cours</option>
                {coursesList.map(c => <option key={c._id} value={c._id}>{c.titre}</option>)}
              </select>
              <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                style={{ padding: "7px 12px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 13, background: "#fff", cursor: "pointer" }}>
                <option value="name">Trier : Nom</option>
                <option value="completion">Trier : Complétion</option>
              </select>
              {["all", "active", "inactive"].map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  style={{ padding: "7px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer", border: "1px solid", borderColor: filter === f ? G : "#e5e7eb", background: filter === f ? GL : "#fff", color: filter === f ? G : "#6b7280" }}>
                  {f === "all" ? "Tous" : f === "active" ? "Actifs" : "Inactifs"}
                </button>
              ))}
            </div>
          </div>

          {/* Table sans Quiz */}
          <div style={{ border: "1px solid #f3f4f6", borderRadius: 12, overflow: "hidden" }}>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1.5fr 110px 70px 80px", background: "#f9fafb", padding: "9px 16px", fontSize: 11, fontWeight: 600, color: "#6b7280", gap: 8 }}>
              <span>Étudiant</span><span>Cours</span><span>Complétion</span><span style={{ textAlign: "center" }}>Note</span><span style={{ textAlign: "center" }}>Statut</span>
            </div>
            {filtered.length === 0
              ? <div style={{ padding: 32, textAlign: "center", color: "#9ca3af", fontSize: 14 }}>Aucun étudiant trouvé.</div>
              : filtered.map((s, i) => {
                const ac = AVATAR_COLORS[(s._id?.charCodeAt(0) || i) % AVATAR_COLORS.length];
                return (
                  <div key={`${s._id}-${s.courseId}-${i}`} style={{
                    display: "grid", gridTemplateColumns: "2fr 1.5fr 110px 70px 80px",
                    padding: "13px 16px", borderTop: "1px solid #f3f4f6", alignItems: "center", gap: 8, background: "#fff",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Avatar initials={initials(s.name)} size={34} color={ac} src={s.image} />
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 600, color: "#111827", margin: 0 }}>{s.name}</p>
                        <p style={{ fontSize: 11, color: "#9ca3af", margin: 0 }}>{s.enrolledAt ? new Date(s.enrolledAt).toLocaleDateString("fr-FR") : "—"}</p>
                      </div>
                    </div>
                    <span style={{ fontSize: 12, color: "#6b7280" }}>📚 {s.courseTitle}</span>
                    <CompBar value={s.completion} height={5} />
                    <div style={{ textAlign: "center" }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: s.rating ? "#f59e0b" : "#9ca3af" }}>
                        {s.rating != null ? `${s.rating}⭐` : "—"}
                      </span>
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <span style={{
                        fontSize: 11, fontWeight: 600, padding: "3px 9px", borderRadius: 99,
                        background: s.status === "active" ? "#dcfce7" : "#fef9c3",
                        color: s.status === "active" ? "#166534" : "#854d0e"
                      }}>
                        {s.status === "active" ? "Actif" : "Inactif"}
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>
        </Card>

        {students.some(s => s.status === "inactive") && (
          <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 12, padding: "14px 18px", display: "flex", gap: 12, alignItems: "flex-start" }}>
            <span style={{ fontSize: 20 }}>⚡</span>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 14, fontWeight: 700, color: "#92400e", margin: "0 0 4px" }}>Étudiants inactifs détectés</p>
              <p style={{ fontSize: 13, color: "#b45309", margin: 0 }}>
                {students.filter(s => s.status === "inactive").map(s => s.name).join(", ")} — inactif(s) depuis 7+ jours.
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}


// ── TAB PERFORMANCES (sans quiz, sans niveau, complétion tous cours)
function TabPerformances() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [courseFilter, setCourseFilter] = useState("all");
  const [sortBy, setSortBy] = useState("completion");
  const [coursesList, setCoursesList] = useState([]);
  const [completionByCourse, setCompletionByCourse] = useState([]);
  const [completionTimeline, setCompletionTimeline] = useState({});
  const [chartCourse, setChartCourse] = useState("all");

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/courses/my-students`, authHeader()),
      axios.get(`${API}/analytics/teacher-dashboard`, authHeader())
    ]).then(([studRes, dashRes]) => {
      setStudents(studRes.data.students || []);
      setCoursesList(studRes.data.courses || []);
      setCompletionByCourse(dashRes.data.completionByCourse || []);
      setCompletionTimeline(dashRes.data.completionTimeline || {});
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  // Flatten for table
  const flatRows = students.flatMap(s =>
    (s.enrollments || []).map(e => ({
      ...s, courseId: e.courseId, courseTitle: e.courseTitle,
      completion: e.completion, rating: e.rating,
    }))
  );

  const allCompletions = flatRows.map(s => s.completion);
  const avgCompletion = allCompletions.length > 0 ? Math.round(allCompletions.reduce((a, b) => a + b, 0) / allCompletions.length) : 0;

  const allRatings = flatRows.filter(s => s.rating != null).map(s => s.rating);
  const avgRating = allRatings.length > 0 ? (allRatings.reduce((a, b) => a + b, 0) / allRatings.length).toFixed(1) : null;

  const successRate = flatRows.length > 0 ? Math.round(flatRows.filter(s => s.completion >= 70).length / flatRows.length * 100) : 0;

  const filtered = [...flatRows]
    .filter(s => courseFilter === "all" || s.courseId === courseFilter)
    .sort((a, b) => {
      if (sortBy === "completion") return b.completion - a.completion;
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return 0;
    });

  if (loading) return <Spinner />;
  return (
    <>
      {selected && <ModalPerfStudent student={selected} onClose={() => setSelected(null)} />}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {/* KPIs (sans quiz) */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          {[
            { icon: "📈", label: "Complétion moy.", value: `${avgCompletion}%`, sub: "tous cours", color: avgCompletion >= 70 ? G : "#f59e0b" },
            { icon: "⭐", label: "Note moyenne", value: avgRating ? `${avgRating}/5` : "—", sub: "avis étudiants", color: "#f59e0b" },
            { icon: "🏆", label: "Taux de réussite", value: `${successRate}%`, sub: `${flatRows.filter(s => s.completion >= 70).length} sur ${flatRows.length}`, color: G },
          ].map((k, i) => (
            <Card key={i} style={{ padding: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: GL, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{k.icon}</div>
                <span style={{ fontSize: 12, color: "#6b7280" }}>{k.label}</span>
              </div>
              <p style={{ fontSize: 26, fontWeight: 800, color: k.color, margin: "0 0 4px" }}>{k.value}</p>
              <p style={{ fontSize: 11, color: "#9ca3af", margin: 0 }}>{k.sub}</p>
            </Card>
          ))}
        </div>

        {/* Graphique courbe: Évolution complétion */}
        <Card>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
            <h4 style={{ fontSize: 14, fontWeight: 700, color: "#111827", margin: 0 }}>📈 Évolution complétion</h4>
            <select value={chartCourse} onChange={e => setChartCourse(e.target.value)}
              style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12, background: "#fff", cursor: "pointer" }}>
              <option value="all">Tous les cours (moyenne)</option>
              {coursesList.map(c => <option key={c._id} value={c._id}>{c.titre}</option>)}
            </select>
          </div>
          {(() => {
            // Compute timeline data based on selected course
            let timelineData = [];
            let chartLabel = "Tous les cours";
            let chartColor = G;

            if (chartCourse === "all") {
              // Average across all courses
              const allTimelines = Object.values(completionTimeline);
              if (allTimelines.length > 0) {
                const weeks = allTimelines[0]?.timeline?.length || 8;
                for (let w = 0; w < weeks; w++) {
                  const vals = allTimelines.map(t => t.timeline?.[w]?.avg || 0);
                  const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
                  timelineData.push({ week: `S${w + 1}`, avg });
                }
              }
            } else {
              const ct = completionTimeline[chartCourse];
              if (ct) {
                timelineData = ct.timeline || [];
                chartLabel = ct.courseTitle;
                const idx = coursesList.findIndex(c => c._id === chartCourse);
                chartColor = AVATAR_COLORS[idx >= 0 ? idx % AVATAR_COLORS.length : 0];
              }
            }

            if (timelineData.length === 0) {
              return <p style={{ fontSize: 13, color: "#9ca3af", textAlign: "center", padding: 20 }}>Aucune donnée disponible.</p>;
            }

            const maxVal = Math.max(...timelineData.map(d => d.avg), 10);
            const w = 300;
            const h = 90;
            const points = timelineData.map((d, i) => {
              const x = timelineData.length > 1 ? (i / (timelineData.length - 1)) * (w - 20) + 10 : w / 2;
              const y = h - (d.avg / maxVal) * (h - 10);
              return { x, y, ...d };
            });
            const polyline = points.map(p => `${p.x},${p.y}`).join(" ");
            const lastPoint = points[points.length - 1];

            return (
              <>
                <p style={{ fontSize: 12, color: "#6b7280", margin: "0 0 10px" }}>— {chartLabel}</p>
                <div style={{ background: "#f9fafb", borderRadius: 12, padding: "16px 18px" }}>
                  <svg width="100%" viewBox={`0 0 ${w} ${h + 20}`} style={{ overflow: "visible" }}>
                    {/* Grid lines */}
                    {[0, 25, 50, 75, 100].map(pct => {
                      const y = h - (pct / maxVal) * (h - 10);
                      return pct <= maxVal ? (
                        <g key={pct}>
                          <line x1={0} y1={y} x2={w} y2={y} stroke="#e5e7eb" strokeWidth={1} />
                          <text x={-4} y={y + 3} textAnchor="end" fontSize={8} fill="#9ca3af">{pct}</text>
                        </g>
                      ) : null;
                    })}
                    {/* Line */}
                    <polyline fill="none" stroke={chartColor} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" points={polyline} />
                    {/* Area fill */}
                    <polygon fill={`${chartColor}15`} points={`${points[0].x},${h} ${polyline} ${lastPoint.x},${h}`} />
                    {/* Dots + labels */}
                    {points.map((p, i) => (
                      <g key={i}>
                        <circle cx={p.x} cy={p.y} r={4.5} fill={chartColor} stroke="#fff" strokeWidth={2.5} />
                        {p.avg > 0 && <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize={9} fontWeight="700" fill={chartColor}>{p.avg}%</text>}
                        <text x={p.x} y={h + 16} textAnchor="middle" fontSize={9} fill="#9ca3af">{p.week}</text>
                      </g>
                    ))}
                  </svg>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
                  <span style={{ fontSize: 12, color: "#6b7280" }}>
                    Actuel : <strong style={{ color: chartColor }}>{lastPoint?.avg || 0}%</strong>
                    {lastPoint?.avg >= 100 ? " ✅" : ""}
                  </span>
                  <span style={{ fontSize: 12, color: "#9ca3af" }}>8 dernières semaines</span>
                </div>
              </>
            );
          })()}
        </Card>

        {/* Complétion par cours (barres) */}
        <Card>
          <h4 style={{ fontSize: 14, fontWeight: 700, color: "#111827", margin: "0 0 12px" }}>📊 Complétion par cours</h4>
          {completionByCourse.length === 0 ? (
            <p style={{ fontSize: 13, color: "#9ca3af", textAlign: "center", padding: 20 }}>Aucune donnée.</p>
          ) : completionByCourse.map((c, i) => {
            const barColor = AVATAR_COLORS[i % AVATAR_COLORS.length];
            return (
              <div key={c.courseId} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                <span style={{ fontSize: 12, color: "#374151", minWidth: 140, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.courseTitle}</span>
                <div style={{ flex: 1, height: 12, background: "#e5e7eb", borderRadius: 99, overflow: "hidden" }}>
                  <div style={{ width: `${Math.max(c.avgCompletion, 2)}%`, height: "100%", background: barColor, borderRadius: 99, transition: "width 0.5s" }} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: barColor, minWidth: 40 }}>{c.avgCompletion}%</span>
                <span style={{ fontSize: 11, color: "#9ca3af", minWidth: 60 }}>{c.studentCount} étud.</span>
              </div>
            );
          })}
        </Card>

        {/* Performances individuelles (sans Niveau) */}
        <Card>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
            <h4 style={{ fontSize: 14, fontWeight: 700, color: "#111827", margin: 0 }}>📊 Performances individuelles</h4>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <select value={courseFilter} onChange={e => setCourseFilter(e.target.value)}
                style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12, background: "#fff" }}>
                <option value="all">Tous les cours</option>
                {coursesList.map(c => <option key={c._id} value={c._id}>{c.titre}</option>)}
              </select>
              <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12, background: "#fff" }}>
                <option value="completion">Trier : Complétion</option>
                <option value="name">Trier : Nom</option>
              </select>
            </div>
          </div>

          <div style={{ border: "1px solid #f3f4f6", borderRadius: 12, overflow: "hidden" }}>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1.5fr 120px 70px 100px", background: "#f9fafb", padding: "9px 16px", fontSize: 11, fontWeight: 600, color: "#6b7280", gap: 8 }}>
              <span>Étudiant</span><span>Cours</span><span>Complétion</span><span style={{ textAlign: "center" }}>Note</span><span style={{ textAlign: "right" }}>Détails</span>
            </div>
            {filtered.map((s, i) => {
              const ac = AVATAR_COLORS[(s._id?.charCodeAt(0) || i) % AVATAR_COLORS.length];
              return (
                <div key={`${s._id}-${s.courseId}-${i}`} style={{ display: "grid", gridTemplateColumns: "2fr 1.5fr 120px 70px 100px", padding: "13px 16px", borderTop: "1px solid #f3f4f6", alignItems: "center", gap: 8, background: "#fff" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Avatar initials={initials(s.name)} size={32} color={ac} src={s.image} />
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 600, color: "#111827", margin: 0 }}>{s.name}</p>
                      <p style={{ fontSize: 11, color: "#9ca3af", margin: 0 }}>{s.status === "active" ? "🟢 Actif" : "🔴 Inactif"}</p>
                    </div>
                  </div>
                  <span style={{ fontSize: 12, color: "#6b7280" }}>{s.courseTitle}</span>
                  <CompBar value={s.completion} height={6} />
                  <div style={{ textAlign: "center" }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: s.rating ? "#f59e0b" : "#9ca3af" }}>
                      {s.rating != null ? `${s.rating}⭐` : "—"}
                    </span>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <button onClick={() => setSelected(students.find(st => st._id === s._id))}
                      style={{ fontSize: 11, fontWeight: 600, padding: "5px 12px", borderRadius: 7, border: `1px solid ${ac}44`, background: `${ac}11`, color: ac, cursor: "pointer" }}>
                      📊 Voir
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </>
  );
}

// ── TAB ANALYTICS (dynamic)
function TabAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/analytics/teacher-dashboard`, authHeader())
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;
  if (!data) return <Card style={{ textAlign: "center", padding: 40 }}><p style={{ color: "#9ca3af" }}>Impossible de charger les analytiques.</p></Card>;

  const { weeklyEnrollments = [], activity = [], completionByCourse = [], stats = {} } = data;
  const maxEnroll = Math.max(...weeklyEnrollments.map(w => w.count), 1);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
        {[
          { icon: "👥", label: "Étudiants", value: stats.totalStudents || 0 },
          { icon: "💶", label: "Revenus", value: `${stats.totalRevenue || 0} €` },
          { icon: "⭐", label: "Note moy.", value: stats.avgRating ? `${stats.avgRating}/5` : "—" },
          { icon: "📈", label: "Complétion", value: `${stats.avgCompletion || 0}%` },
        ].map((k, i) => (
          <Card key={i} style={{ padding: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: GL, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{k.icon}</div>
              <span style={{ fontSize: 12, color: "#6b7280" }}>{k.label}</span>
            </div>
            <p style={{ fontSize: 24, fontWeight: 800, color: "#111827", margin: 0 }}>{k.value}</p>
          </Card>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card>
          <h4 style={{ fontSize: 14, fontWeight: 700, color: "#111827", margin: "0 0 16px" }}>Inscriptions — 8 semaines</h4>
          <svg width="100%" viewBox="0 0 280 80" style={{ overflow: "visible" }}>
            {weeklyEnrollments.map((w, i) => {
              const bh = maxEnroll > 0 ? (w.count / maxEnroll) * 70 : 0;
              return (
                <g key={i}>
                  <rect x={i * 35} y={0} width={26} height={80} rx={5} fill="#f3f4f6" />
                  {bh > 0 && <rect x={i * 35} y={80 - bh} width={26} height={bh} rx={5} fill={G} />}
                  <text x={i * 35 + 13} y={96} textAnchor="middle" fontSize={9} fill="#9ca3af">{w.week}</text>
                  {w.count > 0 && <text x={i * 35 + 13} y={80 - bh - 4} textAnchor="middle" fontSize={8} fill={G}>{w.count}</text>}
                </g>
              );
            })}
          </svg>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontSize: 12, color: "#6b7280" }}>
            <span>Total : <strong style={{ color: "#111827" }}>{weeklyEnrollments.reduce((s, w) => s + w.count, 0)} inscrits</strong></span>
          </div>
        </Card>
        <Card>
          <h4 style={{ fontSize: 14, fontWeight: 700, color: "#111827", margin: "0 0 16px" }}>Activité récente</h4>
          {activity.length === 0 ? (
            <p style={{ fontSize: 13, color: "#9ca3af", textAlign: "center", padding: 20 }}>Aucune activité récente.</p>
          ) : activity.map((a, i) => (
            <div key={i} style={{ display: "flex", gap: 10, paddingBottom: i < activity.length - 1 ? 12 : 0, marginBottom: i < activity.length - 1 ? 12 : 0, borderBottom: i < activity.length - 1 ? "1px solid #f3f4f6" : "none" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: a.dot, flexShrink: 0, marginTop: 4 }} />
              <div>
                <p style={{ fontSize: 13, color: "#374151", margin: 0, lineHeight: 1.5 }}>{a.msg}</p>
                <p style={{ fontSize: 11, color: "#9ca3af", margin: "2px 0 0" }}>{timeAgo(a.time)}</p>
              </div>
            </div>
          ))}
        </Card>
      </div>

      {/* Complétion par cours */}
      <Card>
        <h4 style={{ fontSize: 14, fontWeight: 700, color: "#111827", margin: "0 0 16px" }}>📈 Complétion par cours</h4>
        {completionByCourse.map((c, i) => {
          const barColor = AVATAR_COLORS[i % AVATAR_COLORS.length];
          return (
            <div key={c.courseId} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
              <span style={{ fontSize: 12, color: "#374151", minWidth: 140, fontWeight: 600 }}>{c.courseTitle}</span>
              <div style={{ flex: 1, height: 10, background: "#e5e7eb", borderRadius: 99, overflow: "hidden" }}>
                <div style={{ width: `${Math.max(c.avgCompletion, 2)}%`, height: "100%", background: barColor, borderRadius: 99 }} />
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color: barColor, minWidth: 40 }}>{c.avgCompletion}%</span>
              <span style={{ fontSize: 11, color: "#9ca3af" }}>{c.studentCount} étud.</span>
            </div>
          );
        })}
      </Card>
    </div>
  );
}

// ── PAGE PRINCIPALE
const TABS = [
  { id: "courses", label: "📚 Mes cours" },
  { id: "inscrits", label: "👥 Gérer les inscrits" },
  { id: "performances", label: "📊 Performances" },
  { id: "analytics", label: "📈 Analytiques" },
];

export default function DashboardEnseignant() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("courses");
  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px", fontFamily: "system-ui,sans-serif" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: "#111827", margin: 0 }}>Espace enseignant</h1>
          <p style={{ fontSize: 13, color: "#9ca3af", margin: "4px 0 0" }}>Safoua Academy</p>
        </div>
        <button onClick={() => navigate("/creercours")} style={{ background: G, color: "#fff", border: "none", borderRadius: 10, padding: "11px 22px", fontSize: 14, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> Créer un cours
        </button>
      </div>

      <HadithDuJour />

      <div style={{ display: "flex", gap: 4, marginBottom: 24, background: "#f3f4f6", borderRadius: 12, padding: 4, width: "fit-content" }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: "8px 18px", borderRadius: 9, fontSize: 13, fontWeight: 600,
            cursor: "pointer", border: "none", transition: "all 0.2s",
            background: tab === t.id ? "#fff" : "transparent",
            color: tab === t.id ? "#111827" : "#6b7280",
            boxShadow: tab === t.id ? "0 1px 4px rgba(0,0,0,0.1)" : "none",
          }}>{t.label}</button>
        ))}
      </div>

      {tab === "courses" && <TabCourses />}
      {tab === "inscrits" && <TabInscrits />}
      {tab === "performances" && <TabPerformances />}
      {tab === "analytics" && <TabAnalytics />}
    </div>
  );
}
