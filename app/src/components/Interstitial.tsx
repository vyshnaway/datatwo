
import React, { useState, useEffect } from 'react';
import { Loader2, X } from 'lucide-react';

interface InterstitialProps {
  isOpen: boolean;
  onComplete: () => void;
  onCancel: () => void;
}

const Interstitial: React.FC<InterstitialProps> = ({ isOpen, onComplete, onCancel }) => {
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (!isOpen) {
      setCountdown(5);
      return;
    }

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, onComplete]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-white p-8 rounded-2xl shadow-2xl">
        <button 
          onClick={onCancel}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
        >
          <X size={20} />
        </button>

        <div className="text-center">
          <div className="mb-6 flex justify-center">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center animate-pulse">
              <Loader2 className="animate-spin" size={32} />
            </div>
          </div>
          
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Preparing your PDF</h2>
          <p className="text-slate-600 mb-8">
            Your high-quality document will be ready in <span className="font-bold text-blue-600">{countdown}s</span>...
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 mb-8">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Sponsorship</p>
            <div className="aspect-video bg-slate-200 rounded-lg flex items-center justify-center">
              <span className="text-slate-400 font-medium">Partner Announcement</span>
            </div>
            <p className="mt-3 text-sm text-slate-500 italic">"Upgrade to Dexto Pro for a 1,000,000 character allowance and ad-free experience."</p>
          </div>

          <p className="text-xs text-slate-400">
            Dexto.press provides high-quality PDF conversion for free. 
            Ads help us maintain zero-cost servers for you.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Interstitial;
