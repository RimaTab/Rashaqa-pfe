import { query } from '../../../../lib/db';

export default async function handler(req, res) {
  // Vérifier si l'utilisateur est authentifié et est un administrateur
  // Cette partie doit être implémentée selon votre système d'authentification
  /*
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({ success: false, message: 'Accès non autorisé' });
  }
  */

  const { method } = req;
  const { id } = req.query;

  try {
    switch (method) {
      case 'GET':
        await handleGet(req, res);
        break;
      case 'POST':
        await handlePost(req, res);
        break;
      case 'PUT':
        if (!id) {
          return res.status(400).json({ success: false, message: 'ID utilisateur manquant' });
        }
        await handlePut(req, res, id);
        break;
      case 'DELETE':
        if (!id) {
          return res.status(400).json({ success: false, message: 'ID utilisateur manquant' });
        }
        await handleDelete(req, res, id);
        break;
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        res.status(405).json({ success: false, message: `Méthode ${method} non autorisée` });
    }
  } catch (error) {
    console.error('Erreur API utilisateurs:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

// Récupérer les utilisateurs avec pagination et recherche
async function handleGet(req, res) {
  console.log('handleGet called with query:', req.query);
  const { page = 1, limit = 10, search = '' } = req.query;
  const offset = (page - 1) * limit;
  console.log('Calculated offset:', offset);

  try {
    let queryStr = 'SELECT id, username, email, password_hash, first_name, last_name, created_at, updated_at FROM users';
    const params = [];
    
    // Ajouter la recherche si nécessaire
    let searchTerm = '';
    if (search) {
      queryStr += ' WHERE username LIKE ? OR email LIKE ? OR first_name LIKE ? OR last_name LIKE ?';
      searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }
    
    // Ajouter la pagination
    queryStr += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    
    console.log('Executing query:', queryStr, 'with params:', params);
    const users = await query(queryStr, params);
    console.log('Query results:', users);
    
    // Adapter le mapping pour le frontend
    const mappedUsers = users.map(u => ({
      id: u.id,
      username: u.username,
      email: u.email,
      passwordHash: u.password_hash,
      firstName: u.first_name,
      lastName: u.last_name,
      createdAt: u.created_at,
      updatedAt: u.updated_at
    }));
    
    // Compter le nombre total d'utilisateurs pour la pagination
    console.log('Counting total users...');
    let countQuery = 'SELECT COUNT(*) as total FROM users';
    if (search) {
      countQuery += ' WHERE username LIKE ? OR email LIKE ? OR first_name LIKE ? OR last_name LIKE ?';
    }
    const [countResult] = await query(countQuery, search ? [searchTerm, searchTerm, searchTerm, searchTerm] : []);
    
    res.status(200).json({
      success: true,
      data: mappedUsers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult.total,
        totalPages: Math.ceil(countResult.total / limit)
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs:', error);
    throw error;
  }
}

// Créer un nouvel utilisateur
async function handlePost(req, res) {
  const { username, email, password, firstName, lastName } = req.body;
  
  // Validation des champs obligatoires
  if (!username || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Tous les champs sont obligatoires',
      missingFields: {
        username: !username,
        email: !email,
        password: !password
      }
    });
  }

  try {
    // Vérifier si l'utilisateur existe déjà
    const existingUser = await query(
      'SELECT id FROM users WHERE email = ? OR username = ?',
      [email, username]
    );

    if (existingUser.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Cet email ou ce nom d\'utilisateur est déjà utilisé',
        field: 'emailOrUsername'
      });
    }

    // Hasher le mot de passe
    const bcrypt = await import('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insérer le nouvel utilisateur (sans is_active ni is_admin)
    const result = await query(
      `INSERT INTO users 
       (username, email, password_hash, first_name, last_name, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
      [username, email, hashedPassword, firstName || null, lastName || null]
    );

    // Récupérer l'utilisateur créé (sans le mot de passe)
    const [newUser] = await query(
      'SELECT id, username, email, first_name as firstName, last_name as lastName, created_at as createdAt, updated_at as updatedAt FROM users WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'Utilisateur créé avec succès',
      data: newUser
    });
  } catch (error) {
    console.error('Erreur lors de la création de l\'utilisateur:', error);
    throw error;
  }
}

// Mettre à jour un utilisateur existant
async function handlePut(req, res, id) {
  const { username, email, password, firstName, lastName, isActive, isAdmin } = req.body;
  
  // Vérifier que l'utilisateur existe
  const [user] = await query('SELECT id FROM users WHERE id = ?', [id]);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'Utilisateur non trouvé'
    });
  }

  try {
    // Vérifier si l'email ou le nom d'utilisateur est déjà utilisé par un autre utilisateur
    if (email || username) {
      const existingUser = await query(
        'SELECT id FROM users WHERE (email = ? OR username = ?) AND id != ?',
        [email || '', username || '', id]
      );

      if (existingUser.length > 0) {
        const isEmailMatch = existingUser[0].email === email;
        return res.status(409).json({
          success: false,
          message: isEmailMatch ? 'Cet email est déjà utilisé' : 'Ce nom d\'utilisateur est déjà pris',
          field: isEmailMatch ? 'email' : 'username'
        });
      }
    }

    // Préparer les champs à mettre à jour
    const updateFields = [];
    const params = [];

    if (username) {
      updateFields.push('username = ?');
      params.push(username);
    }
    
    if (email) {
      updateFields.push('email = ?');
      params.push(email);
    }
    
    if (password) {
      const bcrypt = await import('bcryptjs');
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      updateFields.push('password_hash = ?');
      params.push(hashedPassword);
    }
    
    if (firstName !== undefined) {
      updateFields.push('first_name = ?');
      params.push(firstName);
    }
    
    if (lastName !== undefined) {
      updateFields.push('last_name = ?');
      params.push(lastName);
    }
    
    if (isActive !== undefined) {
      updateFields.push('is_active = ?');
      params.push(isActive);
    }
    
    if (isAdmin !== undefined) {
      updateFields.push('is_admin = ?');
      params.push(isAdmin);
    }

    // S'il n'y a rien à mettre à jour
    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Aucune donnée à mettre à jour'
      });
    }

    // Ajouter la date de mise à jour
    updateFields.push('updated_at = NOW()');
    
    // Ajouter l'ID à la fin pour la clause WHERE
    params.push(id);

    // Exécuter la mise à jour
    await query(
      `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
      params
    );

    // Récupérer l'utilisateur mis à jour
    const [updatedUser] = await query(
      'SELECT id, username, email, first_name as firstName, last_name as lastName, is_active as isActive, is_admin as isAdmin, created_at as createdAt FROM users WHERE id = ?',
      [id]
    );

    res.status(200).json({
      success: true,
      message: 'Utilisateur mis à jour avec succès',
      data: updatedUser
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'utilisateur:', error);
    throw error;
  }
}

// Supprimer un utilisateur
async function handleDelete(req, res, id) {
  try {
    // Vérifier que l'utilisateur existe
    const [user] = await query('SELECT id FROM users WHERE id = ?', [id]);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    // Supprimer l'utilisateur
    await query('DELETE FROM users WHERE id = ?', [id]);

    res.status(200).json({
      success: true,
      message: 'Utilisateur supprimé avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'utilisateur:', error);
    throw error;
  }
}
