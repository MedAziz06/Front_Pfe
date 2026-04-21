import React, { useState } from 'react';
import { Plus, Award, Pencil, BarChart2, X } from 'lucide-react';
import { SectionHeader } from '../AdminSharedUI';

export default function AdminQuizzes({ quizzes = [], courses = [], onAddQuiz }) {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <SectionHeader 
          title="Quiz & Évaluations" 
          sub={`${quizzes.length} quiz actifs`} 
          action={() => setShowModal(true)} 
          actionLabel="Nouveau Quiz" 
          actionIcon={Plus} 
        />
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Quiz</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Cours lié</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Questions</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Tentatives</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Taux réussite</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Durée</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {quizzes.map(q => (
                <tr key={q.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                        <Award className="w-4 h-4 text-amber-600" />
                      </div>
                      <span className="font-bold text-gray-900">{q.titre}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-xs">{q.cours}</td>
                  <td className="px-6 py-4 font-semibold text-gray-700">{q.questions} Qst.</td>
                  <td className="px-6 py-4 text-gray-600">{q.tentatives}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${q.reussite >= 70 ? 'bg-emerald-500' : q.reussite >= 50 ? 'bg-amber-500' : 'bg-red-400'}`} style={{ width: `${q.reussite}%` }} />
                      </div>
                      <span className="text-xs font-bold text-gray-700">{q.reussite}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-xs">{q.duree}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-xl border border-gray-100"><Pencil className="w-4 h-4" /></button>
                      <button className="p-2 text-sky-600 hover:bg-sky-50 rounded-xl border border-sky-100"><BarChart2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Nouveau Quiz</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-xl"><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="p-6 space-y-4">
              <label className="block"><span className="text-sm font-semibold text-gray-700">Titre du quiz</span>
                <input className="mt-1.5 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none" placeholder="Ex: Quiz Tajwid — Makharej" /></label>
              <label className="block"><span className="text-sm font-semibold text-gray-700">Cours associé</span>
                <select className="mt-1.5 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none">
                  {courses.map(c => <option key={c.id}>{c.titre}</option>)}
                </select></label>
              <div className="grid grid-cols-2 gap-4">
                <label className="block"><span className="text-sm font-semibold text-gray-700">Nb. questions</span>
                  <input type="number" min="1" defaultValue={10} className="mt-1.5 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none" /></label>
                <label className="block"><span className="text-sm font-semibold text-gray-700">Durée (min)</span>
                  <input type="number" min="5" defaultValue={20} className="mt-1.5 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none" /></label>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button onClick={() => setShowModal(false)} className="px-5 py-2.5 rounded-xl border border-gray-200 font-semibold text-gray-600 hover:bg-gray-50">Annuler</button>
                <button onClick={() => {
                  if (onAddQuiz) onAddQuiz({});
                  setShowModal(false);
                }} className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold">Créer</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
