import { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import { formatTime, formatDate, STATUS_STYLES } from '../lib/format';
import { Users, MapPin, Calendar, Clock, Check, X, Plus, Trash2, Armchair, CalendarCheck, ClipboardList, TrendingUp } from 'lucide-react';

interface TableT { id: number; name: string; capacity: number; location: string; }
interface ReservationT {
  id: number; table_id: number; date: string; time_slot: string; party_size: number;
  status: string; notes: string; user_name: string; user_email: string;
  table_name: string; table_location: string;
}

export default function AdminDashboard() {
  const [tables, setTables] = useState<TableT[]>([]);
  const [reservations, setReservations] = useState<ReservationT[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [tab, setTab] = useState<'reservations' | 'tables'>('reservations');
  const [newTable, setNewTable] = useState({ name: '', capacity: 2, location: 'Main Hall' });
  const [adding, setAdding] = useState(false);

  const fetchAll = useCallback(async () => {
    const [tRes, rRes] = await Promise.all([fetch('/api/tables'), fetch('/api/reservations')]);
    if (tRes.ok) setTables(await tRes.json());
    if (rRes.ok) setReservations(await rRes.json());
  }, []);

  useEffect(() => { (async () => { setLoading(true); await fetchAll(); setLoading(false); })(); }, [fetchAll]);

  const updateStatus = async (id: number, status: string) => {
    const res = await fetch('/api/reservations', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status, admin: true }),
    });
    if (res.ok) await fetchAll();
  };

  const addTable = async () => {
    if (!newTable.name.trim()) return;
    setAdding(true);
    const res = await fetch('/api/tables', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTable),
    });
    setAdding(false);
    if (res.ok) { setNewTable({ name: '', capacity: 2, location: 'Main Hall' }); await fetchAll(); }
  };

  const deleteTable = async (id: number) => {
    const res = await fetch('/api/tables', {
      method: 'DELETE', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (res.ok) await fetchAll();
  };

  const filtered = filter === 'all' ? reservations : reservations.filter(r => r.status === filter);
  const stats = {
    pending: reservations.filter(r => r.status === 'pending').length,
    confirmed: reservations.filter(r => r.status === 'confirmed').length,
    total: reservations.length,
    tables: tables.length,
  };

  return (
    <div className="min-h-screen bg-[#12100e] text-[#f3ead5]">
      <Navbar />
      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
        <div className="mb-8">
          <p className="text-[#c9a24b] text-xs uppercase tracking-[0.3em] mb-1">Management</p>
          <h1 className="font-serif text-3xl sm:text-4xl">Admin Console</h1>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Pending', value: stats.pending, icon: ClipboardList, color: 'text-amber-300' },
            { label: 'Confirmed', value: stats.confirmed, icon: CalendarCheck, color: 'text-emerald-300' },
            { label: 'Total', value: stats.total, icon: TrendingUp, color: 'text-[#c9a24b]' },
            { label: 'Tables', value: stats.tables, icon: Armchair, color: 'text-sky-300' },
          ].map(s => (
            <div key={s.label} className="bg-[#1a1712] border border-[#2a2620] rounded-2xl p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase tracking-wider text-[#8a7f66]">{s.label}</span>
                <s.icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <p className="font-serif text-3xl">{loading ? '—' : s.value}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-2 mb-6">
          <button onClick={() => setTab('reservations')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === 'reservations' ? 'bg-[#c9a24b] text-[#12100e]' : 'bg-[#1a1712] text-[#cabfa5] border border-[#2a2620]'}`}>Reservations</button>
          <button onClick={() => setTab('tables')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === 'tables' ? 'bg-[#c9a24b] text-[#12100e]' : 'bg-[#1a1712] text-[#cabfa5] border border-[#2a2620]'}`}>Manage Tables</button>
        </div>

        {tab === 'reservations' ? (
          <>
            <div className="flex flex-wrap gap-2 mb-5">
              {['all', 'pending', 'confirmed', 'rejected', 'cancelled'].map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-full text-xs uppercase tracking-wider transition-colors ${filter === f ? 'bg-[#c9a24b]/20 text-[#c9a24b] border border-[#c9a24b]/40' : 'bg-[#1a1712] text-[#8a7f66] border border-[#2a2620]'}`}>
                  {f}
                </button>
              ))}
            </div>
            {loading ? (
              <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-28 rounded-2xl bg-[#1a1712] animate-pulse" />)}</div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-16 text-[#8a7f66]">
                <ClipboardList className="w-10 h-10 mx-auto mb-3 opacity-50" />
                <p>No reservations in this view.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {filtered.map(r => {
                  const s = STATUS_STYLES[r.status] || STATUS_STYLES.pending;
                  return (
                    <div key={r.id} className="bg-[#1a1712] border border-[#2a2620] rounded-2xl p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-serif text-lg">{r.user_name}</p>
                          <p className="text-xs text-[#6b6353]">{r.user_email}</p>
                        </div>
                        <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border ${s.cls}`}>{s.label}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm text-[#8a7f66] mb-3">
                        <p className="flex items-center gap-1.5"><Armchair className="w-3.5 h-3.5" /> {r.table_name}</p>
                        <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {r.table_location}</p>
                        <p className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {formatDate(r.date)}</p>
                        <p className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {formatTime(r.time_slot)}</p>
                        <p className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> {r.party_size} guests</p>
                      </div>
                      {r.notes && <p className="text-sm text-[#cabfa5] italic mb-3 pl-2 border-l-2 border-[#c9a24b]/40">“{r.notes}”</p>}
                      {(r.status === 'pending' || r.status === 'confirmed') && (
                        <div className="flex gap-2">
                          {r.status === 'pending' && (
                            <button onClick={() => updateStatus(r.id, 'confirmed')} className="flex-1 py-2 rounded-lg text-sm bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 transition-colors flex items-center justify-center gap-1.5"><Check className="w-3.5 h-3.5" /> Confirm</button>
                          )}
                          <button onClick={() => updateStatus(r.id, 'rejected')} className="flex-1 py-2 rounded-lg text-sm bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500/25 transition-colors flex items-center justify-center gap-1.5"><X className="w-3.5 h-3.5" /> {r.status === 'confirmed' ? 'Cancel' : 'Reject'}</button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              {loading ? (
                <div className="grid sm:grid-cols-2 gap-3">{[1,2,3,4].map(i => <div key={i} className="h-24 rounded-xl bg-[#1a1712] animate-pulse" />)}</div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {tables.map(t => (
                    <div key={t.id} className="bg-[#1a1712] border border-[#2a2620] rounded-xl p-4 flex items-start justify-between">
                      <div>
                        <p className="font-serif text-lg">{t.name}</p>
                        <div className="flex items-center gap-4 text-sm text-[#8a7f66] mt-1">
                          <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {t.capacity}</span>
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {t.location}</span>
                        </div>
                      </div>
                      <button onClick={() => deleteTable(t.id)} className="p-2 rounded-lg text-red-300 hover:bg-red-500/10 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="bg-[#1a1712] border border-[#2a2620] rounded-2xl p-6 h-fit">
              <h3 className="font-serif text-lg mb-4 flex items-center gap-2"><Plus className="w-4 h-4 text-[#c9a24b]" /> Add Table</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#8a7f66] mb-1.5">Name</label>
                  <input value={newTable.name} onChange={e => setNewTable({ ...newTable, name: e.target.value })} placeholder="Table 12"
                    className="w-full px-3 py-2.5 rounded-lg bg-[#12100e] border border-[#2a2620] text-[#f3ead5] placeholder-[#6b6353] focus:outline-none focus:border-[#c9a24b]" />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#8a7f66] mb-1.5">Capacity</label>
                  <input type="number" min={1} max={20} value={newTable.capacity} onChange={e => setNewTable({ ...newTable, capacity: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 rounded-lg bg-[#12100e] border border-[#2a2620] text-[#f3ead5] focus:outline-none focus:border-[#c9a24b]" />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#8a7f66] mb-1.5">Location</label>
                  <select value={newTable.location} onChange={e => setNewTable({ ...newTable, location: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-lg bg-[#12100e] border border-[#2a2620] text-[#f3ead5] focus:outline-none focus:border-[#c9a24b]">
                    {['Main Hall', 'Terrace', 'Private Room', 'Bar', 'Garden'].map(l => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <button onClick={addTable} disabled={adding || !newTable.name.trim()}
                  className="w-full py-2.5 rounded-lg bg-[#c9a24b] text-[#12100e] font-semibold hover:bg-[#d8b666] transition-colors disabled:opacity-50">
                  {adding ? 'Adding…' : 'Add Table'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
