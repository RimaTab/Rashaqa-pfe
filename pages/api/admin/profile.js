import db from '../../../lib/db';

export default async function handler(req, res) {
  try {
    const [rows] = await db.query('SELECT id, username, password FROM admin');
    res.status(200).json({ admin: rows });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération du profil admin.' });
  }
} 