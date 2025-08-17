import mysql from 'mysql2/promise';

// Configuration de la base de données
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'regim',
  charset: 'utf8mb4'
};

// Créer une connexion à la base de données
async function createConnection() {
  try {
    const connection = await mysql.createConnection(dbConfig);
    return connection;
  } catch (error) {
    console.error('Erreur de connexion à la base de données:', error);
    throw error;
  }
}

export default async function handler(req, res) {
  const { method } = req;

  try {
    const connection = await createConnection();

    switch (method) {
      case 'GET':
        await handleGet(req, res, connection);
        break;
      case 'POST':
        await handlePost(req, res, connection);
        break;
      case 'PUT':
        await handlePut(req, res, connection);
        break;
      case 'DELETE':
        await handleDelete(req, res, connection);
        break;
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        res.status(405).json({ error: `Method ${method} Not Allowed` });
    }

    await connection.end();
  } catch (error) {
    console.error('Erreur API:', error);
    res.status(500).json({ 
      error: 'Erreur interne du serveur',
      details: error.message 
    });
  }
}

// GET - Récupérer toutes les recettes ou une recette spécifique
async function handleGet(req, res, connection) {
  const { id, search, difficulty, page = 1, limit = 10 } = req.query;
  
  console.log('Requête reçue avec les paramètres:', { id, search, difficulty, page, limit });

  try {
    if (id) {
      // Vérifier que l'ID est valide
      if (isNaN(parseInt(id))) {
        console.error('ID invalide:', id);
        return res.status(400).json({ 
          success: false,
          error: 'ID de recette invalide',
          receivedId: id
        });
      }
      
      // Récupérer une recette spécifique
      console.log('Tentative de récupération de la recette ID:', id);
      const [rows] = await connection.execute(
        'SELECT `id`, `titre`, `difficulte`, `temps_preparation`, `temps_cuisson`, `ingredients`, `quantites`, `preparation`, `image_url` FROM `recettes` WHERE `id` = ?',
        [id]
      );
      
      console.log('Résultat de la requête SQL:', { rowCount: rows.length });
      
      if (rows.length === 0) {
        console.log('Aucune recette trouvée pour l\'ID:', id);
        return res.status(404).json({ 
          success: false,
          error: 'Recette non trouvée',
          id: id
        });
      }
      
      // Formater la réponse pour correspondre au format attendu par le frontend
      const recipe = rows[0];
      const response = {
        success: true,
        data: {
          id: recipe.id,
          titre: recipe.titre,
          difficulte: recipe.difficulte || 'moyen',
          temps_preparation: recipe.temps_preparation || 0,
          temps_cuisson: recipe.temps_cuisson || 0,
          ingredients: recipe.ingredients || '',
          quantites: recipe.quantites || '',
          preparation: recipe.preparation || '',
          image_url: recipe.image_url || ''
        }
      };
      
      res.status(200).json(response);
    } else {
      // Récupérer toutes les recettes avec filtres et pagination
      let query = 'SELECT `id`, `titre`, `difficulte`, `temps_preparation`, `temps_cuisson`, `image_url` FROM `recettes`';
      let countQuery = 'SELECT COUNT(*) as total FROM `recettes`';
      const params = [];
      const conditions = [];

      // Ajouter les filtres
      if (search) {
        conditions.push('(`titre` LIKE ? OR `description` LIKE ?)');
        params.push(`%${search}%`, `%${search}%`);
      }

      if (difficulty && difficulty !== 'tous') {
        conditions.push('`difficulte` = ?');
        params.push(difficulty);
      }

      if (conditions.length > 0) {
        const whereClause = ' WHERE ' + conditions.join(' AND ');
        query += whereClause;
        countQuery += whereClause;
      }

      // Ajouter la pagination
      const offset = (parseInt(page) - 1) * parseInt(limit);
      query += ' ORDER BY `id` DESC LIMIT ? OFFSET ?';
      params.push(parseInt(limit), offset);

      // Exécuter les requêtes
      console.log('Exécution de la requête de liste avec les paramètres:', { query, params });
      
      const [rows] = await connection.execute(query, params);
      console.log('Résultat de la requête de liste:', { rowCount: rows.length });
      
      // Préparer les paramètres pour la requête de comptage
      const countParams = params.slice(0, -2); // Retirer les paramètres de pagination
      console.log('Exécution de la requête de comptage:', { countQuery, countParams });
      
      const [countResult] = await connection.execute(countQuery, countParams);
      console.log('Résultat de la requête de comptage:', countResult);
      
      const total = countResult[0]?.total || 0;
      const totalPages = Math.ceil(total / parseInt(limit));
      
      console.log('Résultats de la pagination:', { total, totalPages, page, limit });

      // Formater la réponse pour correspondre au format attendu par le frontend
      const formattedRows = rows.map(recipe => ({
        id: recipe.id,
        titre: recipe.titre,
        difficulte: recipe.difficulte || 'moyen',
        temps_preparation: recipe.temps_preparation || 0,
        temps_cuisson: recipe.temps_cuisson || 0,
        image_url: recipe.image_url || ''
      }));

      res.status(200).json({
        success: true,
        data: formattedRows,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      });
    }
  } catch (error) {
    console.error('Erreur GET:', {
      message: error.message,
      stack: error.stack,
      query: req.query,
      url: req.url,
      method: req.method,
      timestamp: new Date().toISOString()
    });
    
    res.status(500).json({ 
      success: false,
      error: 'Erreur lors de la récupération des recettes',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      requestInfo: {
        id: id || 'N/A',
        search: search || 'N/A',
        difficulty: difficulty || 'N/A',
        page,
        limit
      }
    });
  }
}

// POST - Créer une nouvelle recette
async function handlePost(req, res, connection) {
  const { 
    titre, 
    description, 
    difficulte, 
    temps_preparation, 
    temps_cuisson, 
    ingredients, 
    quantites, 
    preparation, 
    image_url 
  } = req.body;

  // Validation des données
  if (!titre || !difficulte || !temps_preparation) {
    return res.status(400).json({ 
      success: false,
      error: 'Les champs titre, difficulté et temps de préparation sont obligatoires' 
    });
  }

  try {
    const [result] = await connection.execute(
      'INSERT INTO `recettes`(`titre`, `description`, `difficulte`, `temps_preparation`, `temps_cuisson`, `ingredients`, `quantites`, `preparation`, `image_url`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        titre, 
        description || '', 
        difficulte, 
        temps_preparation, 
        temps_cuisson || 0, 
        ingredients || '', 
        quantites || '', 
        preparation || '', 
        image_url || ''
      ]
    );

    // Récupérer la recette créée
    const [newRecipe] = await connection.execute(
      'SELECT * FROM `recettes` WHERE `id` = ?',
      [result.insertId]
    );

    if (newRecipe.length === 0) {
      throw new Error('Erreur lors de la récupération de la recette créée');
    }

    res.status(201).json({
      success: true,
      message: 'Recette créée avec succès',
      data: newRecipe[0]
    });
  } catch (error) {
    console.error('Erreur POST:', error);
    res.status(500).json({ 
      success: false,
      error: error.message || 'Erreur lors de la création de la recette' 
    });
  }
}

// PUT - Mettre à jour une recette
async function handlePut(req, res, connection) {
  const { id } = req.query;
  const { 
    image_url,
    titre, 
    difficulte, 
    temps_preparation, 
    temps_cuisson, 
    ingredients, 
    quantites, 
    preparation
  } = req.body;

  console.log('Requête de mise à jour reçue:', { 
    id, 
    body: req.body,
    query: req.query 
  });

  if (!id) {
    console.error('Erreur: ID de la recette manquant');
    return res.status(400).json({ 
      success: false,
      error: 'ID de la recette requis' 
    });
  }

  // Validation des données
  if (!titre || !difficulte || !temps_preparation) {
    console.error('Erreur de validation des données:', { 
      titrePresent: !!titre, 
      difficultePresent: !!difficulte, 
      temps_preparationPresent: !!temps_preparation 
    });
    return res.status(400).json({ 
      success: false,
      error: 'Les champs titre, difficulté et temps de préparation sont obligatoires',
      validation: {
        titre: !!titre,
        difficulte: !!difficulte,
        temps_preparation: !!temps_preparation
      }
    });
  }

  try {
    // Vérifier si la recette existe
    console.log(`Vérification de l'existence de la recette ID: ${id}`);
    const [existing] = await connection.execute(
      'SELECT `id` FROM `recettes` WHERE `id` = ?',
      [id]
    );

    if (existing.length === 0) {
      console.error(`Erreur: Aucune recette trouvée avec l'ID: ${id}`);
      return res.status(404).json({ 
        success: false,
        error: 'Recette non trouvée',
        id: id
      });
    }

    // Préparer les données pour la mise à jour
    const updateData = [
      image_url || '',
      titre, 
      difficulte, 
      temps_preparation, 
      temps_cuisson || 0, 
      ingredients || '',
      quantites || '',
      preparation || '',
      id
    ];

    console.log('Données de mise à jour préparées:', updateData);

    // Mettre à jour la recette
    console.log('Exécution de la requête de mise à jour...');
    const [updateResult] = await connection.execute(
      'UPDATE `recettes` SET `image_url` = ?, `titre` = ?, `difficulte` = ?, `temps_preparation` = ?, `temps_cuisson` = ?, `ingredients` = ?, `quantites` = ?, `preparation` = ? WHERE `id` = ?',
      updateData
    );

    console.log('Résultat de la mise à jour:', {
      affectedRows: updateResult.affectedRows,
      changedRows: updateResult.changedRows,
      message: updateResult.message
    });

    if (updateResult.affectedRows === 0) {
      console.error('Erreur: Aucune ligne affectée par la mise à jour');
      throw new Error('Aucune modification effectuée. Vérifiez que les données sont différentes des données existantes.');
    }

    // Récupérer la recette mise à jour
    console.log('Récupération de la recette mise à jour...');
    const [updatedRecipe] = await connection.execute(
      'SELECT * FROM `recettes` WHERE `id` = ?',
      [id]
    );

    if (updatedRecipe.length === 0) {
      const errorMsg = `Erreur: La recette avec l'ID ${id} n'a pas pu être récupérée après la mise à jour`;
      console.error(errorMsg);
      throw new Error(errorMsg);
    }

    console.log('Recette mise à jour avec succès:', updatedRecipe[0]);
    
    res.status(200).json({
      success: true,
      message: 'Recette mise à jour avec succès',
      data: updatedRecipe[0],
      updateInfo: {
        affectedRows: updateResult.affectedRows,
        changedRows: updateResult.changedRows
      }
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la recette:', {
      message: error.message,
      stack: error.stack,
      id: id,
      timestamp: new Date().toISOString()
    });
    
    res.status(500).json({ 
      success: false,
      error: 'Erreur lors de la mise à jour de la recette',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      id: id
    });
  }
}

// DELETE - Supprimer une recette
async function handleDelete(req, res, connection) {
  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ 
      success: false,
      error: 'ID de la recette requis' 
    });
  }

  try {
    // Vérifier si la recette existe
    const [existing] = await connection.execute(
      'SELECT `id` FROM `recettes` WHERE `id` = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ 
        success: false,
        error: 'Recette non trouvée' 
      });
    }

    // Supprimer la recette
    await connection.execute(
      'DELETE FROM `recettes` WHERE `id` = ?',
      [id]
    );

    res.status(200).json({ 
      success: true,
      message: 'Recette supprimée avec succès' 
    });
  } catch (error) {
    console.error('Erreur DELETE:', error);
    res.status(500).json({ 
      success: false,
      error: error.message || 'Erreur lors de la suppression de la recette' 
    });
  }
}
