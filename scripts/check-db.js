import { query } from '../lib/db.js';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Ajouter __dirname pour les modules ES
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function checkDatabase() {
  try {
    console.log('Connexion à la base de données...');
    
    // Vérifier si la base de données existe
    const databases = await query('SHOW DATABASES');
    console.log('Bases de données disponibles :', databases);
    
    // Vérifier si la table users existe
    const tables = await query('SHOW TABLES');
    console.log('Tables dans la base de données actuelle :', tables);
    
    // Vérifier la structure de la table users si elle existe
    try {
      const columns = await query('SHOW COLUMNS FROM users');
      console.log('Colonnes de la table users :', columns);
      
      // Afficher quelques enregistrements pour le débogage
      const users = await query('SELECT * FROM users LIMIT 5');
      console.log('Premiers utilisateurs :', users);
    } catch (tableError) {
      console.error('Erreur lors de la récupération des colonnes de la table users :', tableError.message);
    }
    
  } catch (error) {
    console.error('Erreur lors de la vérification de la base de données :', error);
  } finally {
    process.exit(0);
  }
}

// Exécuter la fonction principale
checkDatabase().catch(error => {
  console.error('Erreur non gérée :', error);
  process.exit(1);
});
