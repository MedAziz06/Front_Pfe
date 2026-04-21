import React from 'react';
import { Download } from 'lucide-react';
import { SectionHeader, Badge, Avatar } from '../AdminSharedUI';

export default function AdminPayments({ payments = [], onDownloadReceipt }) {
  const total = payments.filter(p => p.statut === 'Payé').reduce((s, p) => s + p.montant, 0);
  const enAttente = payments.filter(p => p.statut === 'En attente').length;

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-sm">
          <p className="text-sm font-semibold text-gray-500">Revenus confirmés</p>
          <p className="text-3xl font-extrabold text-emerald-700 mt-1">{total} DT</p>
        </div>
        <div className="bg-white rounded-2xl border border-amber-100 p-5 shadow-sm">
          <p className="text-sm font-semibold text-gray-500">En attente</p>
          <p className="text-3xl font-extrabold text-amber-600 mt-1">{enAttente} paiement{enAttente > 1 ? 's' : ''}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <p className="text-sm font-semibold text-gray-500">Transactions totales</p>
          <p className="text-3xl font-extrabold text-gray-800 mt-1">{payments.length}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <SectionHeader title="Paiements & Transactions" sub="Historique complet" />
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Étudiant</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Cours</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Montant</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Méthode</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Date</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Statut</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-right">Reçu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {payments.map(p => (
                <tr key={p.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={p.etudiant} size="sm" />
                      <span className="font-semibold text-gray-900">{p.etudiant}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600 truncate max-w-xs">{p.cours}</td>
                  <td className="px-6 py-4">
                    {p.montant === 0
                      ? <Badge color="green">Gratuit</Badge>
                      : <span className="font-bold text-gray-900">{p.montant} DT</span>
                    }
                  </td>
                  <td className="px-6 py-4 text-gray-500">{p.methode}</td>
                  <td className="px-6 py-4 text-gray-500 text-xs">{p.date}</td>
                  <td className="px-6 py-4">
                    <Badge color={p.statut === 'Payé' ? 'green' : p.statut === 'En attente' ? 'amber' : 'blue'}>
                      {p.statut}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {p.statut === 'Payé' && (
                      <button onClick={() => onDownloadReceipt && onDownloadReceipt(p.id)} className="p-2 text-gray-500 hover:bg-gray-100 rounded-xl transition">
                        <Download className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
