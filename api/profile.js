import supabase from './db-client.js';

const ADMIN_EMAILS = ['admin@maison.com'];

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'POST') {
      const { id, email, full_name } = req.body;
      if (!id || !email) return res.status(400).json({ error: 'Missing id or email' });

      const { data: existing } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (existing) return res.status(200).json(existing);

      const role = ADMIN_EMAILS.includes(email.toLowerCase()) ? 'admin' : 'customer';
      const { data, error } = await supabase
        .from('user_profiles')
        .insert({ id, email, full_name, role })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'GET') {
      const { id } = req.query;
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error) throw error;
      return res.status(200).json(data);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('profile API error:', err);
    res.status(500).json({ error: err.message });
  }
}
