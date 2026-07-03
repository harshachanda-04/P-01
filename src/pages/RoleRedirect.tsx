import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function RoleRedirect() {
  const { profile, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#12100e]">
        <div className="w-8 h-8 border-2 border-[#c9a24b] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  return <Navigate to={profile?.role === 'admin' ? '/admin' : '/dashboard'} replace />;
}
