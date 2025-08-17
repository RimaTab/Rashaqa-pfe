// Service pour gérer les opérations CRUD des recettes dans l'admin
class AdminRecipeService {
  constructor() {
    this.baseUrl = '/api/admin/recipes';
  }

  // Récupérer toutes les recettes avec pagination et filtres
  async getRecipes(options = {}) {
    const { 
      page = 1, 
      limit = 10, 
      search = '', 
      menu_id = null 
    } = options;

    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString()
      });

      if (search) {
        params.append('search', search);
      }

      if (menu_id) {
        params.append('menu_id', menu_id.toString());
      }

      const response = await fetch(`${this.baseUrl}?${params}`);
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erreur lors de la récupération des recettes:', error);
      throw error;
    }
  }

  // Récupérer une recette spécifique par ID
  async getRecipeById(id) {
    try {
      if (!id) {
        throw new Error('ID de recette non fourni');
      }

      console.log(`Tentative de récupération de la recette avec l'ID: ${id}`);
      const response = await fetch(`${this.baseUrl}?id=${id}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Recette non trouvée');
        }
        // Essayer d'obtenir plus d'informations sur l'erreur
        let errorMessage = `Erreur HTTP: ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (e) {
          console.error('Erreur lors de la lecture du corps de la réponse d\'erreur:', e);
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('Réponse de l\'API pour getRecipeById:', data);
      
      if (!data) {
        throw new Error('Aucune donnée reçue du serveur');
      }
      
      return data;
    } catch (error) {
      console.error('Erreur lors de la récupération de la recette:', error);
      throw error;
    }
  }

  // Créer une nouvelle recette
  async createRecipe(recipeData) {
    try {
      console.log('Envoi de la requête de création de recette:', {
        url: this.baseUrl,
        method: 'POST',
        data: recipeData
      });
      
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(recipeData)
      });

      const responseData = await response.json().catch(() => ({}));
      
      console.log('Réponse de l\'API (statut', response.status, '):', responseData);

      if (!response.ok) {
        const errorMessage = responseData.error || 
                           responseData.message || 
                           `Erreur HTTP: ${response.status} - ${response.statusText}`;
        
        const error = new Error(errorMessage);
        error.status = response.status;
        error.response = responseData;
        throw error;
      }

      return responseData;
    } catch (error) {
      console.error('Erreur lors de la création de la recette:', error);
      throw error;
    }
  }

  // Mettre à jour une recette
  async updateRecipe(id, recipeData) {
    try {
      if (!id) {
        throw new Error('ID de recette non fourni pour la mise à jour');
      }
      
      console.log('Envoi de la requête de mise à jour de recette:', {
        url: `${this.baseUrl}?id=${id}`,
        method: 'PUT',
        data: recipeData
      });
      
      const response = await fetch(`${this.baseUrl}?id=${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(recipeData)
      });

      const responseData = await response.json().catch(() => ({}));
      console.log('Réponse de l\'API (statut', response.status, '):', responseData);

      if (!response.ok) {
        const errorMessage = responseData.error || 
                           responseData.message || 
                           `Erreur HTTP: ${response.status} - ${response.statusText}`;
        
        const error = new Error(errorMessage);
        error.status = response.status;
        error.response = responseData;
        throw error;
      }

      return responseData;
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la recette:', error);
      throw error;
    }
  }

  // Supprimer une recette
  async deleteRecipe(id) {
    try {
      const response = await fetch(`${this.baseUrl}?id=${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erreur lors de la suppression de la recette:', error);
      throw error;
    }
  }

  // Valider les données d'une recette
  validateRecipeData(recipeData) {
    const errors = [];

    if (!recipeData.titre || recipeData.titre.trim() === '') {
      errors.push('Le titre est obligatoire');
    }

    if (!recipeData.description || recipeData.description.trim() === '') {
      errors.push('La description est obligatoire');
    }

    if (recipeData.calories && (isNaN(recipeData.calories) || recipeData.calories < 0)) {
      errors.push('Les calories doivent être un nombre positif');
    }

    if (recipeData.menu_id && (isNaN(recipeData.menu_id) || recipeData.menu_id < 1)) {
      errors.push('L\'ID du menu doit être un nombre positif');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Formater les données d'une recette pour l'affichage
  formatRecipeForDisplay(recipe) {
    return {
      ...recipe,
      calories: recipe.calories || 0,
      allergenes: recipe.allergenes || '',
      allergenesArray: recipe.allergenes ? recipe.allergenes.split(',').map(a => a.trim()) : [],
      menu_id: recipe.menu_id || null
    };
  }

  // Formater les données d'une recette pour l'envoi à l'API
  formatRecipeForApi(recipeData) {
    return {
      titre: recipeData.titre?.trim(),
      description: recipeData.description?.trim(),
      calories: recipeData.calories ? parseInt(recipeData.calories) : 0,
      allergenes: Array.isArray(recipeData.allergenes) 
        ? recipeData.allergenes.join(', ') 
        : recipeData.allergenes || '',
      menu_id: recipeData.menu_id ? parseInt(recipeData.menu_id) : null
    };
  }
}

// Créer une instance unique du service
const adminRecipeService = new AdminRecipeService();

export default adminRecipeService;
