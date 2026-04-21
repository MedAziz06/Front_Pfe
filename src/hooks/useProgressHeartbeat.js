/**
 * useProgressHeartbeat
 * ─────────────────────────────────────────────────────────────────────────────
 * Hook React gérant la persistance atomique de la progression vidéo.
 *
 * ✅ Heartbeat toutes les 30 secondes → PATCH /api/progress/update-lesson
 * ✅ $inc additionalTime  : le temps ne peut JAMAIS rétrograder (atomique MongoDB)
 * ✅ $max percentage      : le % ne peut JAMAIS rétrograder (atomique MongoDB)
 * ✅ Reprise automatique  : la vidéo reprend à la position sauvegardée en DB
 * ✅ Contraintes sécurité : % ∈ [0, 100], temps ≥ 0
 * ✅ Flush au démontage   : sauvegarde le résidu avant de quitter la page
 *
 * @param {string} courseId   – ID du cours
 * @param {string} lessonId   – ID de la leçon
 * @param {number} intervalMs – Intervalle heartbeat (défaut : 30 000 ms)
 * @returns {{
 *   videoRef         : React.RefObject<HTMLVideoElement>,
 *   dbPercentage     : number,
 *   isSaving         : boolean,
 *   flush            : () => Promise<void>,
 *   onLoadedMetadata : (e: Event) => void,
 *   onTimeUpdate     : (e: Event) => void,
 *   onPause          : () => void,
 * }}
 */

import { useRef, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000';

export function useProgressHeartbeat(courseId, lessonId, intervalMs = 30_000) {
  // ── Références internes (pas de re-render) ───────────────────────────────
  const durationRef       = useRef(0);   // durée totale de la vidéo en s
  const currentTimeRef    = useRef(0);   // position courante en s
  const lastSentTimeRef   = useRef(0);   // dernière position envoyée
  const isSavingRef       = useRef(false); // verrou anti-doublon
  const heartbeatRef      = useRef(null);  // ID setInterval

  // ── État exposé à l'UI ───────────────────────────────────────────────────
  const [dbPercentage, setDbPercentage] = useState(0); // % réel en DB
  const [isSaving,     setIsSaving]     = useState(false);

  // ── Fonction de sauvegarde atomique ─────────────────────────────────────
  const save = useCallback(async (forcedAdditionalTime = null) => {
    const duration = durationRef.current;
    const current  = currentTimeRef.current;

    // Pas encore de durée connue → skip
    if (!duration || duration === 0) return;
    // Verrou anti-doublon
    if (isSavingRef.current) return;
    // IDs manquants
    if (!courseId || !lessonId) return;

    // ── Contraintes de sécurité ──────────────────────────────────────────
    // % : jamais négatif, jamais > 100
    const percentage = Math.min(100, Math.max(0, (current / duration) * 100));

    // Temps additionnel : jamais négatif (seek arrière ignoré), cap à intervalMs+5s
    const elapsed        = Math.max(0, current - lastSentTimeRef.current);
    const maxAllowed     = (intervalMs / 1000) + 5; // tolérance de 5s
    const additionalTime = forcedAdditionalTime !== null
      ? Math.max(0, forcedAdditionalTime)
      : Math.min(elapsed, maxAllowed);

    lastSentTimeRef.current = current;

    isSavingRef.current = true;
    setIsSaving(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.patch(
        `${API}/api/progress/update-lesson`,
        {
          courseId,
          lessonId,
          percentage,          // $max côté serveur → jamais de régression du %
          lastTime: Math.floor(current),
          additionalTime,      // $inc côté serveur → accumulation stricte du temps
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Synchroniser l'UI avec la valeur réelle persistée en DB
      if (res.data.percentage !== undefined) {
        setDbPercentage(Math.min(100, Math.max(0, res.data.percentage)));
      }

      return res.data; // { percentage, lessonComplete, progression, totalTimeSpent }
    } catch (err) {
      console.warn('[useProgressHeartbeat] Heartbeat échoué:', err.response?.data || err.message);
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
  }, [courseId, lessonId, intervalMs]);

  // ── Interval heartbeat + flush au démontage ──────────────────────────────
  useEffect(() => {
    // Reset lors du changement de leçon
    durationRef.current     = 0;
    currentTimeRef.current  = 0;
    lastSentTimeRef.current = 0;
    isSavingRef.current     = false;
    setDbPercentage(0);

    if (!courseId || !lessonId) return;

    heartbeatRef.current = setInterval(() => {
      save();
    }, intervalMs);

    return () => {
      // Flush du résidu avant de quitter (ne jamais perdre les dernières secondes)
      save(0);
      clearInterval(heartbeatRef.current);
    };
  }, [courseId, lessonId, intervalMs, save]);

  // ── Charger la progression initiale depuis la DB ─────────────────────────
  useEffect(() => {
    if (!courseId || !lessonId) return;

    const load = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(
          `${API}/api/enrollments/lesson-progress/${lessonId}?coursId=${courseId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const { percentage: pct, lastTime: lt } = res.data;
        // Contrainte sécurité
        const safePct = Math.min(100, Math.max(0, Number(pct) || 0));
        const safeLt  = Math.max(0, Number(lt) || 0);
        setDbPercentage(safePct);
        // Stocker la position de reprise dans la ref
        currentTimeRef.current = safeLt;
      } catch (err) {
        console.warn('[useProgressHeartbeat] Chargement progression:', err.message);
      }
    };

    load();
  }, [courseId, lessonId]);

  // ── Handlers à passer directement à l'élément <video> ───────────────────
  const onLoadedMetadata = useCallback((e) => {
    const dur = e.target.duration;
    durationRef.current = dur;
    // Reprendre à la position sauvegardée en DB (si disponible et < fin)
    const resume = currentTimeRef.current;
    if (resume > 0 && resume < dur - 2) {
      e.target.currentTime = resume;
    }
  }, []);

  const onTimeUpdate = useCallback((e) => {
    currentTimeRef.current = e.target.currentTime;
  }, []);

  const onPause = useCallback(() => {
    save(null);
  }, [save]);

  return {
    dbPercentage,
    isSaving,
    flush: save,          // flush(0) = flush sans additionalTime
    onLoadedMetadata,
    onTimeUpdate,
    onPause,
  };
}
