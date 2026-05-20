import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, BookOpen } from 'lucide-react';

export default function FlashcardPlayer({ cartes = [] }) {
  const [index, setIndex]     = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [seen, setSeen]       = useState(new Set());

  if (!cartes.length) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-400 gap-3">
        <BookOpen size={40} />
        <p className="text-sm font-medium">Aucune flashcard disponible pour cette leçon.</p>
      </div>
    );
  }

  const carte = cartes[index];
  const total = cartes.length;

  const goTo = (newIndex) => {
    setSeen(prev => new Set([...prev, index]));
    setFlipped(false);
    setTimeout(() => setIndex(newIndex), 150);
  };

  const prev = () => { if (index > 0) goTo(index - 1); };
  const next = () => { if (index < total - 1) goTo(index + 1); };

  const restart = () => {
    setSeen(new Set());
    setFlipped(false);
    setIndex(0);
  };

  const progressPct = Math.round(((seen.size) / total) * 100);

  return (
    <div className="flex flex-col items-center gap-6 py-4 select-none">

      {/* Barre de progression */}
      <div className="w-full max-w-lg">
        <div className="flex justify-between text-xs text-gray-500 mb-1.5 font-medium">
          <span>{seen.size} / {total} vues</span>
          <span>{progressPct}%</span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Carte flip */}
      <div
        className="w-full max-w-lg cursor-pointer"
        style={{ perspective: '1000px' }}
        onClick={() => setFlipped(f => !f)}
      >
        <div
          className="relative w-full transition-transform duration-500"
          style={{
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            minHeight: '220px'
          }}
        >
          {/* Face avant — Question */}
          <div
            className="absolute inset-0 rounded-2xl border border-emerald-200 bg-gradient-to-br from-white to-emerald-50 shadow-md flex flex-col items-center justify-center p-8 gap-3"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500 bg-emerald-100 px-3 py-1 rounded-full">
              Question {index + 1} / {total}
            </span>
            <p className="text-center text-gray-800 font-semibold text-base leading-relaxed">
              {carte.question}
            </p>
            <p className="text-xs text-gray-400 mt-2">Cliquez pour voir la réponse</p>
          </div>

          {/* Face arrière — Réponse */}
          <div
            className="absolute inset-0 rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 to-emerald-100 shadow-md flex flex-col items-center justify-center p-8 gap-3"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          >
            <span className="text-[10px] font-bold uppercase tracking-widest text-teal-600 bg-teal-100 px-3 py-1 rounded-full">
              Réponse
            </span>
            <p className="text-center text-gray-800 text-base leading-relaxed">
              {carte.reponse}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center gap-4">
        <button
          onClick={prev}
          disabled={index === 0}
          className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-emerald-400 hover:text-emerald-600 disabled:opacity-30 disabled:cursor-not-allowed transition"
        >
          <ChevronLeft size={20} />
        </button>

        {/* Dots */}
        <div className="flex gap-1.5">
          {cartes.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={`rounded-full transition-all duration-300 ${
                i === index
                  ? 'w-6 h-2.5 bg-emerald-500'
                  : seen.has(i)
                  ? 'w-2.5 h-2.5 bg-emerald-200'
                  : 'w-2.5 h-2.5 bg-gray-200'
              }`}
            />
          ))}
        </div>

        <button
          onClick={next}
          disabled={index === total - 1}
          className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-emerald-400 hover:text-emerald-600 disabled:opacity-30 disabled:cursor-not-allowed transition"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Recommencer */}
      {seen.size === total && (
        <button
          onClick={restart}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition"
        >
          <RotateCcw size={15} /> Recommencer
        </button>
      )}
    </div>
  );
}