import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import supabase from '../lib/supabase';
import { signInWithGoogle } from '../lib/googleAuth';
import { UtensilsCrossed, Mail, Lock, User, AlertCircle } from 'lucide-react';

export default function Register() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim()) { setError('Please enter your name.'); return; }
    if (!email) { setError('Please enter your email.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: fullName } },
    });
    setLoading(false);
    if (error) { setError(error.message); return; }
    if (data.session) {
      navigate('/');
    } else {
      const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
      if (signInErr) { setError('Account created. Please sign in.'); navigate('/login'); return; }
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-5 py-12 bg-[#12100e] relative overflow-hidden">
      <div className="absolute inset-0 opacity-40 pointer-events-none" style={{ background: 'radial-gradient(ellipse at top, rgba(201,162,75,0.12), transparent 60%)' }} />
      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#c9a24b]/10 border border-[#c9a24b]/30 mb-4">
            <UtensilsCrossed className="w-7 h-7 text-[#c9a24b]" />
          </div>
          <h1 className="font-serif text-3xl text-[#f3ead5]">Reserve your table</h1>
          <p className="text-[#8a7f66] mt-1 text-sm tracking-wide">Create an account to begin</p>
        </div>

        <div className="bg-[#1a1712] border border-[#2a2620] rounded-2xl p-7 shadow-2xl">
          {error && (
            <div className="flex items-start gap-2 mb-5 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#8a7f66] mb-1.5">Full name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8a7f66]" />
                <input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Jane Doe"
                  className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-[#12100e] border border-[#2a2620] text-[#f3ead5] placeholder-[#6b6353] focus:outline-none focus:border-[#c9a24b] transition-colors" />
              </div>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#8a7f66] mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8a7f66]" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
                  className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-[#12100e] border border-[#2a2620] text-[#f3ead5] placeholder-[#6b6353] focus:outline-none focus:border-[#c9a24b] transition-colors" />
              </div>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#8a7f66] mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8a7f66]" />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 6 characters"
                  className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-[#12100e] border border-[#2a2620] text-[#f3ead5] placeholder-[#6b6353] focus:outline-none focus:border-[#c9a24b] transition-colors" />
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-2.5 rounded-lg bg-[#c9a24b] text-[#12100e] font-semibold tracking-wide hover:bg-[#d8b666] transition-colors disabled:opacity-60">
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-[#2a2620]" />
            <span className="text-xs text-[#6b6353] uppercase tracking-wider">or</span>
            <div className="flex-1 h-px bg-[#2a2620]" />
          </div>

          <button onClick={() => signInWithGoogle('Maison Lumière')}
            className="w-full py-2.5 rounded-lg bg-[#12100e] border border-[#2a2620] text-[#f3ead5] font-medium hover:border-[#c9a24b]/50 transition-colors flex items-center justify-center gap-2.5">
            <svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Continue with Google
          </button>
        </div>

        <p className="text-center text-sm text-[#8a7f66] mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-[#c9a24b] hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
