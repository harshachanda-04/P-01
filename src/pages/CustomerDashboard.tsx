import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import { TIME_SLOTS, formatTime, formatDate, todayStr, STATUS_STYLES } from '../lib/format';
import { Users, MapPin, Calendar, Clock, Check, X, AlertCircle, CalendarPlus, Armchair } from 'lucide-react';

interface TableT { id: number; name: string; capacity: number; location: string; }
interface ReservationT {
  id: number; table_id: number; date: string; time_slot: string; party_size: number;
  status: string; notes: string; table_name: string; table_location: string; table_capacity: number;
}

export default function CustomerDashboard() {
  const { user, profile } = useAuth();
  const [tables, setTables] = useState<TableT[]>([]);
  const [reservations, setReservations] = useState<ReservationT[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(todayStr());
  const [time, setTime] = useState('19:00');
  const [party, setParty] = useState(2);
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [bookedSlots, setBookedSlots] = useState<number[]>([]);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchTables = useCallback(async () => {
    const res = await fetch('/api/tables');
    if (res.ok) setTables(await res.json());
  }, []);

  const fetchReservations = useCallback(async () => {
    if (!user) return;
    const res = await fetch(`/api/reservations?user_id=${user.id}`);
    if (res.ok) setReservations(await res.json());
  }, [user]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await Promise.all([fetchTables(), fetchReservations()]);
      setLoading(false);
    })();
  }, [fetchTables, fetchReservations]);

  const checkAvailability = useCallback(async () => {
    if (!date || !time) return;
    setChecking(true);
    const res = await fetch(`/api/reservations?date=${date}&time_slot=${time}`);
    if (res.ok) {
      const data: ReservationT[] = await res.json();
      setBookedSlots(data.map(r => r.table_id));
    }
    setChecking(false);
  }, [date, time]);

  useEffect(() => { checkAvailability(); }, [checkAvailability]);
  useEffect(() => { setSelectedTable(null); }, [date, time]);

  const availableTables = tables.filter(t => !bookedSlots.includes(t.id) && t.capacity >= party);

  const handleBook = async () => {
    setError(''); setSuccess('');
    if (!selectedTable) { setError('Please select a table.'); return; }
    if (party < 1) { setError('Party size must be at least 1.'); return; }
    if (date < todayStr()) { setError('Please choose a future date.'); return; }
    setSubmitting(true);
    const res = await fetch('/api/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: user.id, user_name: profile?.full_name, user_email: profile?.email,
        table_id: selectedTable, date, time_slot: time, party_size: party, notes,
      }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const err = await res.json();
      setError(err.error || 'Could not create reservation.');
      return;
    }
    setSuccess('Reservation requested! Awaiting confirmation.');
    setSelectedTable(null); setNotes('');
    await Promise.all([fetchReservations(), checkAvailability()]);
    setTimeout(() => setSuccess(''), 4000);
  };

  const cancelReservation = async (id: number) => {
    const res = await fetch('/api/reservations', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: 'cancelled', user_id: user.id }),
    });
    if (res.ok) { await Promise.all([fetchReservations(), checkAvailability()]); }
  };

  return (
    <div className="min-h-screen bg-[#12100e] text-[#f3ead5]">
      <Navbar />
      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
        <div className="mb-8">
          <p className="text-[#c9a24b] text-xs uppercase tracking-[0.3em] mb-1">Fine Dining</p>
          <h1 className="font-serif text-3xl sm:text-4xl">Good evening, {profile?.full_name?.split(' ')[0] || 'Guest'}</h1>
          <p className="text-[#8a7f66] mt-1">Choose your moment. We'll take care of the rest.</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Booking form */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-[#1a1712] border border-[#2a2620] rounded-2xl p-6">
              <h2 className="font-serif text-xl mb-5 flex items-center gap-2"><CalendarPlus className="w-5 h-5 text-[#c9a24b]" /> New Reservation</h2>
              <div className="grid sm:grid-cols-3 gap-4 mb-5">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#8a7f66] mb-1.5">Date</label>
                  <input type="date" min={todayStr()} value={date} onChange={e => setDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-[#12100e] border border-[#2a2620] text-[#f3ead5] focus:outline-none focus:border-[#c9a24b] [color-scheme:dark]" />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#8a7f66] mb-1.5">Time</label>
                  <select value={time} onChange={e => setTime(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-[#12100e] border border-[#2a2620] text-[#f3ead5] focus:outline-none focus:border-[#c9a24b]">
                    {TIME_SLOTS.map(t => <option key={t} value={t}>{formatTime(t)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#8a7f66] mb-1.5">Party size</label>
                  <div className="flex items-center rounded-lg bg-[#12100e] border border-[#2a2620] overflow-hidden">
                    <button onClick={() => setParty(p => Math.max(1, p - 1))} className="px-3 py-2.5 text-[#c9a24b] hover:bg-[#1c1914]">−</button>
                    <span className="flex-1 text-center">{party}</span>
                    <button onClick={() => setParty(p => Math.min(12, p + 1))} className="px-3 py-2.5 text-[#c9a24b] hover:bg-[#1c1914]">+</button>
                  </div>
                </div>
              </div>

              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm text-[#cabfa5]">Available tables {checking && <span className="text-[#6b6353]">— checking…</span>}</p>
                <span className="text-xs text-[#6b6353]">{availableTables.length} of {tables.length}</span>
              </div>

              {loading ? (
                <div className="grid sm:grid-cols-2 gap-3">
                  {[1,2,3,4].map(i => <div key={i} className="h-20 rounded-xl bg-[#12100e] animate-pulse" />)}
                </div>
              ) : availableTables.length === 0 ? (
                <div className="text-center py-10 text-[#8a7f66]">
                  <Armchair className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No tables available for this slot & party size.</p>
                  <p className="text-sm">Try a different time or date.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {availableTables.map(t => (
                    <button key={t.id} onClick={() => setSelectedTable(t.id)}
                      className={`text-left p-4 rounded-xl border transition-all ${selectedTable === t.id ? 'border-[#c9a24b] bg-[#c9a24b]/10 ring-1 ring-[#c9a24b]/40' : 'border-[#2a2620] bg-[#12100e] hover:border-[#c9a24b]/40'}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-serif text-lg">{t.name}</span>
                        {selectedTable === t.id && <Check className="w-4 h-4 text-[#c9a24b]" />}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-[#8a7f66]">
                        <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Seats {t.capacity}</span>
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {t.location}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-5">
                <label className="block text-xs uppercase tracking-wider text-[#8a7f66] mb-1.5">Special requests (optional)</label>
                <input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Anniversary, allergies, window seat…"
                  className="w-full px-3 py-2.5 rounded-lg bg-[#12100e] border border-[#2a2620] text-[#f3ead5] placeholder-[#6b6353] focus:outline-none focus:border-[#c9a24b]" />
              </div>

              {error && <div className="flex items-center gap-2 mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm"><AlertCircle className="w-4 h-4" />{error}</div>}
              {success && <div className="flex items-center gap-2 mt-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm"><Check className="w-4 h-4" />{success}</div>}

              <button onClick={handleBook} disabled={submitting || !selectedTable}
                className="w-full mt-5 py-3 rounded-lg bg-[#c9a24b] text-[#12100e] font-semibold tracking-wide hover:bg-[#d8b666] transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                {submitting ? 'Reserving…' : 'Request Reservation'}
              </button>
            </div>
          </div>

          {/* My reservations */}
          <div>
            <div className="bg-[#1a1712] border border-[#2a2620] rounded-2xl p-6">
              <h2 className="font-serif text-xl mb-5">Your Reservations</h2>
              {loading ? (
                <div className="space-y-3">{[1,2].map(i => <div key={i} className="h-24 rounded-xl bg-[#12100e] animate-pulse" />)}</div>
              ) : reservations.length === 0 ? (
                <p className="text-[#8a7f66] text-sm text-center py-8">No reservations yet.</p>
              ) : (
                <div className="space-y-3">
                  {reservations.map(r => {
                    const s = STATUS_STYLES[r.status] || STATUS_STYLES.pending;
                    const canCancel = r.status === 'pending' || r.status === 'confirmed';
                    return (
                      <div key={r.id} className="p-4 rounded-xl bg-[#12100e] border border-[#2a2620]">
                        <div className="flex items-start justify-between mb-2">
                          <span className="font-serif text-lg">{r.table_name}</span>
                          <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border ${s.cls}`}>{s.label}</span>
                        </div>
                        <div className="space-y-1 text-sm text-[#8a7f66]">
                          <p className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5" /> {formatDate(r.date)}</p>
                          <p className="flex items-center gap-2"><Clock className="w-3.5 h-3.5" /> {formatTime(r.time_slot)}</p>
                          <p className="flex items-center gap-2"><Users className="w-3.5 h-3.5" /> {r.party_size} guests · {r.table_location}</p>
                        </div>
                        {canCancel && (
                          <button onClick={() => cancelReservation(r.id)}
                            className="mt-3 w-full py-1.5 rounded-lg text-sm text-red-300 border border-red-500/30 hover:bg-red-500/10 transition-colors flex items-center justify-center gap-1.5">
                            <X className="w-3.5 h-3.5" /> Cancel
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
