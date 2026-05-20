import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { apiPath } from '../services/api';
import {
  MessageCircle, X, Send, Loader2, Bot, User,
  RefreshCw, Maximize2, Minimize2, Sparkles,
  BookOpen, TrendingUp, Award, List, History, Trash2
} from 'lucide-react';

// ── Clé localStorage par étudiant ────────────────────────────────────────────
const getChatKey = () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) return 'chatbot_history_guest';
    // Extraire l'userId du JWT sans librairie
    const payload = JSON.parse(atob(token.split('.')[1]));
    return `chatbot_history_${payload.id || payload._id || 'user'}`;
  } catch {
    return 'chatbot_history_guest';
  }
};

const MAX_MESSAGES = 100; // Limite pour ne pas surcharger localStorage

// ── Message initial ───────────────────────────────────────────────────────────
const welcomeMessage = () => ({
  role: 'assistant',
  content: 'Assalamu Alaykoum ! 👋 Je suis votre assistant Safoua Academy.\n\nJe connais vos cours, votre progression et le catalogue. Comment puis-je vous aider ?',
  time: now()
});

function now() {
  return new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

const isArabic = (text) => /[\u0600-\u06FF]/.test(text);

// ── Suggestions rapides ───────────────────────────────────────────────────────
const SUGGESTIONS = [
  { icon: <TrendingUp size={12} />, text: 'Quelle est ma progression ?' },
  { icon: <BookOpen size={12} />, text: 'Quels cours suis-je en train de faire ?' },
  { icon: <Award size={12} />, text: 'Est-ce que j\'ai des certificats ?' },
  { icon: <List size={12} />, text: 'Quels cours sont disponibles ?' },
];

// ── Formatage texte (gras, listes) ────────────────────────────────────────────
const formatText = (text) => {
  return text.split('\n').map((line, i) => {
    if (!line.trim()) return <br key={i} />;
    if (line.trim().startsWith('-') || line.trim().startsWith('•')) {
      return (
        <div key={i} className="flex items-start gap-1.5 my-0.5">
          <span className="text-emerald-500 mt-0.5 flex-shrink-0">•</span>
          <span>{line.replace(/^[-•]\s*/, '')}</span>
        </div>
      );
    }
    const parts = line.split(/\*\*(.*?)\*\*/g);
    return (
      <p key={i} className="my-0.5">
        {parts.map((part, j) =>
          j % 2 === 1 ? <strong key={j}>{part}</strong> : part
        )}
      </p>
    );
  });
};

// ── Bulle de message ──────────────────────────────────────────────────────────
const MessageBubble = ({ msg }) => {
  const isUser  = msg.role === 'user';
  const isError = msg.role === 'error';
  const arabic  = isArabic(msg.content);

  return (
    <div className={`flex items-end gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mb-1 ${
        isUser ? 'bg-emerald-500' : isError ? 'bg-red-400' : 'bg-gradient-to-br from-teal-500 to-emerald-600'
      }`}>
        {isUser ? <User size={13} className="text-white" /> : <Bot size={13} className="text-white" />}
      </div>
      <div
        dir={arabic ? 'rtl' : 'ltr'}
        className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
          isUser
            ? 'bg-emerald-500 text-white rounded-br-sm'
            : isError
            ? 'bg-red-50 text-red-600 border border-red-100 rounded-bl-sm'
            : 'bg-white text-gray-800 border border-gray-100 shadow-sm rounded-bl-sm'
        }`}
      >
        <div>{isUser ? msg.content : formatText(msg.content)}</div>
        <p className={`text-[10px] mt-1.5 ${isUser ? 'text-white/50 text-right' : 'text-gray-400'}`}>
          {msg.time}
        </p>
      </div>
    </div>
  );
};

// ── Séparateur de date ────────────────────────────────────────────────────────
const DateSeparator = ({ date }) => (
  <div className="flex items-center gap-2 my-2">
    <div className="flex-1 h-px bg-gray-200" />
    <span className="text-[10px] text-gray-400 font-medium px-2">{date}</span>
    <div className="flex-1 h-px bg-gray-200" />
  </div>
);

// ── Indicateur frappe avec timer ──────────────────────────────────────────────
const TypingIndicator = () => {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="flex items-end gap-2">
      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center">
        <Bot size={13} className="text-white" />
      </div>
      <div className="bg-white border border-gray-100 shadow-sm rounded-2xl rounded-bl-sm px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            {[0, 1, 2].map(i => (
              <div key={i} className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
          {seconds > 5 && (
            <span className="text-xs text-gray-400 ml-1">
              {seconds > 20 ? 'Analyse en cours...' : 'Consultation des données...'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

// ── COMPOSANT PRINCIPAL ───────────────────────────────────────────────────────
export default function ChatbotWidget() {
  const [isOpen, setIsOpen]           = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [input, setInput]             = useState('');
  const [isLoading, setIsLoading]     = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [messages, setMessages]       = useState([]);
  const [sessions, setSessions]       = useState([]); // liste des sessions passées

  const messagesEndRef = useRef(null);
  const inputRef       = useRef(null);
  const textareaRef    = useRef(null);
  const chatKey        = useRef(getChatKey());

  // ── Charger l'historique depuis localStorage au démarrage ──
  useEffect(() => {
    loadCurrentSession();
    loadSessions();
  }, []);

  const loadCurrentSession = () => {
    try {
      const saved = localStorage.getItem(chatKey.current);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
          return;
        }
      }
    } catch {}
    // Pas d'historique → message de bienvenue
    setMessages([welcomeMessage()]);
  };

  // Charger la liste de toutes les sessions (dates)
  const loadSessions = () => {
    try {
      const sessionsKey = `${chatKey.current}_sessions`;
      const saved = localStorage.getItem(sessionsKey);
      if (saved) setSessions(JSON.parse(saved));
    } catch {}
  };

  // ── Sauvegarder dans localStorage à chaque nouveau message ──
  const saveMessages = (msgs) => {
    try {
      // Garder max 100 messages
      const toSave = msgs.slice(-MAX_MESSAGES);
      localStorage.setItem(chatKey.current, JSON.stringify(toSave));

      // Sauvegarder la session avec date
      const sessionsKey = `${chatKey.current}_sessions`;
      const today = new Date().toISOString().split('T')[0];
      const existingSessions = JSON.parse(
        localStorage.getItem(sessionsKey) || '[]'
      );
      if (!existingSessions.includes(today)) {
        const updated = [today, ...existingSessions].slice(0, 30); // Max 30 jours
        localStorage.setItem(sessionsKey, JSON.stringify(updated));
        setSessions(updated);
      }
    } catch (e) {
      console.warn('localStorage plein:', e);
    }
  };

  // ── Auto-scroll ──
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // ── Focus à l'ouverture ──
  useEffect(() => {
    if (isOpen && !showHistory) {
      setTimeout(() => inputRef.current?.focus(), 150);
      setUnreadCount(0);
    }
  }, [isOpen, showHistory]);

  const buildHistory = () =>
    messages.slice(-8).map(m => ({
      role: m.role === 'error' ? 'assistant' : m.role,
      content: m.content
    }));

  // ── Envoyer un message ──
  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg || isLoading) return;

    const userMsg = { role: 'user', content: msg, time: now(), date: new Date().toISOString() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    saveMessages(newMessages);
    setInput('');
    setIsLoading(true);

    if (textareaRef.current) textareaRef.current.style.height = '44px';

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        apiPath('/chatbot/chat'),
        { message: msg, history: buildHistory() },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const botMsg = {
        role: 'assistant',
        content: res.data.reply,
        time: now(),
        date: new Date().toISOString()
      };
      const updatedMessages = [...newMessages, botMsg];
      setMessages(updatedMessages);
      saveMessages(updatedMessages);

      if (!isOpen) setUnreadCount(c => c + 1);

    } catch (err) {
      const arabic = isArabic(msg);
      const errorReply = err.response?.data?.reply
        || (arabic ? 'عذراً، حدث خطأ. يرجى المحاولة مرة أخرى.' : 'Je suis momentanément indisponible. Veuillez réessayer. 🙏');
      const errMsg = { role: 'error', content: errorReply, time: now(), date: new Date().toISOString() };
      const updatedMessages = [...newMessages, errMsg];
      setMessages(updatedMessages);
      saveMessages(updatedMessages);
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  // ── Réinitialiser la conversation ──
  const resetConversation = () => {
    // Sauvegarder l'ancienne session avec une clé datée
    if (messages.length > 1) {
      const dateKey = `${chatKey.current}_${new Date().toISOString().split('T')[0]}`;
      try {
        localStorage.setItem(dateKey, JSON.stringify(messages));
      } catch {}
    }
    const fresh = [welcomeMessage()];
    setMessages(fresh);
    saveMessages(fresh);
  };

  // ── Charger une session passée ──
  const loadSession = (date) => {
    try {
      const dateKey = `${chatKey.current}_${date}`;
      const saved = localStorage.getItem(dateKey);
      if (saved) {
        setMessages(JSON.parse(saved));
        setShowHistory(false);
      }
    } catch {}
  };

  // ── Supprimer tout l'historique ──
  const clearAllHistory = () => {
    try {
      // Supprimer session courante
      localStorage.removeItem(chatKey.current);
      // Supprimer toutes les sessions datées
      sessions.forEach(date => {
        localStorage.removeItem(`${chatKey.current}_${date}`);
      });
      localStorage.removeItem(`${chatKey.current}_sessions`);
      setSessions([]);
      const fresh = [welcomeMessage()];
      setMessages(fresh);
      setShowHistory(false);
    } catch {}
  };

  const handleKeyDown = e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const autoResize = e => {
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 100) + 'px';
  };

  // ── Grouper les messages par date pour afficher des séparateurs ──
  const renderMessagesWithDates = () => {
    let lastDate = null;
    return messages.map((msg, i) => {
      const msgDate = msg.date ? formatDate(msg.date) : null;
      const showSeparator = msgDate && msgDate !== lastDate;
      if (showSeparator) lastDate = msgDate;
      return (
        <React.Fragment key={i}>
          {showSeparator && <DateSeparator date={msgDate} />}
          <MessageBubble msg={msg} />
        </React.Fragment>
      );
    });
  };

  const widgetClass = isFullscreen
    ? 'fixed inset-4 sm:inset-10 z-50 flex flex-col'
    : 'fixed bottom-24 right-4 sm:right-6 w-[92vw] sm:w-[390px] z-50 flex flex-col';

  return (
    <>
      {/* ── BOUTON FLOTTANT ── */}
      <button
        onClick={() => { setIsOpen(o => !o); setUnreadCount(0); }}
        className={`fixed bottom-5 right-4 sm:right-6 z-50 w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-all duration-300 ${
          isOpen
            ? 'bg-gray-700 hover:bg-gray-800'
            : 'bg-gradient-to-br from-emerald-500 to-teal-600 hover:scale-110 shadow-emerald-300'
        }`}
      >
        {isOpen ? <X size={22} className="text-white" /> : <MessageCircle size={24} className="text-white" />}
        {!isOpen && unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {/* ── WIDGET ── */}
      {isOpen && (
        <div
          className={`${widgetClass} rounded-3xl overflow-hidden shadow-2xl border border-gray-100 bg-white`}
          style={{ maxHeight: isFullscreen ? undefined : '560px' }}
        >
          {/* ── Header ── */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3 flex items-center gap-3 flex-shrink-0">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
              <Sparkles size={17} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-bold text-sm leading-none">Assistant Safoua</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-300 animate-pulse" />
                <span className="text-white/70 text-[11px]">
                  {messages.length > 1 ? `${messages.length} messages sauvegardés` : 'Mistral IA · Local'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              {/* Historique */}
              <button
                onClick={() => setShowHistory(h => !h)}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition ${
                  showHistory ? 'bg-white/30' : 'bg-white/10 hover:bg-white/20'
                }`}
                title="Historique des conversations"
              >
                <History size={14} className="text-white" />
              </button>
              <button onClick={resetConversation} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition" title="Nouvelle conversation">
                <RefreshCw size={14} className="text-white" />
              </button>
              <button onClick={() => setIsFullscreen(f => !f)} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition">
                {isFullscreen ? <Minimize2 size={14} className="text-white" /> : <Maximize2 size={14} className="text-white" />}
              </button>
              <button onClick={() => setIsOpen(false)} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition">
                <X size={14} className="text-white" />
              </button>
            </div>
          </div>

          {/* ── Bandeau info ── */}
          {!showHistory && (
            <div className="bg-emerald-50 border-b border-emerald-100 px-4 py-1.5 flex items-center gap-2 flex-shrink-0">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <p className="text-[11px] text-emerald-700 font-medium">
                Historique sauvegardé · Reprend là où vous l'avez laissé
              </p>
            </div>
          )}

          {/* ── VUE HISTORIQUE ── */}
          {showHistory ? (
            <div className="flex-1 overflow-y-auto bg-gray-50/50 min-h-0">
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-bold text-gray-800">Conversations passées</p>
                  <button
                    onClick={clearAllHistory}
                    className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 font-medium transition"
                  >
                    <Trash2 size={12} /> Tout effacer
                  </button>
                </div>

                {/* Session courante */}
                <div
                  onClick={() => setShowHistory(false)}
                  className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 cursor-pointer hover:bg-emerald-100 transition"
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                    <MessageCircle size={14} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-emerald-800">Conversation actuelle</p>
                    <p className="text-xs text-emerald-600">{messages.length - 1} message{messages.length > 2 ? 's' : ''}</p>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-500 bg-emerald-100 px-2 py-0.5 rounded-full">
                    En cours
                  </span>
                </div>

                {/* Sessions passées */}
                {sessions.length > 0 ? (
                  sessions.map((date, i) => (
                    <div
                      key={i}
                      onClick={() => loadSession(date)}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white border border-gray-100 cursor-pointer hover:border-emerald-200 hover:bg-emerald-50/30 transition"
                    >
                      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                        <History size={14} className="text-gray-500" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-700">Session du {formatDate(date)}</p>
                        <p className="text-xs text-gray-400">Cliquer pour consulter</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-400">
                    <History size={28} className="mx-auto mb-2 opacity-40" />
                    <p className="text-xs">Aucune session passée</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* ── Messages ── */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-gray-50/50 min-h-0">
                {renderMessagesWithDates()}
                {isLoading && <TypingIndicator />}
                <div ref={messagesEndRef} />
              </div>

              {/* ── Suggestions rapides ── */}
              {messages.length <= 2 && !isLoading && (
                <div className="px-3 py-2.5 bg-white border-t border-gray-100 flex-shrink-0">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                    Questions rapides
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SUGGESTIONS.map((s, i) => (
                      <button
                        key={i}
                        onClick={() => sendMessage(s.text)}
                        className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50/50 text-emerald-700 text-[11px] font-medium hover:bg-emerald-100 hover:border-emerald-300 transition text-left"
                      >
                        <span className="flex-shrink-0 text-emerald-500">{s.icon}</span>
                        <span className="leading-tight">{s.text}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Input ── */}
              <div className="px-3 py-3 bg-white border-t border-gray-100 flex-shrink-0">
                <div className="flex items-end gap-2">
                  <textarea
                    ref={el => { inputRef.current = el; textareaRef.current = el; }}
                    value={input}
                    onChange={e => { setInput(e.target.value); autoResize(e); }}
                    onKeyDown={handleKeyDown}
                    placeholder={isArabic(input) ? 'اكتب سؤالك هنا...' : 'Posez votre question...'}
                    dir={isArabic(input) ? 'rtl' : 'ltr'}
                    rows={1}
                    disabled={isLoading}
                    className="flex-1 resize-none rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-emerald-400 focus:bg-white transition disabled:opacity-50"
                    style={{ minHeight: '44px', maxHeight: '100px' }}
                  />
                  <button
                    onClick={() => sendMessage()}
                    disabled={!input.trim() || isLoading}
                    className="w-11 h-11 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-200 text-white flex items-center justify-center flex-shrink-0 transition-all active:scale-95 disabled:cursor-not-allowed"
                  >
                    {isLoading
                      ? <Loader2 size={17} className="animate-spin text-gray-400" />
                      : <Send size={17} />
                    }
                  </button>
                </div>
                <p className="text-[10px] text-gray-400 text-center mt-1.5">
                  Entrée pour envoyer · Shift+Entrée pour nouvelle ligne
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
