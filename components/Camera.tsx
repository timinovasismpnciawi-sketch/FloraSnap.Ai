
import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Camera, RefreshCw, Smartphone, Image as ImageIcon } from 'lucide-react';

interface CameraProps {
  onCapture: (base64: string) => void;
  isAnalyzing: boolean;
}

const CameraComponent: React.FC<CameraProps> = ({ onCapture, isAnalyzing }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');

  const startCamera = useCallback(async () => {
    try {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode }
      });
      setStream(newStream);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
      setError(null);
    } catch (err) {
      setError('Kamera tidak dapat diakses. Pastikan izin sudah diberikan ya!');
    }
  }, [facingMode]);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [startCamera]);

  const capture = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        onCapture(dataUrl);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onCapture(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  return (
    <div className="relative w-full max-w-md mx-auto aspect-[3/4] rounded-3xl overflow-hidden bg-black shadow-2xl border-4 border-white">
      {error ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white bg-gray-900">
          <Smartphone className="w-16 h-16 mb-4 text-red-400" />
          <p className="text-lg font-medium">{error}</p>
          <button 
            onClick={startCamera}
            className="mt-6 px-6 py-2 bg-green-500 hover:bg-green-600 rounded-full transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      ) : (
        <>
          <video 
            ref={videoRef}
            autoPlay 
            playsInline 
            className="w-full h-full object-cover"
          />
          <canvas ref={canvasRef} className="hidden" />
          
          <div className="absolute bottom-6 left-0 right-0 flex items-center justify-evenly px-4">
            <label className="p-4 bg-white/20 backdrop-blur-md rounded-full text-white cursor-pointer hover:bg-white/30 transition-all border border-white/30">
              <ImageIcon className="w-6 h-6" />
              <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
            </label>

            <button
              onClick={capture}
              disabled={isAnalyzing}
              className={`p-6 rounded-full transition-all border-8 border-white/20 ${
                isAnalyzing ? 'bg-gray-400 scale-90' : 'bg-white hover:scale-105 active:scale-95 shadow-lg'
              }`}
            >
              <div className={`w-10 h-10 rounded-full border-4 ${isAnalyzing ? 'border-gray-500 animate-pulse' : 'border-green-500'}`} />
            </button>

            <button
              onClick={toggleCamera}
              className="p-4 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition-all border border-white/30"
            >
              <RefreshCw className="w-6 h-6" />
            </button>
          </div>
          
          {isAnalyzing && (
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center text-white p-6">
              <div className="w-16 h-16 border-4 border-green-400 border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-xl font-bold animate-pulse">Prepping for result... ✨</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CameraComponent;
