import React, { useState } from 'react';
import { Loader2, LogOut } from 'lucide-react';
import { useStore } from '../../store/useStore';

interface UserProfileProps {
  onClose: () => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ onClose }) => {
  const { user, logout } = useStore();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    await logout();
    setLoading(false);
    onClose();
  };

  return (
    <div className="flex flex-col items-center">
      <div className="w-20 h-20 bg-brand-orange text-white rounded-full flex items-center justify-center text-3xl font-black mb-4 shadow-lg shadow-brand-orange/20 ring-4 ring-white">
        {user.email?.[0]?.toUpperCase() || user.tier.id[0].toUpperCase()}
      </div>
      <h4 className="text-lg font-bold text-slate-800 mb-1">{user.email || 'Anonymous User'}</h4>
      <div className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-500 mb-8 border border-slate-200">
        {user.tier.id} Plan
      </div>

       <button 
        onClick={handleLogout}
        disabled={loading}
        className="w-full bg-white hover:bg-red-50 hover:text-red-600 text-slate-600 font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 uppercase tracking-wider text-xs border border-slate-200 hover:border-red-200 shadow-sm"
      >
        {loading ? (
           <Loader2 size={16} className="animate-spin" />
        ) : (
           <LogOut size={16} />
        )}
        Sign Out
      </button>
    </div>
  );
};

export default UserProfile;
