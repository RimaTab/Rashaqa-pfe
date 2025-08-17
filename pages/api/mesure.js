import db from '../../lib/db';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const [rows] = await db.query(
        'SELECT id, users_id, poids, taille, moral, date_enregistrement FROM mesure'
      );
      res.status(200).json({ data: rows });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de la récupération des mesures.' });
    }
  } else if (req.method === 'POST') {
    const { users_id, poids, taille, moral } = req.body;
    if (!users_id) {
      return res.status(400).json({ error: 'users_id requis.' });
    }
    try {
      await db.query(
        'INSERT INTO mesure (users_id, poids, taille, moral, date_enregistrement) VALUES (?, ?, ?, ?, NOW())',
        [users_id, poids, taille, moral]
      );
      res.status(201).json({ success: true, message: 'Mesure enregistrée.' });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de l\'enregistrement de la mesure.' });
    }
  } else {
    res.status(405).json({ error: 'Méthode non autorisée' });
  }
} 