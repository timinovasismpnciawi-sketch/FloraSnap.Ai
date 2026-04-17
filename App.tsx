
import React, { useState } from 'react';
import CameraComponent from './components/Camera';
import PlantDetails from './components/PlantDetails';
import { AppState } from './types';
import { analyzePlantImage } from './services/geminiService';
// Added FileText to imports
import { Leaf, Sparkles, AlertCircle, FileText } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    isAnalyzing: false,
    result: null,
    error: null,
    capturedImage: null,
  });

  const handleCapture = async (base64: string) => {
    setState(prev => ({ ...prev, isAnalyzing: true, error: null, capturedImage: base64 }));
    
    try {
      const result = await analyzePlantImage(base64);
      setState(prev => ({ ...prev, isAnalyzing: false, result }));
    } catch (err) {
      console.error(err);
      setState(prev => ({ 
        ...prev, 
        isAnalyzing: false, 
        error: 'Aduh, gagal identifikasi nih! Coba pastiin fotonya terang dan jelas ya Bestie. ✨' 
      }));
    }
  };

  const handleReset = () => {
    setState({
      isAnalyzing: false,
      result: null,
      error: null,
      capturedImage: null,
    });
  };

  const showSkeleton = state.isAnalyzing && state.capturedImage;

  return (
    <div className="min-h-screen bg-[#f0fdf4] selection:bg-green-200">
      {/* Header */}
      <nav className="sticky top-0 z-50 glass-effect border-b border-green-100 px-6 py-4 mb-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 group cursor-pointer" onClick={handleReset}>
            <div className="bg-green-600 p-2.5 rounded-2xl group-hover:rotate-12 transition-all shadow-lg shadow-green-200">
              <Leaf className="text-white w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black text-green-900 tracking-tighter">
              FloraSnap<span className="text-green-500">.AI</span>
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-4">
            <span className="text-xs font-black text-green-700 bg-green-100 px-4 py-2 rounded-full border border-green-200 uppercase tracking-widest shadow-sm">
              RidNov Labs
            </span>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6">
        {!state.result && !state.isAnalyzing && (
          <div className="text-center mb-16 animate-in fade-in zoom-in duration-700">
            <div className="inline-block px-4 py-1.5 bg-green-100 text-green-700 rounded-full text-xs font-black tracking-[0.2em] uppercase mb-6 shadow-sm border border-green-200">
              Smart Botanical Assistant
            </div>
            <h2 className="text-5xl md:text-7xl font-black text-gray-900 mb-6 leading-[1.1] tracking-tight">
              Kenali Tanamanmu <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600">
                Lewat Lensa AI
              </span>
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-xl mb-10 font-bold leading-relaxed opacity-80">
              Udah bukan jamannya bingung bedain <span className="text-blue-600 underline decoration-blue-200 decoration-4 underline-offset-4">Monokotil</span> atau <span className="text-emerald-600 underline decoration-emerald-200 decoration-4 underline-offset-4">Dikotil</span>. Cek sekarang, dapet report PDF lagi! 🚀
            </p>
          </div>
        )}

        {state.error && (
          <div className="max-w-md mx-auto mb-10 p-6 bg-red-50 border-2 border-red-100 rounded-[2.5rem] flex items-start gap-4 text-red-700 shadow-xl shadow-red-100 animate-in slide-in-from-top-4 duration-500">
            <div className="bg-red-100 p-2 rounded-xl">
               <AlertCircle className="w-6 h-6 shrink-0" />
            </div>
            <p className="font-black text-lg leading-snug pt-1">{state.error}</p>
          </div>
        )}

        <div className="flex flex-col items-center justify-center">
          {showSkeleton ? (
            <PlantDetails 
              loading={true}
              image={state.capturedImage || ''} 
              onReset={handleReset} 
            />
          ) : !state.result ? (
            <div className="w-full">
              <CameraComponent onCapture={handleCapture} isAnalyzing={state.isAnalyzing} />
              
              {!state.isAnalyzing && (
                <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto mb-20">
                   <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-green-900/5 border border-green-50 hover:-translate-y-2 transition-all duration-500">
                     <div className="bg-blue-100 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
                       <Sparkles className="text-blue-600 w-8 h-8" />
                     </div>
                     <h3 className="font-black text-gray-900 text-xl mb-3">Gen Z Style</h3>
                     <p className="text-gray-500 font-bold leading-relaxed">Penjelasan biologi pake bahasa tongkrongan yang asik, no cap!</p>
                   </div>
                   <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-green-900/5 border border-green-50 hover:-translate-y-2 transition-all duration-500">
                     <div className="bg-green-100 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
                       <Leaf className="text-green-600 w-8 h-8" />
                     </div>
                     <h3 className="font-black text-gray-900 text-xl mb-3">Expert Report</h3>
                     <p className="text-gray-500 font-bold leading-relaxed">Detail morfologi lengkap dari akar sampe biji tanaman.</p>
                   </div>
                   <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-green-900/5 border border-green-50 hover:-translate-y-2 transition-all duration-500">
                     <div className="bg-yellow-100 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
                       <FileText className="text-yellow-600 w-8 h-8" />
                     </div>
                     <h3 className="font-black text-gray-900 text-xl mb-3">PDF Export</h3>
                     <p className="text-gray-500 font-bold leading-relaxed">Simpan hasil scan jadi PDF keren buat tugas atau koleksi.</p>
                   </div>
                </div>
              )}
            </div>
          ) : (
            <PlantDetails 
              info={state.result} 
              image={state.capturedImage || ''} 
              onReset={handleReset} 
            />
          )}
        </div>
      </main>

      <footer className="mt-20 py-16 bg-white border-t border-green-50 text-center">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col items-center gap-6">
            <div className="bg-green-600 p-3 rounded-2xl shadow-xl shadow-green-200">
              <Leaf className="text-white w-6 h-6" />
            </div>
            <h4 className="text-2xl font-black text-gray-900 tracking-tighter">
              FloraSnap<span className="text-green-500">.AI</span>
            </h4>
            <p className="text-gray-400 font-black tracking-widest uppercase text-[10px] max-w-xs">
              Powered by advanced Gemini AI & Designed for Gen Z Botanists
            </p>
            <div className="h-1 w-12 bg-green-100 rounded-full" />
            <div className="flex flex-col gap-2">
              <p className="text-gray-800 font-black text-sm tracking-tight">
                RidNov Labs
              </p>
              <p className="text-gray-400 text-[9px] font-bold uppercase tracking-[0.3em]">
                Innovation • Education • Sustainability
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
