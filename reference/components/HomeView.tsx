
import React from 'react';
import { 
  Zap, ArrowRight, Layout, Sparkles, FileText, Cpu, Palette, Monitor, Printer 
} from 'lucide-react';

interface HomeViewProps {
  onStart: () => void;
  onGuide: () => void;
}

const HomeView: React.FC<HomeViewProps> = ({ onStart, onGuide }) => {
  return (
    <article className="flex flex-col items-center">
      {/* HERO SECTION */}
      <header className="w-full bg-[#0e1217] text-white pt-24 pb-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,#3b82f633,transparent_60%)] pointer-events-none" />
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 text-blue-400 font-black text-[10px] uppercase tracking-[0.2em] mb-10 border border-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.15)]">
            <Zap size={14} className="animate-pulse" /> Fast & Professional Document Forge
          </div>
          <h1 className="text-6xl md:text-[6.5rem] font-black tracking-tighter mb-8 leading-[0.85] uppercase">
            Markdown into <br/><span className="text-blue-500 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-blue-600">Pure Production.</span>
          </h1>
          <p className="text-xl md:text-2xl text-slate-300 mb-14 max-w-4xl mx-auto leading-relaxed font-medium">
            Dexto is the ultimate environment for turning raw ideas into beautiful, 
            <span className="text-white font-black underline decoration-blue-500/50 underline-offset-4"> print-ready documents in seconds.</span>
          </p>
          <div className="flex flex-col md:flex-row items-center justify-center gap-5">
            <button onClick={onStart} className="w-full md:w-auto px-12 py-6 bg-blue-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-blue-500 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_20px_40px_rgba(59,130,246,0.3)] flex items-center justify-center gap-3 group">
              Start Building <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button onClick={onGuide} className="w-full md:w-auto px-12 py-6 bg-white/5 border border-white/10 text-slate-300 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-white/10 transition-all flex items-center justify-center gap-2">
              Interactive Tutorial
            </button>
          </div>
        </div>
      </header>

      {/* VALUE PILLARS */}
      <section className="w-full py-24 bg-white border-y border-slate-200 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-16">
          <div className="space-y-6">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-inner">
              <Layout size={32} />
            </div>
            <h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900 leading-none">Curation <br/>Focused.</h3>
            <p className="text-slate-500 text-sm leading-relaxed font-medium">Stop fighting with CSS. Dexto provides a suite of expert-tuned visual engines designed to make your technical docs, reports, and letters look world-class out of the box.</p>
          </div>
          <div className="space-y-6">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shadow-inner">
              <Cpu size={32} />
            </div>
            <h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900 leading-none">Instant <br/>Feedback.</h3>
            <p className="text-slate-500 text-sm leading-relaxed font-medium">A true "What You See Is What You Get" experience for Markdown. See high-fidelity previews update as fast as you can type, ensuring pixel-perfect layout every time.</p>
          </div>
          <div className="space-y-6">
            <div className="w-16 h-16 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center shadow-inner">
              <Printer size={32} />
            </div>
            <h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900 leading-none">Format <br/>Versatility.</h3>
            <p className="text-slate-500 text-sm leading-relaxed font-medium">Export to PDF, Docx, HTML, or raw Markdown. Whether you're publishing to the web or printing a final report, Dexto adapts to your distribution needs seamlessly.</p>
          </div>
        </div>
      </section>

      {/* APPROACH SECTION */}
      <section className="max-w-6xl w-full px-6 py-24">
        <div className="flex flex-col md:flex-row gap-16 items-center">
          <div className="flex-1 space-y-8">
            <div className="inline-block px-4 py-1.5 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded">The Workflow</div>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter uppercase leading-[0.9]">Simplified tools <br/>for <span className="text-blue-500 italic">maximum impact.</span></h2>
            <p className="text-slate-500 text-lg font-medium leading-relaxed">
              Dexto removes the friction between drafting and publishing. We focus on a high-speed, distraction-free environment that prioritizes your content and its final presentation.
            </p>
            <div className="space-y-4 pt-4">
               <div className="flex items-center gap-3 text-sm font-bold text-slate-700">
                 <div className="w-2 h-2 rounded-full bg-blue-500" /> Multi-tab project management
               </div>
               <div className="flex items-center gap-3 text-sm font-bold text-slate-700">
                 <div className="w-2 h-2 rounded-full bg-blue-500" /> Version snapshots for safe iteration
               </div>
               <div className="flex items-center gap-3 text-sm font-bold text-slate-700">
                 <div className="w-2 h-2 rounded-full bg-blue-500" /> Cloud-ready asset management
               </div>
            </div>
          </div>
          <div className="flex-1 w-full p-2 bg-slate-200 rounded-[2.5rem] border border-slate-300 shadow-2xl">
            <div className="aspect-[4/3] bg-[#0e1217] rounded-[2rem] overflow-hidden relative group">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="p-8 text-center">
                  <Monitor size={48} className="text-blue-500 mx-auto mb-4 opacity-50" />
                  <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">Live Production Forge</p>
                </div>
              </div>
              <div className="absolute bottom-6 left-6 right-6 p-4 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10">
                <div className="flex justify-between items-center">
                   <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                      <span className="text-[10px] font-black uppercase text-white tracking-widest">Active Forge Session</span>
                   </div>
                   <button onClick={onStart} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-blue-500 transition-colors">Launch Forge</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="w-full bg-[#0e1217] py-16 px-6 text-white border-t border-slate-800">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12">
          <div className="space-y-4 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center"><Zap size={12} className="fill-current" /></div>
              <span className="font-black text-xs tracking-widest uppercase">DEXTO.PRESS</span>
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Professional Document Production Utility</p>
          </div>
          <div className="flex gap-8 text-[10px] font-black uppercase tracking-widest text-slate-400">
            <a href="#" className="hover:text-blue-400">Privacy Policy</a>
            <a href="#" className="hover:text-blue-400">Technical Docs</a>
            <a href="#" className="hover:text-blue-400">Twitter</a>
            <a href="#" className="hover:text-blue-400">Support</a>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-12 pt-8 border-t border-slate-800 text-center text-[9px] font-black uppercase tracking-[0.3em] text-slate-600">
          © {new Date().getFullYear()} DEXTO UTILITIES • VERSION 1.1.0-MVP
        </div>
      </footer>
    </article>
  );
};

export default HomeView;
