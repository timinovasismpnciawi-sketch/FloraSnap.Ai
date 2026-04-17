
import React, { useRef, useState } from 'react';
import { PlantInfo, PlantType } from '../types';
import { CheckCircle, Info, Sparkles, Leaf, Sprout, Droplets, ArrowLeft, FileText } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface PlantDetailsProps {
  info?: PlantInfo | null;
  image: string;
  onReset: () => void;
  loading?: boolean;
}

const PlantDetails: React.FC<PlantDetailsProps> = ({ info, image, onReset, loading = false }) => {
  const isMonocot = info?.type === PlantType.MONOCOT;
  const cardRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const handleDownloadPDF = async () => {
    if (!cardRef.current || isExporting) return;
    
    setIsExporting(true);
    try {
      const element = cardRef.current;
      
      // Menggunakan html2canvas dengan opsi yang lebih robust untuk menangkap seluruh area
      const canvas = await html2canvas(element, {
        scale: 2, // 2x sudah cukup untuk kualitas cetak tanpa membuat file terlalu raksasa
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: '#ffffff',
        // Memastikan menangkap seluruh tinggi elemen meskipun di luar viewport
        width: element.offsetWidth,
        height: element.scrollHeight,
        windowWidth: element.offsetWidth,
        windowHeight: element.scrollHeight,
        scrollX: 0,
        scrollY: 0,
        onclone: (clonedDoc) => {
          // Opsional: Pastikan elemen yang dikloning tidak memiliki animasi yang sedang berjalan
          const clonedElement = clonedDoc.getElementById('report-container');
          if (clonedElement) {
            clonedElement.style.transform = 'none';
          }
        }
      });
      
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;
      
      // Jika hasil scan lebih panjang dari satu halaman A4, kita bisa membaginya atau menskalakannya
      // Di sini kita skalakan agar pas di satu halaman jika tidak terlalu panjang, 
      // atau biarkan berlanjut (untuk kesederhanaan kita buat pas di lebar A4)
      
      let position = 0;
      let heightLeft = imgHeight;

      // Logika untuk menangani konten yang sangat panjang (multi-page)
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }
      
      const fileName = `FloraSnap_${info?.name.replace(/\s+/g, '_') || 'Result'}.pdf`;
      pdf.save(fileName);
    } catch (error) {
      console.error('Gagal membuat PDF:', error);
      alert('Gagal membuat PDF. Coba lagi ya Bestie!');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 px-2">
        <button 
          onClick={onReset}
          disabled={loading || isExporting}
          className={`flex items-center gap-2 text-green-700 font-bold transition-all bg-green-100/80 backdrop-blur-sm hover:bg-green-200 px-5 py-2.5 rounded-full shadow-sm active:scale-95 ${loading || isExporting ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <ArrowLeft className="w-5 h-5" />
          {loading ? 'Sabar ya Bestie...' : 'Snap Lagi'}
        </button>

        {!loading && info && (
          <button 
            onClick={handleDownloadPDF}
            disabled={isExporting}
            className={`flex items-center gap-2 text-white font-extrabold transition-all bg-gradient-to-r from-green-600 to-emerald-700 px-6 py-2.5 rounded-full shadow-lg hover:shadow-green-200/50 active:scale-95 ${isExporting ? 'opacity-70 cursor-wait' : ''}`}
          >
            {isExporting ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <FileText className="w-5 h-5" />
            )}
            {isExporting ? 'Merapikan...' : 'Simpan PDF 📄'}
          </button>
        )}
      </div>

      <div id="report-container" ref={cardRef} className="bg-white rounded-[2.5rem] overflow-hidden shadow-2xl border border-green-50 flex flex-col">
        {/* Konten Utama */}
        <div className="relative h-72 sm:h-96 w-full overflow-hidden shrink-0">
          <img 
            src={image} 
            alt="Captured Plant" 
            crossOrigin="anonymous"
            className={`w-full h-full object-cover transition-all duration-1000 ${loading ? 'scale-110 blur-md grayscale-[0.3]' : 'scale-100 blur-0 grayscale-0'}`} 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          
          <div className="absolute bottom-8 left-8 right-8 text-white">
            {loading ? (
              <div className="space-y-4">
                <div className="h-12 w-64 bg-white/30 rounded-xl shimmer" />
                <div className="h-5 w-40 bg-white/20 rounded-lg shimmer" />
              </div>
            ) : info && (
              <>
                <div className="flex items-center gap-3 mb-2">
                   <h1 className="text-4xl font-black tracking-tight flex items-center gap-2 drop-shadow-lg">
                    {info.name}
                  </h1>
                  <Sparkles className="w-7 h-7 text-yellow-400 animate-pulse" />
                </div>
                <p className="italic text-xl text-green-300 font-medium opacity-90 drop-shadow-md">{info.scientificName}</p>
              </>
            )}
          </div>
        </div>

        <div className="p-8 sm:p-10 flex-grow">
          <div className="flex flex-wrap gap-4 mb-10">
            {!loading && info && (
              <>
                <div className={`px-8 py-3 rounded-2xl font-black text-white shadow-xl flex items-center gap-3 ${
                  isMonocot ? 'bg-gradient-to-br from-blue-500 to-indigo-700' : 'bg-gradient-to-br from-emerald-500 to-teal-700'
                }`}>
                  <CheckCircle className="w-6 h-6" />
                  <span className="text-lg uppercase tracking-wider">{info.type}</span>
                </div>
                <div className="px-8 py-3 rounded-2xl font-black bg-yellow-400 text-yellow-900 shadow-xl flex items-center gap-3">
                  <Sparkles className="w-6 h-6" />
                  <span className="text-lg">{(info.confidence * 100).toFixed(0)}% LEGIT</span>
                </div>
              </>
            )}
          </div>

          <div className="mb-12 bg-gradient-to-r from-green-50 to-emerald-50 p-8 rounded-[2rem] border-l-8 border-green-500 shadow-sm relative">
            {!loading && info && (
              <>
                <div className="absolute -top-4 -left-4 bg-green-500 text-white p-2 rounded-xl shadow-lg">
                  <Leaf className="w-5 h-5" />
                </div>
                <p className="text-xl text-green-900 leading-relaxed font-bold italic opacity-90">
                  "{info.summary}"
                </p>
              </>
            )}
          </div>

          <h3 className="text-3xl font-black text-gray-900 mb-8 flex items-center gap-3">
            <div className="bg-green-100 p-2.5 rounded-2xl">
              <Info className="w-7 h-7 text-green-600" />
            </div>
            Vibe Check
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <DetailCard 
              loading={loading}
              icon={<Leaf className="text-green-600" />} 
              title="Daun & Batang" 
              text={info?.explanation.leaves || ''} 
              color="bg-green-50/70"
              borderColor="border-green-200"
            />
            <DetailCard 
              loading={loading}
              icon={<Sprout className="text-amber-700" />} 
              title="Sistem Akar" 
              text={info?.explanation.roots || ''} 
              color="bg-amber-50/70"
              borderColor="border-amber-200"
            />
            <DetailCard 
              loading={loading}
              icon={<Droplets className="text-blue-600" />} 
              title="Morfologi" 
              text={info?.explanation.morphology || ''} 
              color="bg-blue-50/70"
              borderColor="border-blue-200"
            />
            <DetailCard 
              loading={loading}
              icon={<Sparkles className="text-purple-600" />} 
              title="Biji & Bunga" 
              text={info?.explanation.seeds || ''} 
              color="bg-purple-50/70"
              borderColor="border-purple-200"
            />
          </div>

          {!loading && info && (
            <div className={`p-10 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group mb-12 bg-gradient-to-br from-indigo-600 via-purple-700 to-pink-600`}>
              <div className="absolute -right-12 -bottom-12 opacity-20 transform group-hover:scale-125 transition-all duration-1000">
                <Sparkles className="w-64 h-64" />
              </div>
              <h4 className="text-2xl font-black mb-4 uppercase tracking-widest flex items-center gap-3">
                Fun Fact No Cap! 🧢
              </h4>
              <p className="text-xl leading-relaxed font-bold opacity-90 relative z-10">
                {info.explanation.funFact}
              </p>
            </div>
          )}
          
          {/* Footer Branding yang masuk dalam Capture */}
          <div className="mt-auto pt-8 border-t-2 border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
               <div className="bg-black text-white px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter">Verified AI</div>
               <span className="text-[11px] text-gray-400 font-black uppercase tracking-[0.2em]">FloraSnap Identification Report</span>
            </div>
            <div className="text-right flex flex-col items-center sm:items-end">
               <span className="text-[14px] text-gray-900 font-black tracking-tight mb-1">RidNov Labs</span>
               <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Digital Botanical Archive • {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const DetailCard: React.FC<{ icon: React.ReactNode, title: string, text: string, color: string, borderColor: string, loading?: boolean }> = ({ icon, title, text, color, borderColor, loading }) => (
  <div className={`${color} p-8 rounded-3xl border ${borderColor} shadow-sm min-h-[160px]`}>
    <div className="flex items-center gap-4 mb-4">
      <div className="p-3 bg-white rounded-2xl shadow-md transform rotate-3">
        {icon}
      </div>
      <h5 className="font-black text-gray-900 text-lg uppercase tracking-tight">{title}</h5>
    </div>
    {loading ? (
      <div className="space-y-3">
        <div className="h-4 w-full bg-black/5 rounded-md shimmer" />
        <div className="h-4 w-full bg-black/5 rounded-md shimmer" />
      </div>
    ) : (
      <p className="text-gray-700 text-md leading-relaxed font-bold opacity-80">{text}</p>
    )}
  </div>
);

export default PlantDetails;
