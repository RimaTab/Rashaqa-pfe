import db from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const [rows] = await db.query('SELECT id, nom_client, email_client, texte_commentaire, date_commentaire, statut FROM commentaires');
      res.status(200).json({ commentaires: rows });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de la récupération des commentaires.' });
    }
  } else {
    res.status(405).json({ error: 'Méthode non autorisée' });
  }
} 