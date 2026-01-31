
import React from 'react';
import { 
  Zap, ArrowRight, Layout, Cpu, Printer, Monitor, FileText, CheckCircle, Upload
} from 'lucide-react';

interface HomeViewProps {
  onStart: () => void;
  onGuide: () => void;
  onImport: () => void;
}

const HomeView: React.FC<HomeViewProps> = ({ onStart, onGuide, onImport }) => {
  return (
    <main className="flex flex-col items-center w-full min-h-screen bg-background text-foreground selection:bg-brand/20">
      
      {/* HERO SECTION */}
      <header className="w-full flex flex-col items-center pt-32 pb-24 px-6 relative overflow-hidden">
        {/* Subtle Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(218,119,86,0.05),transparent_50%)] pointer-events-none" />
        
        <div className="max-w-4xl mx-auto text-center relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">

          <h1 className="italic text-5xl md:text-7xl font-serif font-medium tracking-tight mb-8 leading-[1.05] text-foreground">
            From Markdown to <br/>
            <span className="relative inline-block">
                Print-Ready PDFs
                <svg className="absolute w-full h-3 -bottom-1 left-0 text-brand/30" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M0 5 Q 50 10 100 5 L 100 8 Q 50 13 0 8 Z" fill="currentColor"/>
                </svg>
            </span>.
          </h1>

          <p className="text-xl md:text-2xl text-slate-500 mb-12 max-w-2xl mx-auto leading-relaxed font-light">
            Dexto is an elegant studio for transforming raw text into professional, print-ready documents with minimal friction.
          </p>

          <div className="flex flex-col md:flex-row items-center justify-center gap-4">
            <button 
                onClick={onImport} 
                aria-label="Upload Markdown file"
                className="h-14 px-8 bg-brand text-white rounded-full font-medium text-sm hover:bg-black hover:scale-105 transition-all shadow-xl shadow-brand/20 flex items-center gap-2 group"
            >
              <Upload size={18} className="group-hover:-translate-y-0.5 transition-transform" /> Upload Markdown
            </button>
            <button 
                onClick={onGuide} 
                aria-label="Open the interactive guide"
                className="h-14 px-8 bg-white border border-border text-foreground rounded-full font-medium text-sm hover:bg-sidebar transition-all flex items-center gap-2 shadow-sm"
            >
              <FileText size={16} className="text-brand" /> Interactive Guide
            </button>
          </div>
          
          <button onClick={onStart} className="mt-6 text-slate-400 hover:text-brand text-xs font-semibold uppercase tracking-widest border-b border-transparent hover:border-brand transition-all pb-0.5">
            Or start from scratch
          </button>
        </div>
      </header>

      {/* FEATURE GRID */}
      <section className="w-full max-w-6xl mx-auto px-6 py-20 border-t border-border/50" aria-label="Features">
        <div className="grid md:grid-cols-3 gap-12">
          {[
            {
              icon: Layout,
              title: "Refined Aesthetics",
              description: "Choose from carefully curated typography and layout engines designed for readability and elegance."
            },
            {
              icon: Zap,
              title: "Instant Preview",
              description: "Experience zero-latency rendering. Your document takes shape on the right as you type on the left."
            },
            {
              icon: Printer,
              title: "High-Fidelity Export",
              description: "Generate vector-perfect PDFs, clean HTML, or structured JSON output ready for any distribution channel."
            }
          ].map((feature, index) => (
            <div key={index} className="p-8 rounded-2xl bg-white border border-border shadow-soft-sm hover:shadow-soft-xl transition-shadow duration-300">
              <div className="w-12 h-12 bg-sidebar rounded-2xl flex items-center border justify-center mb-6 text-brand" aria-hidden="true">
                <feature.icon size={24} strokeWidth={1.5} />
              </div>
              <h3 className="text-lg font-serif font-bold text-foreground mb-3">{feature.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="w-full border-t border-border mt-auto py-12 px-6">
        <div className="font-bold font-serif max-w-6xl mx-auto flex justify-between text-foreground items-center text-xs font-medium tracking-widest">
          <span>Dexto</span>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </footer>

    </main>
  );
};

export default HomeView;
