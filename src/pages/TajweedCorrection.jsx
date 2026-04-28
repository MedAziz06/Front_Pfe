import React, { useState, useRef, useEffect } from 'react';
import { quranData } from '../data/surahs';
import { Mic, Square, Loader2, Award, AlertCircle, BookOpen } from 'lucide-react';
import axios from 'axios';

const surahs = Object.entries(quranData).map(([id, data]) => ({ id, ...data }));

// ============================================================
// parseTajweed — يفك تشفير النص القادم من ar.tajweed API
// التنسيق الحقيقي للـ API هو: [h[حرف]] أو [h:رقم[حرف]]
// مثال: "[h[بِ]][n[سْ]][n[مِ]]"  أو  "[p:3[آ]]"
// ============================================================
const parseTajweed = (text) => {
  if (!text) return '';

  const rulesMap = {
    'h':  { label: 'همزة وصل',  color: '#AAAAAA' },
    'l':  { label: 'لام شمسية', color: '#AAAAAA' },
    'n':  { label: 'مد',        color: '#537FFF' },
    'p':  { label: 'مد',        color: '#4050FF' },
    'm':  { label: 'مد لازم',   color: '#000EBC' },
    'q':  { label: 'قلقلة',     color: '#DD0008' },
    'f':  { label: 'إخفاء شفوي',color: '#D500B7' },
    'i':  { label: 'إخفاء',     color: '#9400A8' },
    'c':  { label: 'إدغام شفوي',color: '#58B800' },
    'w':  { label: 'إدغام',     color: '#169200' },
    'a':  { label: 'إدغام بغنة',color: '#0FA00F' },
    'u':  { label: 'إدغام متجانسين', color: '#169200' },
    'b':  { label: 'إقلاب',     color: '#26BFFD' },
    'g':  { label: 'غنة',       color: '#58B800' },
    's':  { label: 'سكتة',      color: '#AAAAAA' },
  };

  // ✅ التنسيق الحقيقي: [رمز:رقم[نص] أو [رمز[نص] — قوس واحد في النهاية
  const regex = /\[([a-zA-Z])(?::\d+)?\[([^\]]*)\]/g;
  let result = '';
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // النص العادي قبل التطابق
    if (match.index > lastIndex) {
      result += text.slice(lastIndex, match.index);
    }

    const ruleKey = match[1].toLowerCase();
    const letter  = match[2];
    const rule    = rulesMap[ruleKey];

    if (rule) {
      result += `<span style="color:${rule.color};font-weight:600" title="${rule.label}">${letter}</span>`;
    } else {
      result += letter;
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) result += text.slice(lastIndex);
  return result;
};

const escapeHtml = (str) =>
  str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ============================================================
// CSS مضمّن للألوان — يُحقن مرة واحدة في <head>
// ============================================================
const TAJWEED_CSS = `
  .tajweed-madd     { color: #dc2626; font-weight: 600; }
  .tajweed-ghunnah  { color: #16a34a; font-weight: 600; }
  .tajweed-qalqalah { color: #2563eb; font-weight: 600; }
  .tajweed-idgham   { color: #6b7280; font-weight: 600; }
  .tajweed-tafkhim  { color: #ea580c; font-weight: 600; }
  .tajweed-hamza    { color: #7c3aed; font-weight: 600; }
  .tajweed-sakta    { color: #ca8a04; font-weight: 600; }
  [class^="tajweed-"]:hover::after {
    content: attr(title);
    position: absolute;
    bottom: 100%;
    left: 50%;
    transform: translateX(-50%);
    background: #1f2937;
    color: white;
    font-size: 11px;
    padding: 2px 8px;
    border-radius: 4px;
    white-space: nowrap;
    pointer-events: none;
    font-family: sans-serif;
    z-index: 10;
  }
  [class^="tajweed-"] { position: relative; cursor: help; }
`;

const tajweedLegend = [
  { color: '#537FFF', ar: 'مد',          fr: 'Madd / Prolongation' },
  { color: '#DD0008', ar: 'قلقلة',       fr: 'Qalqalah / Echo'     },
  { color: '#58B800', ar: 'غنة/إدغام',   fr: 'Ghunnah / Idgham'    },
  { color: '#9400A8', ar: 'إخفاء',       fr: 'Ikhfa'               },
  { color: '#26BFFD', ar: 'إقلاب',       fr: 'Iqlab'               },
  { color: '#AAAAAA', ar: 'همزة/سكتة',   fr: 'Hamza / Sakta'       },
];

// ============================================================
// المكوّن الرئيسي
// ============================================================
const TajweedCorrection = () => {
  const [selectedSurah, setSelectedSurah] = useState(surahs[0]);
  const [isRecording, setIsRecording]     = useState(false);
  const [loading, setLoading]             = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [tajweedData, setTajweedData]     = useState(null);
  const [tajweedLoading, setTajweedLoading] = useState(false);
  const [tajweedError, setTajweedError]   = useState(null);

  const mediaRecorder = useRef(null);
  const audioChunks   = useRef([]);

  // حقن CSS التجويد مرة واحدة
  useEffect(() => {
    if (!document.getElementById('tajweed-styles')) {
      const style = document.createElement('style');
      style.id = 'tajweed-styles';
      style.textContent = TAJWEED_CSS;
      document.head.appendChild(style);
    }
  }, []);

  // جلب بيانات التجويد عند تغيير السورة
  useEffect(() => {
    const fetchTajweed = async () => {
      setTajweedData(null);
      setTajweedError(null);
      setTajweedLoading(true);

      // نحدد رقم السورة — يمكن توسيعها لاحقاً
      const surahNumberMap = {
        ikhlas: 112,
        fatiha: 1,
        nas: 114,
        falaq: 113,
        kafiroun: 109,
        nasr: 110,
        masad: 111,
        kawthar: 108,
        maun: 107,
        quraysh: 106,
      };

      const surahNum = surahNumberMap[selectedSurah.id] || parseInt(selectedSurah.id);

      if (!surahNum || isNaN(surahNum)) {
        setTajweedLoading(false);
        return;
      }

      try {
        const res = await axios.get(
          `https://api.alquran.cloud/v1/surah/${surahNum}/quran-tajweed`
        );
        if (res.data?.data?.ayahs) {
          setTajweedData(res.data.data.ayahs);
          console.log('AYAH 1 RAW:', JSON.stringify(res.data.data.ayahs[0].text));
  console.log('AYAH 2 RAW:', JSON.stringify(res.data.data.ayahs[1].text));
        }
      } catch (err) {
        console.error('Tajweed API error:', err);
        setTajweedError('تعذّر تحميل بيانات التجويد.');
      } finally {
        setTajweedLoading(false);
      }
    };

    fetchTajweed();
  }, [selectedSurah]);

  // ---- التسجيل الصوتي ----
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      audioChunks.current   = [];

      mediaRecorder.current.ondataavailable = (e) => audioChunks.current.push(e.data);
      mediaRecorder.current.onstop = () => {
        const blob = new Blob(audioChunks.current, { type: 'audio/wav' });
        handleUpload(blob);
      };

      mediaRecorder.current.start();
      setIsRecording(true);
      setAnalysisResult(null);
    } catch {
      alert("L'accès au microphone a été refusé.");
    }
  };

  const stopRecording = () => {
    mediaRecorder.current?.stop();
    setIsRecording(false);
  };

  const handleUpload = async (blob) => {
    setLoading(true);
    const formData = new FormData();
    formData.append('audio', blob, 'recording.wav');
    formData.append('surahKey', selectedSurah.id);

    try {
      const token    = localStorage.getItem('token');
      const response = await axios.post(
        'http://localhost:5000/api/ai/analyze-tajweed',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` } }
      );
      setAnalysisResult(response.data.resultat);
    } catch (error) {
      console.error("Erreur d'analyse:", error);
      alert("Erreur lors de l'analyse. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // Render
  // ============================================================
  return (
    <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
      <div className="max-w-4xl mx-auto">

        <h1 className="text-3xl font-bold text-emerald-800 mb-8 text-center">
          مصحّح التجويد بالذكاء الاصطناعي
        </h1>

        {/* اختيار السورة */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {surahs.map((s) => (
            <button
              key={s.id}
              onClick={() => { setSelectedSurah(s); setAnalysisResult(null); }}
              className={`px-5 py-2 rounded-full font-medium transition-all text-sm ${
                selectedSurah.id === s.id
                  ? 'bg-emerald-600 text-white shadow-lg'
                  : 'bg-white text-emerald-700 border border-emerald-200 hover:bg-emerald-50'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>

        {/* منطقة عرض النص */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-10 mb-8">

          {/* النص القرآني */}
          <div className="text-center mb-8">
            {tajweedLoading && (
              <div className="flex items-center justify-center gap-3 text-emerald-600 py-8">
                <Loader2 className="animate-spin" size={24} />
                <span className="text-sm">جارٍ تحميل أحكام التجويد…</span>
              </div>
            )}

            {tajweedError && (
              <div className="text-red-500 text-sm py-4 flex items-center justify-center gap-2">
                <AlertCircle size={16} />
                {tajweedError}
              </div>
            )}

            {!tajweedLoading && tajweedData && (
              <div
                className="text-3xl leading-[3.5] font-arabic text-gray-800 text-center"
                dir="rtl"
              >
                {/* آيات التجويد — احذف key من الـ span الداخلي */}
        {tajweedData.map((ayah) => (
        <span key={`ayah-${ayah.numberInSurah}`}>
        <span dangerouslySetInnerHTML={{ __html: parseTajweed(ayah.text) }} />
        <span className="text-emerald-500 text-xl mx-1 opacity-70">
        ﴿{ayah.numberInSurah}﴾
        </span>{' '}
        </span>
            ))}
              </div>
            )}

            {!tajweedLoading && !tajweedData && !tajweedError && (
              <p className="text-3xl font-arabic text-gray-800 leading-[3]">
                {selectedSurah.text}
              </p>
            )}
          </div>

          {/* مفتاح الألوان */}
          {tajweedData && (
            <div className="border-t border-gray-100 pt-6 mb-8">
              <div className="flex items-center gap-2 justify-center mb-4">
                <BookOpen size={16} className="text-gray-400" />
                <span className="text-xs text-gray-400 uppercase tracking-widest" dir="ltr">
                  Légende des couleurs
                </span>
              </div>
              <div className="flex flex-wrap justify-center gap-4" dir="ltr">
                {/* مفتاح الألوان — استبدل key={rule.class} بـ key={rule.ar} */}
{tajweedLegend.map((rule) => (
  <div key={rule.ar} className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: rule.color }}
                    />
                    <div className="flex flex-col leading-tight">
                      <span className="text-xs font-bold" style={{ color: rule.color }}>
                        {rule.ar}
                      </span>
                      <span className="text-[10px] text-gray-400 uppercase tracking-tight">
                        {rule.fr}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* زر التسجيل */}
          <div className="flex flex-col items-center gap-4">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              disabled={loading}
              className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
                isRecording
                  ? 'bg-red-500 animate-pulse text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl hover:scale-105'
              } disabled:bg-gray-300 disabled:cursor-not-allowed`}
            >
              {loading
                ? <Loader2 className="animate-spin" size={32} />
                : isRecording
                  ? <Square size={32} />
                  : <Mic size={32} />
              }
            </button>
            <p className="text-sm font-medium text-gray-400" dir="rtl">
              {isRecording
                ? 'جارٍ التسجيل… اضغط للإيقاف'
                : 'اضغط على الميكروفون لبدء التسجيل'}
            </p>
          </div>
        </div>

        {/* نتائج التحليل */}
        {analysisResult && (
          <div className="bg-emerald-50 rounded-2xl p-8 border border-emerald-100" dir="ltr">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Award className="text-emerald-600" size={32} />
                <div>
                  <h3 className="text-xl font-bold text-emerald-900">Score de récitation</h3>
                  <p className="text-emerald-700 text-sm">
                    {analysisResult.feedback || 'Analyse terminée'}
                  </p>
                  {analysisResult.texteReconnu && (
                    <p className="text-gray-500 text-xs mt-1 font-arabic" dir="rtl">
                      النص المعترف به: {analysisResult.texteReconnu}
                    </p>
                  )}
                </div>
              </div>
              <div className="text-5xl font-black text-emerald-600">
                {analysisResult.score}%
              </div>
            </div>

            {analysisResult.errors?.length > 0 && (
              <div className="space-y-3 mt-4">
                <h4 className="font-bold text-gray-700 flex items-center gap-2 text-sm">
                  <AlertCircle size={16} className="text-amber-500" />
                  Points d'amélioration :
                </h4>
                {analysisResult.errors.map((error, idx) => {
                  const word       = typeof error === 'string' ? error : (error.mot || error.word || error.text || JSON.stringify(error));
                  const suggestion = typeof error === 'object' ? (error.suggestion || 'Améliorez la prononciation') : 'Vérifiez cette partie';
                  const type       = typeof error === 'object' ? (error.typeErreur || 'Prononciation') : 'Alerte';
                  return (
                    <div key={idx} className="bg-white p-4 rounded-xl shadow-sm flex justify-between items-center border-l-4 border-amber-400">
                      <div className="flex flex-col gap-1">
                        <span className="font-bold text-gray-800 flex items-center gap-2">
                          Mot : <span className="text-amber-600 font-arabic text-xl" dir="rtl">{word}</span>
                        </span>
                        <p className="text-sm text-gray-500">{suggestion}</p>
                      </div>
                      <span className="text-xs bg-amber-100 text-amber-800 px-3 py-1 rounded-full font-bold">
                        {type}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default TajweedCorrection;