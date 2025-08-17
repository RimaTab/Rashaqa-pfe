import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import adminRecipeService from '../../../..//services/adminRecipeService';
import axios from 'axios';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  TextField,
  Typography,
  Grid,
  Paper,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  FormControlLabel,
  Checkbox,
  Chip,
  InputAdornment,
  IconButton,
  CircularProgress,
  Alert,
  Snackbar,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  PhotoCamera as PhotoCameraIcon,
  AddPhotoAlternate as AddPhotoAlternateIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import { Formik, Form, Field, FieldArray, useFormikContext } from 'formik';
import * as Yup from 'yup';
import AdminLayout from '@/components/admin/AdminLayout';
import useAuth from '@/hooks/useAuth';

// Schéma de validation avec Yup
const recipeValidationSchema = Yup.object({
  id: Yup.number().required('ID requis'),
  image_url: Yup.string().required("L'image est requise"),
  titre: Yup.string().required('Le titre est requis'),
  difficulte: Yup.string().required('La difficulté est requise'),
  temps_preparation: Yup.number().min(0, 'Le temps doit être positif').required('Le temps de préparation est requis'),
  temps_cuisson: Yup.number().min(0, 'Le temps doit être positif').required('Le temps de cuisson est requis'),
  ingredients: Yup.string().required('Les ingrédients sont requis'),
  quantites: Yup.string().required('Les quantités sont requises'),
  preparation: Yup.string().required('La préparation est requise')
});

// Options pour les sélecteurs
const categories = [
  'Entrée',
  'Plat principal',
  'Dessert',
  'Apéritif',
  'Boisson',
  'Petit-déjeuner',
  'En-cas',
  'Sauce',
  'Accompagnement'
];

const difficulties = [
  { value: 'facile', label: 'Facile' },
  { value: 'moyen', label: 'Moyen' },
  { value: 'difficile', label: 'Difficile' }
];

const units = [
  'g', 'kg', 'ml', 'cl', 'L', 'c. à soupe', 'c. à café', 'pincée', 'unité', 'tranche', 'feuille'
];

// Composant pour le champ de tags
const TagsInput = ({ name, label, placeholder, ...props }) => {
  const { setFieldValue, values } = useFormikContext();
  const [inputValue, setInputValue] = useState('');
  
  const handleKeyDown = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && inputValue) {
      e.preventDefault();
      const newTag = inputValue.trim().replace(/,/g, '');
      if (newTag && !values.tags.includes(newTag)) {
        setFieldValue('tags', [...values.tags, newTag]);
      }
      setInputValue('');
    }
  };
  
  const handleDelete = (tagToDelete) => {
    setFieldValue('tags', values.tags.filter(tag => tag !== tagToDelete));
  };
  
  return (
    <div>
      <TextField
        fullWidth
        label={label}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          if (inputValue) {
            const newTag = inputValue.trim().replace(/,/g, '');
            if (newTag && !values.tags.includes(newTag)) {
              setFieldValue('tags', [...values.tags, newTag]);
            }
            setInputValue('');
          }
        }}
        placeholder={placeholder}
        margin="normal"
        InputProps={{
          startAdornment: values.tags.map((tag) => (
            <Chip
              key={tag}
              label={tag}
              onDelete={() => handleDelete(tag)}
              style={{ marginRight: 4, marginBottom: 4 }}
            />
          ))
        }}
        {...props}
      />
    </div>
  );
};

// Composant pour l'upload d'images
const ImageUpload = ({ name, label, error, helperText, ...props }) => {
  const { setFieldValue, values, touched, errors } = useFormikContext();
  const [preview, setPreview] = useState(values[name] || '');
  
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Vérifier le type de fichier
      if (!file.type.startsWith('image/')) {
        setFieldError(name, 'Veuvez sélectionner un fichier image valide');
        return;
      }
      
      // Vérifier la taille du fichier (max 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        setFieldError(name, 'L\'image ne doit pas dépasser 5MB');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadstart = () => {
        setFieldValue(`${name}Loading`, true);
      };
      reader.onloadend = () => {
        setPreview(reader.result);
        setFieldValue(name, reader.result);
        setFieldValue(`${name}Loading`, false);
        // Effacer les erreurs précédentes
        setFieldError(name, undefined);
      };
      reader.onerror = () => {
        setFieldError(name, 'Erreur lors de la lecture du fichier');
        setFieldValue(`${name}Loading`, false);
      };
      reader.readAsDataURL(file);
    }
  };
  
  // Fonction pour effacer l'image
  const handleRemoveImage = () => {
    setPreview('');
    setFieldValue(name, '');
  };
  
  const isError = (touched && touched[name] && errors && errors[name]) || error;
  const errorMessage = (touched && touched[name] && errors && errors[name]) || helperText;
  
  return (
    <Box>
      <input
        accept="image/*"
        style={{ display: 'none' }}
        id={`${name}-button-file`}
        type="file"
        onChange={handleImageChange}
      />
      <Box display="flex" flexDirection="column" gap={1}>
        <Box display="flex" gap={1} alignItems="center">
          <label htmlFor={`${name}-button-file`}>
            <Button
              variant="outlined"
              component="span"
              startIcon={<PhotoCameraIcon />}
              disabled={values[`${name}Loading`]}
              color={isError ? 'error' : 'primary'}
            >
              {values[`${name}Loading`] ? 'Chargement...' : label}
            </Button>
          </label>
          {preview && (
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={handleRemoveImage}
              size="small"
            >
              Supprimer
            </Button>
          )}
        </Box>
        
        {isError && (
          <FormHelperText error>{errorMessage}</FormHelperText>
        )}
        
        {preview ? (
          <Box mt={2} textAlign="center">
            <img
              src={preview}
              alt="Aperçu de l'image"
              style={{ 
                maxWidth: '100%', 
                maxHeight: 200, 
                borderRadius: 4,
                border: `2px solid ${isError ? theme.palette.error.main : 'transparent'}`
              }}
            />
          </Box>
        ) : (
          <Box 
            mt={2} 
            p={4} 
            border={2} 
            borderColor={isError ? 'error.main' : 'divider'} 
            borderRadius={1}
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            minHeight={100}
            bgcolor="action.hover"
          >
            <AddPhotoAlternateIcon fontSize="large" color={isError ? 'error' : 'disabled'} />
            <Typography variant="body2" color={isError ? 'error' : 'textSecondary'} align="center" mt={1}>
              {isError ? errorMessage : 'Aucune image sélectionnée'}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

const EditRecipePage = () => {
  const router = useRouter();
  const { id } = router.query;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { isAuthenticated, user } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [loading, setLoading] = useState(true);
  const [initialValues, setInitialValues] = useState({
    id: '',
    image_url: '',
    titre: '',
    difficulte: '',
    temps_preparation: '',
    temps_cuisson: '',
    ingredients: '',
    quantites: '',
    preparation: ''
  });
  const [uploading, setUploading] = useState(false);
  
  // Charger la recette à éditer
  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        setLoading(true);
        
        // Utiliser le service admin pour charger la recette depuis l'API
        const response = await adminRecipeService.getRecipeById(id);
        
        if (response.success && response.data) {
          const recipe = response.data;
          
          setInitialValues({
            id: recipe.id || '',
            image_url: recipe.image_url || '',
            titre: recipe.titre || '',
            difficulte: recipe.difficulte || '',
            temps_preparation: recipe.temps_preparation || '',
            temps_cuisson: recipe.temps_cuisson || '',
            ingredients: recipe.ingredients || '',
            quantites: recipe.quantites || '',
            preparation: recipe.preparation || ''
          });
        } else {
          throw new Error(response.message || 'Recette non trouvée');
        }
      } catch (error) {
        console.error('Erreur lors du chargement de la recette:', error);
        setSnackbar({
          open: true,
          message: error.message || 'Une erreur est survenue lors du chargement de la recette',
          severity: 'error'
        });
        router.push('/admin/recipes');
      } finally {
        setLoading(false);
      }
    };
    
    if (id) {
      fetchRecipe();
    }
  }, [id, router]);
  
  // Gérer la soumission du formulaire
  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      // Préparer les données pour l'API
      const recipeData = {
        id: values.id,
        image_url: values.image_url,
        titre: values.titre,
        difficulte: values.difficulte,
        temps_preparation: values.temps_preparation,
        temps_cuisson: values.temps_cuisson,
        ingredients: values.ingredients,
        quantites: values.quantites,
        preparation: values.preparation
      };
      
      // Appeler le service pour mettre à jour la recette
      const response = await adminRecipeService.updateRecipe(id, recipeData);
      
      if (response.success) {
        setSnackbar({
          open: true,
          message: 'Recette mise à jour avec succès !',
          severity: 'success'
        });
        
        // Rediriger vers la liste des recettes après un délai
        setTimeout(() => {
          router.push('/admin/recipes');
        }, 1500);
      } else {
        throw new Error(response.message || 'Erreur lors de la mise à jour de la recette');
      }
      
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la recette:', error);
      setSnackbar({
        open: true,
        message: error.message || 'Une erreur est survenue lors de la mise à jour de la recette',
        severity: 'error'
      });
    } finally {
      setSubmitting(false);
    }
  };
  
  // Gérer la navigation entre les étapes
  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };
  
  // Si l'utilisateur n'est pas authentifié, le composant PrivateRoute gérera la redirection
  if (!isAuthenticated) {
    return null;
  }
  
  // Fonction pour gérer les changements d'ingrédients
  const handleIngredientChange = (e, index) => {
    const { name, value } = e.target;
    const ingredients = [...values.ingredients];
    const fieldName = name.split('.')[2]; // Récupère le nom du champ (name, amount, unit)
    
    if (fieldName === 'amount') {
      ingredients[index][fieldName] = value === '' ? '' : Number(value);
    } else {
      ingredients[index][fieldName] = value;
    }
    
    setFieldValue('ingredients', ingredients);
  };
  
  // Fonction pour supprimer un ingrédient
  const removeIngredient = (index) => {
    const ingredients = [...values.ingredients];
    ingredients.splice(index, 1);
    setFieldValue('ingredients', ingredients);
  };

  const handleImageChange = async (e, setFieldValue) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await axios.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFieldValue('image_url', res.data.url);
    } catch (err) {
      alert("Erreur lors de l'upload de l'image");
    } finally {
      setUploading(false);
    }
  };
  
  if (loading) {
    return (
      <AdminLayout>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <CircularProgress />
        </Box>
      </AdminLayout>
    );
  }
  
  return (
    <AdminLayout>
      <Head>
        <title>Modifier la recette - Tableau de bord</title>
      </Head>
      
      <Box sx={{ flexGrow: 1, p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <IconButton onClick={() => router.back()} sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
            Modifier la recette
          </Typography>
        </Box>
        
        <Formik
          initialValues={initialValues}
          validationSchema={recipeValidationSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ values, errors, touched, isSubmitting, handleChange, handleBlur, setFieldValue }) => (
            <Form>
              <TextField
                fullWidth
                label="ID"
                name="id"
                type="number"
                value={values.id}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.id && Boolean(errors.id)}
                helperText={touched.id && errors.id}
                margin="normal"
              />
              <Box mb={2}>
                <Button
                  variant="outlined"
                  component="label"
                  disabled={uploading}
                >
                  {uploading ? 'Téléchargement...' : values.image_url ? 'Changer l\'image' : 'Importer une image'}
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={e => handleImageChange(e, setFieldValue)}
                  />
                </Button>
                {values.image_url && (
                  <Box mt={2}>
                    <img src={values.image_url} alt="Aperçu" style={{ maxWidth: 200, maxHeight: 200, borderRadius: 8 }} />
                  </Box>
                )}
                {touched.image_url && errors.image_url && (
                  <div style={{ color: 'red', marginTop: 8 }}>{errors.image_url}</div>
                )}
              </Box>
              <TextField
                fullWidth
                label="Titre de la recette"
                name="titre"
                value={values.titre}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.titre && Boolean(errors.titre)}
                helperText={touched.titre && errors.titre}
                margin="normal"
              />
              <TextField
                fullWidth
                label="Difficulté"
                name="difficulte"
                value={values.difficulte}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.difficulte && Boolean(errors.difficulte)}
                helperText={touched.difficulte && errors.difficulte}
                margin="normal"
              />
              <TextField
                fullWidth
                label="Temps de préparation (min)"
                name="temps_preparation"
                type="number"
                value={values.temps_preparation}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.temps_preparation && Boolean(errors.temps_preparation)}
                helperText={touched.temps_preparation && errors.temps_preparation}
                margin="normal"
              />
              <TextField
                fullWidth
                label="Temps de cuisson (min)"
                name="temps_cuisson"
                type="number"
                value={values.temps_cuisson}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.temps_cuisson && Boolean(errors.temps_cuisson)}
                helperText={touched.temps_cuisson && errors.temps_cuisson}
                margin="normal"
              />
              <TextField
                fullWidth
                label="Ingrédients (séparés par |)"
                name="ingredients"
                value={values.ingredients}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.ingredients && Boolean(errors.ingredients)}
                helperText={touched.ingredients && errors.ingredients}
                margin="normal"
              />
              <TextField
                fullWidth
                label="Quantités (séparées par |)"
                name="quantites"
                value={values.quantites}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.quantites && Boolean(errors.quantites)}
                helperText={touched.quantites && errors.quantites}
                margin="normal"
              />
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Préparation"
                name="preparation"
                value={values.preparation}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.preparation && Boolean(errors.preparation)}
                helperText={touched.preparation && errors.preparation}
                margin="normal"
              />
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={isSubmitting}
                startIcon={isSubmitting ? <CircularProgress size={20} /> : <SaveIcon />}
                sx={{ mt: 2 }}
              >
                Enregistrer
              </Button>
            </Form>
          )}
        </Formik>
      </Box>
      
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </AdminLayout>
  );
};

export default EditRecipePage;
