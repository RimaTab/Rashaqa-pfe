import db from '../../lib/db';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const [rows] = await db.query(
        'SELECT id, age, sexe, taille_cm, poids_kg, objectif, activite_physique, alimentation, allergies, email, created_at FROM users_data'
      );
      res.status(200).json({ data: rows });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de la récupération des données du quiz.' });
    }
  } else if (req.method === 'POST') {
    // Ajout ou modification des mesures
    const { email, age, sexe, taille_cm, poids_kg, objectif, activite_physique, alimentation, allergies, moral } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email requis.' });
    }
    try {
      // Vérifier si une entrée existe déjà pour cet email
      const [existing] = await db.query('SELECT id FROM users_data WHERE email = ?', [email]);
      if (existing.length > 0) {
        // Mise à jour
        await db.query(
          'UPDATE users_data SET age=?, sexe=?, taille_cm=?, poids_kg=?, objectif=?, activite_physique=?, alimentation=?, allergies=?, moral=? WHERE email=?',
          [age, sexe, taille_cm, poids_kg, objectif, activite_physique, alimentation, allergies, moral, email]
        );
        res.status(200).json({ success: true, message: 'Mesures mises à jour.' });
      } else {
        // Insertion
        await db.query(
          'INSERT INTO users_data (age, sexe, taille_cm, poids_kg, objectif, activite_physique, alimentation, allergies, email, moral) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [age, sexe, taille_cm, poids_kg, objectif, activite_physique, alimentation, allergies, email, moral]
        );
        res.status(201).json({ success: true, message: 'Mesures enregistrées.' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de l\'enregistrement des mesures.' });
    }
  } else {
    res.status(405).json({ error: 'Méthode non autorisée' });
  }
} 