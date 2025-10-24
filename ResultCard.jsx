'use client';

import { CheckCircle, XCircle, AlertTriangle, Brain, Phone, MapPin, FileText } from 'lucide-react';

const statusStyles = {
  GOOD: {
    label: 'GOOD',
    bg: 'from-emerald-50 via-green-50 to-teal-50',
    icon: <CheckCircle className="text-emerald-600 w-6 h-6" />,
  },
  BAD: {
    label: 'BAD',
    bg: 'from-rose-50 via-red-50 to-pink-50',
    icon: <XCircle className="text-rose-600 w-6 h-6" />,
  },
  UNCLEAR: {
    label: 'NEEDS REVIEW',
    bg: 'from-amber-50 via-yellow-50 to-orange-50',
    icon: <AlertTriangle className="text-amber-600 w-6 h-6" />,
  },
};

export default function ResultCard({ lead }) {
  const status = statusStyles[lead.analysis.verdict] || statusStyles.UNCLEAR;

  return (
    <div className={`rounded-3xl p-10 shadow-2xl bg-gradient-to-br ${status.bg} border-2 border-gray-200 transition hover:-translate-y-1 hover:shadow-3xl`}>
      <div className="flex items-center gap-4 mb-4">
        {status.icon}
        <h3 className="text-2xl font-black text-gray-900">{lead['Company Name']}</h3>
      </div>

      <p className="text-gray-700 mb-4">{lead.analysis.reasoning}</p>

      <span className="inline-block px-4 py-2 rounded-full font-bold text-sm bg-white border text-gray-800">
        {status.label}
      </span>

      {lead['Lead Statement'] && (
        <div className="mt-4 bg-white/80 border border-gray-200 p-4 rounded-xl">
          <p className="text-sm text-gray-600 italic">&quot;{lead['Lead Statement']}&quot;</p>
        </div>
      )}
    </div>
  );
}
