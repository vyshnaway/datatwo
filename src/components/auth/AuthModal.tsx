import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../../store/useStore';
import UserProfile from './UserProfile';
import AuthForm from './AuthForm';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { user } = useStore();
  const [isLogin, setIsLogin] = useState(true);

  if (!isOpen) return null;

  const isLogged = user.tier.id !== 'anonymous';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-surface">
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">
            {isLogged ? 'Your Account' : (isLogin ? 'Welcome Back' : 'Create Account')}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-800 transition-colors p-2 hover:bg-slate-100 rounded-full">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-8 space-y-6 bg-surface">
          {isLogged ? (
            <UserProfile onClose={onClose} />
          ) : (
            <AuthForm 
                onClose={onClose} 
                isLogin={isLogin} 
                setIsLogin={setIsLogin} 
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
