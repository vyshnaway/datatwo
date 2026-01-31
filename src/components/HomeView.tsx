
import React from 'react';
import { 
  Zap, ArrowRight, Layout, Cpu, Printer, Monitor 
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
          <div className="flex items-center gap-2 mb-6 px-4 py-2 bg-brand-orange/10 rounded-full border border-brand-orange/20 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Zap size={14} className="animate-pulse" /> Fast & Professional Document Studio
          </div>
          <h1 className="text-6xl md:text-[6.5rem] font-black tracking-tighter mb-8 leading-[0.85] uppercase">
            Markdown into <br/><span className="text-brand-orange text-transparent bg-clip-text bg-gradient-to-r from-brand-orange to-brand-orange">Pure Production.</span>
          </h1>
          <p className="text-xl md:text-2xl text-slate-300 mb-14 max-w-4xl mx-auto leading-relaxed font-medium">
            Dexto is the ultimate environment for turning raw ideas into beautiful, 
            <span className="text-white font-black underline decoration-brand-orange/50 underline-offset-4"> print-ready documents in seconds.</span>
          </p>
          <div className="flex flex-col md:flex-row items-center justify-center gap-5">
            <button onClick={onStart} className="w-full md:w-auto px-12 py-6 bg-brand-orange text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-brand-orange hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_20px_40px_rgba(59,130,246,0.3)] flex items-center justify-center gap-3 group">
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
            <div className="w-16 h-16 bg-brand-orange/10 text-brand-orange rounded-2xl flex items-center justify-center shadow-inner">
              <Layout size={32} />
            </div>
            <h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900 leading-none">Deeply <br/>Customizable.</h3>
            <p className="text-slate-500 text-sm leading-relaxed font-medium">From one-click <strong>Visual Engines</strong> (Modern, Formal, Mono) to full <strong>Custom CSS</strong> injection and JSON schema configs. Control every pixel of your output.</p>
          </div>
          <div className="space-y-6">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shadow-inner">
              <Cpu size={32} />
            </div>
            <h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900 leading-none">Instant <br/>Feedback.</h3>
            <p className="text-slate-500 text-sm leading-relaxed font-medium">A true &quot;What You See Is What You Get&quot; experience. See high-fidelity previews update as fast as you can type, ensuring pixel-perfect layout every time.</p>
          </div>
          <div className="space-y-6">
            <div className="w-16 h-16 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center shadow-inner">
              <Printer size={32} />
            </div>
            <h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900 leading-none">Secure <br/>Cloud Workspace.</h3>
            <p className="text-slate-500 text-sm leading-relaxed font-medium">Integrated <strong>Supabase Auth</strong> keeps your documents safe. Version snapshots allow you to experiment fearlessly and rollback instantly.</p>
          </div>
        </div>
      </section>

      {/* APPROACH SECTION */}
      <section className="max-w-6xl w-full px-6 py-24">
        <div className="flex flex-col md:flex-row gap-16 items-center">
          <div className="flex-1 space-y-8">
            <div className="inline-block px-4 py-1.5 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded">The Workflow</div>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter uppercase leading-[0.9]">Simplified tools <br/>for <span className="text-brand-orange italic">maximum impact.</span></h2>
            <p className="text-slate-500 text-lg font-medium leading-relaxed">
              Dexto removes the friction between drafting and publishing. We focus on a high-speed, distraction-free environment that prioritizes your content and its final presentation.
            </p>
            <div className="space-y-4 pt-4">
               <div className="flex items-center gap-3 text-sm font-bold text-slate-700">
                 <div className="w-2 h-2 rounded-full bg-brand-orange" /> Multi-tab project management
               </div>
               <div className="flex items-center gap-3 text-sm font-bold text-slate-700">
                 <div className="w-2 h-2 rounded-full bg-brand-orange" /> Version snapshots for safe iteration
               </div>
               <div className="flex items-center gap-3 text-sm font-bold text-slate-700">
                 <div className="w-2 h-2 rounded-full bg-brand-orange" /> Cloud-ready asset management
               </div>
            </div>
          </div>
          <div className="flex-1 w-full p-2 bg-slate-200 rounded-[2.5rem] border border-slate-300 shadow-2xl">
            <div className="aspect-[4/3] bg-[#0e1217] rounded-[2rem] overflow-hidden relative group">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="p-8 text-center">
                  <Monitor size={48} className="text-brand-orange mx-auto mb-4 opacity-50" />
                  <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">Live Production Studio</p>
                </div>
              </div>
              <div className="absolute bottom-6 left-6 right-6 p-4 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10">
                <div className="flex justify-between items-center">
                   <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-brand-orange animate-pulse" />
                      <span className="text-[10px] font-black uppercase text-white tracking-widest">Active Session</span>
                   </div>
                   <button onClick={onStart} className="px-3 py-1.5 bg-brand-orange text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-brand-orange transition-colors">Launch Studio</button>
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
              <div className="w-6 h-6 bg-brand-orange rounded flex items-center justify-center"><Zap size={12} className="fill-current" /></div>
              <span className="font-black text-xs tracking-widest uppercase">DEXTO</span>
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Professional Document Production Utility</p>
          </div>
          <div className="flex gap-8 text-[10px] font-black uppercase tracking-widest text-slate-400">
            <a href="#" aria-label="Privacy Policy" className="hover:text-brand-orange">Privacy Policy</a>
            <a href="#" aria-label="Technical Documentation" className="hover:text-brand-orange">Technical Docs</a>
            <a href="#" aria-label="Twitter Profile" className="hover:text-brand-orange">Twitter</a>
            <a href="#" aria-label="Support Center" className="hover:text-brand-orange">Support</a>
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
