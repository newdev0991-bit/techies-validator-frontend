'use client';

import { Loader2 } from 'lucide-react';

export default function AnalysisLoader({ progress, current }) {
  return (
    <div className="bg-white/80 border-2 border-blue-200 rounded-3xl p-10 shadow-xl text-center">
      <div className="flex justify-center items-center gap-4 mb-4">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
        <p className="text-xl font-bold text-indigo-700">{current || 'Analyzing leads with AI...'}</p>
      </div>

      <div className="w-full bg-gray-100 h-4 rounded-full overflow-hidden shadow-inner mb-2">
        <div
          className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-sm font-medium text-indigo-600">{progress.toFixed(1)}% complete</p>
    </div>
  );
}
