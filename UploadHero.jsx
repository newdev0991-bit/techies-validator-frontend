'use client';

export default function UploadHero({ onFileChange }) {
  return (
    <div className="bg-white/90 backdrop-blur-lg border-4 border-dashed border-indigo-300 rounded-3xl p-16 shadow-2xl hover:shadow-3xl hover:scale-[1.02] transition-all duration-300 text-center">
      <h1 className="text-4xl font-black text-gray-900 mb-4">Upload Your CSV File</h1>
      <p className="text-gray-600 text-lg mb-8">Let AI analyze your leads with business insight</p>

      <label className="cursor-pointer inline-flex items-center gap-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-4 rounded-2xl font-bold shadow-lg transition-all duration-300 hover:scale-105">
        📁 Choose File
        <input type="file" accept=".csv" className="hidden" onChange={onFileChange} />
      </label>
    </div>
  );
}
