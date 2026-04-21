import React from 'react';
import { Download, Award } from 'lucide-react';
import { SectionHeader, Avatar, Badge } from '../AdminSharedUI';

export default function AdminCertificates({ certificates = [], onDeliverCertificate, onDownloadCertificate }) {
  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <SectionHeader title="Certificats & Attestations" sub={`${certificates.length} certificats générés`} />
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Étudiant</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Cours complété</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Score final</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Date</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-left">Statut</th>
                <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wide text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {certificates.map(cert => (
                <tr key={cert.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={cert.etudiant} color="violet" />
                      <span className="font-bold text-gray-900">{cert.etudiant}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{cert.cours}</td>
                  <td className="px-6 py-4">
                    <span className={`font-bold text-lg ${cert.score >= 80 ? 'text-emerald-700' : 'text-amber-600'}`}>{cert.score}%</span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-xs">{cert.date}</td>
                  <td className="px-6 py-4">
                    <Badge color={cert.delivre ? 'green' : 'amber'}>{cert.delivre ? 'Délivré' : 'En attente'}</Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {cert.delivre
                        ? <button onClick={() => onDownloadCertificate && onDownloadCertificate(cert.id)} className="flex items-center gap-1.5 px-3 py-2 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-xl border border-emerald-100 text-xs font-semibold transition">
                            <Download className="w-3.5 h-3.5" /> Télécharger
                          </button>
                        : <button onClick={() => onDeliverCertificate && onDeliverCertificate(cert.id)} className="flex items-center gap-1.5 px-3 py-2 text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-xl border border-amber-100 text-xs font-semibold transition">
                            <Award className="w-3.5 h-3.5" /> Délivrer
                          </button>
                      }
                    </div>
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
