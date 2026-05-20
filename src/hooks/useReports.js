import { useState, useCallback } from "react";

import { apiPath } from '../services/api';

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export const useReports = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);

  // ── Soumettre un signalement ───────────────────────────────────────────────
  const submitReport = useCallback(async (formData) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(apiPath('/reports'), {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Erreur lors de l'envoi.");
      return { success: true, data };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Mes signalements ──────────────────────────────────────────────────────
  const fetchMyReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(apiPath('/reports/mine'), {
        headers: authHeaders(),
      });
      const data = await res.json();
      if (res.ok) setReports(data.reports || []);
    } catch (_) {}
    setLoading(false);
  }, []);

  // ── Détail d'un ticket ────────────────────────────────────────────────────
  const fetchReportById = useCallback(async (id) => {
    setLoading(true);
    try {
      const res = await fetch(apiPath(`/reports/${id}`), {
        headers: authHeaders(),
      });
      const data = await res.json();
      if (res.ok) setSelectedReport(data);
    } catch (_) {}
    setLoading(false);
  }, []);

  // ── Répondre à un ticket ──────────────────────────────────────────────────
  const replyToReport = useCallback(async (reportId, content) => {
    setLoading(true);
    try {
      const res = await fetch(apiPath(`/reports/${reportId}/reply`), {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (res.ok) {
        setSelectedReport((prev) =>
          prev
            ? {
                ...prev,
                replies: [...(prev.replies || []), data.reply],
                status: data.status,
              }
            : prev
        );
        return { success: true };
      }
    } catch (_) {}
    setLoading(false);
    return { success: false };
  }, []);

  return {
    loading,
    error,
    reports,
    selectedReport,
    setSelectedReport,
    submitReport,
    fetchMyReports,
    fetchReportById,
    replyToReport,
  };
};
