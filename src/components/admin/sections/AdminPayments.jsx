import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Download, RefreshCw, TrendingUp, Clock, CreditCard, Loader2 } from 'lucide-react';
import { SectionHeader, Badge, Avatar } from '../AdminSharedUI';
import { apiPath } from '../../../services/api';

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({ total: 0, totalRevenu: '0.00', enAttente: 0 });
  const [filter, setFilter] = useState('tous'); // 'tous' | 'Payé' | 'En attente' | 'Annulé'

  const fetchPayments = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(apiPath('/payment/history'), {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPayments(data.payments || []);
      setStats({
        total: data.total || 0,
        totalRevenu: data.totalRevenu || '0.00',
        enAttente: data.enAttente || 0
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du chargement des paiements.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPayments(); }, []);

  const filtered = filter === 'tous' ? payments : payments.filter(p => p.statut === filter);

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto space-y-6">

      {/* ── Stats ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-500">Revenus confirmés</p>
            <p className="text-3xl font-extrabold text-emerald-700">{stats.totalRevenu} €</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-amber-100 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Clock className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-500">En attente</p>
            <p className="text-3xl font-extrabold text-amber-600">{stats.enAttente}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <CreditCard className="w-6 h-6 text-gray-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-500">Transactions totales</p>
            <p className="text-3xl font-extrabold text-gray-800">{stats.total}</p>
          </div>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h3 className="font-bold text-gray-900">Paiements & Transactions</h3>
            <p className="text-xs text-gray-400 mt-0.5">Données en temps réel via Stripe</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Filtres */}
            <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
              {['tous', 'Payé', 'En attente', 'Annulé'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    filter === f ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {f === 'tous' ? 'Tous' : f}
                </button>
              ))}
            </div>
            {/* Rafraîchir */}
            <button
              onClick={fetchPayments}
              disabled={loading}
              className="p-2 hover:bg-gray-100 rounded-xl transition text-gray-500"
              title="Rafraîchir"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            <p className="text-sm">Chargement depuis Stripe...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-16 gap-2">
            <p className="text-red-500 font-semibold">{error}</p>
            <button onClick={fetchPayments} className="text-sm text-emerald-600 underline">Réessayer</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-2 text-gray-400">
            <CreditCard className="w-10 h-10 opacity-30" />
            <p className="font-medium">Aucun paiement trouvé</p>
          </div>
        ) : (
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
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-right">ID Stripe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={p.etudiant} size="sm" />
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">{p.etudiant}</p>
                          {p.email && <p className="text-xs text-gray-400">{p.email}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 max-w-xs">
                      <p className="truncate">{p.cours}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-gray-900">{p.montant.toFixed(2)} {p.devise}</span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      <div className="flex items-center gap-1">
                        <CreditCard className="w-3.5 h-3.5 text-gray-400" />
                        {p.methode}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-xs whitespace-nowrap">{p.date}</td>
                    <td className="px-6 py-4">
                      <Badge color={
                        p.statut === 'Payé' ? 'green' :
                        p.statut === 'En attente' ? 'amber' : 'red'
                      }>
                        {p.statut}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-xs text-gray-300 font-mono">{p.id.slice(0, 16)}...</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
