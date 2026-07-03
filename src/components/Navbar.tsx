import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UtensilsCrossed, LogOut, LayoutDashboard, ShieldCheck } from 'lucide-react';

export default function Navbar() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-[#12100e]/85 border-b border-[#2a2620]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <Link to={profile?.role === 'admin' ? '/admin' : '/dashboard'} className="flex items-center gap-2.5 group">
          <UtensilsCrossed className="w-6 h-6 text-[#c9a24b] group-hover:rotate-12 transition-transform" />
          <div className="leading-tight">
            <span className="block font-serif text-xl text-[#f3ead5] tracking-wide">Maison Lumière</span>
            <span className="block text-[10px] uppercase tracking-[0.3em] text-[#8a7f66]">Reservations</span>
          </div>
        </Link>

        {user && (
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1c1914] border border-[#2a2620]">
              {profile?.role === 'admin' ? (
                <ShieldCheck className="w-4 h-4 text-[#c9a24b]" />
              ) : (
                <LayoutDashboard className="w-4 h-4 text-[#c9a24b]" />
              )}
              <span className="text-sm text-[#cabfa5]">{profile?.full_name || 'Guest'}</span>
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#c9a24b]/15 text-[#c9a24b]">
                {profile?.role}
              </span>
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm text-[#cabfa5] hover:text-[#f3ead5] hover:bg-[#1c1914] border border-transparent hover:border-[#2a2620] transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
