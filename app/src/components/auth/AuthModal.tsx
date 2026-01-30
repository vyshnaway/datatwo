import React, { useState } from 'react';
import { X, Mail, Lock, Loader2, AlertCircle, LogOut } from 'lucide-react';
import { createClient } from '../../lib/supabase/client';
import { useStore } from '../../store/useStore';
import { TIERS } from '../../constants';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user, setUser, logout } = useStore();

  if (!isOpen) return null;

  const handleLogout = async () => {
    setLoading(true);
    await logout();
    setLoading(false);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();

    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        if (data.session) {
            setUser(data.session.user.email);
            onClose();
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        if (data.session) {
             setUser(data.session.user.email);
             onClose();
        } else if (data.user && !data.session) {
            setError("Please check your email for a confirmation link.");
            return; 
        }
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const isLogged = user.tier.id !== 'anonymous';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#0e1217] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800 bg-[#0e1217]">
          <h3 className="text-lg font-black text-white uppercase tracking-tight">
            {isLogged ? 'Account' : (isLogin ? 'Welcome Back' : 'Create Account')}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-8 space-y-6 bg-[#0e1217]">
          {isLogged ? (
            <div className="space-y-6 text-center">
              <div className="w-20 h-20 mx-auto bg-blue-600 rounded-full flex items-center justify-center text-3xl font-black text-white shadow-xl shadow-blue-900/20">
                {user.tier.id[0].toUpperCase()}
              </div>
              <div className="space-y-1">
                 <p className="text-white font-bold text-lg capitalize">{user.tier.id} Plan</p>
                 <p className="text-slate-500 text-sm">Signed in via Supabase</p>
              </div>

               <button 
                onClick={handleLogout}
                disabled={loading}
                className="w-full bg-slate-800 hover:bg-red-900/20 hover:text-red-400 text-slate-300 font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 uppercase tracking-wider text-xs border border-slate-700 hover:border-red-900/50"
              >
                {loading ? (
                   <Loader2 size={16} className="animate-spin" />
                ) : (
                   <LogOut size={16} />
                )}
                Sign Out
              </button>
            </div>
          ) : (
            <>
              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3 text-red-400 text-xs font-bold">
                  <AlertCircle size={14} />
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Email Address</label>
                  <div className="relative">
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-[#1a1f26] border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-600 font-medium"
                      placeholder="you@example.com"
                      required
                    />
                    <Mail size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Password</label>
                  <div className="relative">
                    <input 
                      type="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-[#1a1f26] border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-600 font-medium"
                      placeholder="••••••••"
                      required
                      minLength={6}
                    />
                    <Lock size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 uppercase tracking-wider text-xs"
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Processing...
                    </>
                  ) : (
                    isLogin ? 'Sign In' : 'Create Account'
                  )}
                </button>
              </form>

              <div className="text-center">
                <button 
                  onClick={() => { setIsLogin(!isLogin); setError(null); }}
                  className="text-xs text-slate-400 hover:text-white font-medium transition-colors"
                >
                  {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
