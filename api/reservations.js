import supabase from './db-client.js';

const ACTIVE = ['pending', 'confirmed'];

function shape(rows, tableMap) {
  return rows.map(r => {
    const t = tableMap[r.table_id] || {};
    return {
      ...r,
      table_name: t.name || 'Unknown',
      table_location: t.location || '',
      table_capacity: t.capacity || 0,
    };
  });
}

async function getTableMap() {
  const { data } = await supabase.from('tables').select('*');
  const map = {};
  (data || []).forEach(t => { map[t.id] = t; });
  return map;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { user_id, date, time_slot } = req.query;
      let query = supabase.from('reservations').select('*');
      if (user_id) query = query.eq('user_id', user_id);
      if (date) query = query.eq('date', date);
      if (time_slot) query = query.eq('time_slot', time_slot);
      if (date && time_slot) query = query.in('status', ACTIVE);
      query = query.order('date', { ascending: true }).order('time_slot', { ascending: true });
      const { data, error } = await query;
      if (error) throw error;
      const tableMap = await getTableMap();
      return res.status(200).json(shape(data, tableMap));
    }

    if (req.method === 'POST') {
      const { user_id, user_name, user_email, table_id, date, time_slot, party_size, notes } = req.body;
      if (!user_id || !table_id || !date || !time_slot || !party_size) {
        return res.status(400).json({ error: 'Missing required reservation fields' });
      }

      // capacity check
      const { data: table } = await supabase.from('tables').select('*').eq('id', table_id).maybeSingle();
      if (!table) return res.status(400).json({ error: 'Table not found' });
      if (party_size > table.capacity) {
        return res.status(400).json({ error: `That table seats only ${table.capacity}.` });
      }

      // double-booking check
      const { data: conflicts, error: cErr } = await supabase
        .from('reservations')
        .select('id')
        .eq('table_id', table_id)
        .eq('date', date)
        .eq('time_slot', time_slot)
        .in('status', ACTIVE);
      if (cErr) throw cErr;
      if (conflicts && conflicts.length > 0) {
        return res.status(409).json({ error: 'This table is no longer available for that slot.' });
      }

      const { data, error } = await supabase
        .from('reservations')
        .insert({ user_id, user_name, user_email, table_id, date, time_slot, party_size, notes: notes || '', status: 'pending' })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, status, user_id, admin } = req.body;
      if (!id || !status) return res.status(400).json({ error: 'Missing id or status' });
      const allowed = ['pending', 'confirmed', 'rejected', 'cancelled'];
      if (!allowed.includes(status)) return res.status(400).json({ error: 'Invalid status' });

      const { data: existing } = await supabase.from('reservations').select('*').eq('id', id).maybeSingle();
      if (!existing) return res.status(404).json({ error: 'Reservation not found' });

      // customers may only cancel their own reservations
      if (!admin) {
        if (existing.user_id !== user_id) return res.status(403).json({ error: 'Not allowed' });
        if (status !== 'cancelled') return res.status(403).json({ error: 'Customers can only cancel' });
      }

      const { data, error } = await supabase
        .from('reservations')
        .update({ status })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('reservations API error:', err);
    res.status(500).json({ error: err.message });
  }
}
