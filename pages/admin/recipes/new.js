import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import adminRecipeService from '../../../services/adminRecipeService';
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
  image_url: Yup.string().required("L'image est requise"),
  titre: Yup.string().required('Le titre est requis'),
  difficulte: Yup.string().required('La difficulté est requise'),
  temps_preparation: Yup.number().min(0, 'Le temps doit être positif').required('Le temps de préparation est requis'),
  temps_cuisson: Yup.number().min(0, 'Le temps doit être positif').required('Le temps de cuisson est requis'),
  ingredients: Yup.string().required('Les ingrédients sont requis'),
  quantites: Yup.string().required('Les quantités sont requises'),
  preparation: Yup.string().required('La préparation est requise')
});

// Données initiales du formulaire
const initialValues = {
  image_url: '',
  titre: '',
  difficulte: '',
  temps_preparation: '',
  temps_cuisson: '',
  ingredients: '',
  quantites: '',
  preparation: ''
};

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
  { value: 'g', label: 'Grammes (g)' },
  { value: 'kg', label: 'Kilogrammes (kg)' },
  { value: 'ml', label: 'Millilitres (ml)' },
  { value: 'l', label: 'Litres (l)' },
  { value: 'cac', label: 'Cuillère à café' },
  { value: 'cas', label: 'Cuillère à soupe' },
  { value: 'pincée', label: 'Pincée' },
  { value: 'unité', label: 'Unité' },
  { value: 'tranche', label: 'Tranche' },
  { value: 'verre', label: 'Verre' },
  { value: 'tasse', label: 'Tasse' },
  { value: 'poignée', label: 'Poignée' },
  { value: 'botte', label: 'Botte' },
  { value: 'feuille', label: 'Feuille' },
  { value: 'gousse', label: 'Gousse' },
  { value: 'branche', label: 'Branche' },
  { value: 'filet', label: 'Filet' },
  { value: 'sachet', label: 'Sachet' },
  { value: 'sans', label: 'Sans unité' }
];

// Composant pour le champ de tags
const TagsInput = ({ name, label, placeholder, ...props }) => {
  const { setFieldValue, values } = useFormikContext();
  const [inputValue, setInputValue] = useState('');
  
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      if (!values[name].includes(inputValue.trim())) {
        setFieldValue(name, [...values[name], inputValue.trim()]);
      }
      setInputValue('');
    }
  };
  
  const handleDelete = (tagToDelete) => {
    setFieldValue(
      name,
      values[name].filter(tag => tag !== tagToDelete)
    );
  };
  
  return (
    <FormControl fullWidth margin="normal">
      <TextField
        label={label}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder || 'Appuyez sur Entrée pour ajouter un tag'}
        variant="outlined"
        fullWidth
        InputProps={{
          startAdornment: values[name].map((tag, index) => (
            <Chip
              key={index}
              label={tag}
              onDelete={() => handleDelete(tag)}
              sx={{ mr: 1, mb: 1 }}
              size="small"
            />
          )),
        }}
        {...props}
      />
      <FormHelperText>Appuyez sur Entrée pour ajouter un tag</FormHelperText>
    </FormControl>
  );
};

// Composant pour l'upload d'images
const ImageUpload = ({ name, label, ...props }) => {
  const { setFieldValue, setFieldTouched, values, touched, errors } = useFormikContext();
  const [preview, setPreview] = useState(values[name] || '');
  const [error, setError] = useState('');
  
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Vérifier le type de fichier
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Format d\'image non supporté. Utilisez JPEG, PNG ou WebP.');
      return;
    }
    
    // Vérifier la taille du fichier (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('L\'image est trop volumineuse (max 5MB)');
      return;
    }
    
    const reader = new FileReader();
    
    reader.onloadstart = () => {
      setError('');
    };
    
    reader.onload = () => {
      setPreview(reader.result);
      setFieldValue(name, reader.result);
      setFieldTouched(name, true, false);
    };
    
    reader.onerror = () => {
      setError('Erreur lors de la lecture du fichier');
    };
    
    reader.readAsDataURL(file);
  };
  
  const handleRemoveImage = () => {
    setPreview('');
    setFieldValue(name, '');
    setFieldTouched(name, true, false);
  };
  
  const isError = (touched[name] && errors[name]) || error;
  
  return (
    <FormControl 
      fullWidth 
      margin="normal"
      error={!!isError}
    >
      <input
        accept="image/jpeg, image/png, image/webp"
        style={{ display: 'none' }}
        id="image-upload"
        type="file"
        onChange={handleImageChange}
      />
      <Box display="flex" flexDirection="column" gap={1}>
        <Box display="flex" gap={1} alignItems="center">
          <label htmlFor="image-upload">
            <Button
              variant="outlined"
              component="span"
              startIcon={<PhotoCameraIcon />}
              color={isError ? 'error' : 'primary'}
            >
              {label || 'Télécharger une image'}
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
        
        {(isError || error) && (
          <FormHelperText error>{error || errors[name]}</FormHelperText>
        )}
        
        {preview ? (
          <Box mt={2} textAlign="center">
            <img
              src={preview}
              alt="Aperçu"
              style={{ 
                maxWidth: '100%', 
                maxHeight: '200px', 
                borderRadius: '4px',
                border: `2px solid ${isError ? 'red' : 'transparent'}`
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
              {isError ? (error || errors[name]) : 'Aucune image sélectionnée'}
            </Typography>
          </Box>
        )}
      </Box>
    </FormControl>
  );
};

const NewRecipePage = () => {
  const router = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { isAuthenticated, user } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [uploading, setUploading] = useState(false);
  
  const steps = ['Informations de base', 'Ingrédients', 'Préparation', 'Options'];
  
  // Gérer la soumission du formulaire
  const handleSubmit = async (values, { setSubmitting, setFieldError }) => {
    try {
      const recipeData = {
        image_url: values.image_url,
        titre: values.titre,
        difficulte: values.difficulte,
        temps_preparation: values.temps_preparation,
        temps_cuisson: values.temps_cuisson,
        ingredients: values.ingredients,
        quantites: values.quantites,
        preparation: values.preparation
      };
      const response = await adminRecipeService.createRecipe(recipeData);
      if (response && response.success) {
        setSnackbar({
          open: true,
          message: 'Recette créée avec succès !',
          severity: 'success'
        });
        setTimeout(() => {
          router.push('/admin/recipes');
        }, 1500);
      } else {
        throw new Error(response.message || 'Erreur inconnue lors de la création de la recette');
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.message || 'Une erreur est survenue lors de la création de la recette',
        severity: 'error'
      });
      setSubmitting(false);
    }
  };
  
  // Gérer la navigation entre les étapes
  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };
  
  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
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
  
  // Si l'utilisateur n'est pas authentifié, le composant PrivateRoute gérera la redirection
  if (!isAuthenticated) {
    return null;
  }
  
  return (
    <AdminLayout>
      <Head>
        <title>Nouvelle recette - Tableau de bord</title>
      </Head>
      <Box sx={{ flexGrow: 1, p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <IconButton onClick={() => router.back()} sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
            Nouvelle recette
          </Typography>
        </Box>
        <Formik
          initialValues={initialValues}
          validationSchema={recipeValidationSchema}
          onSubmit={handleSubmit}
        >
          {({ values, errors, touched, isSubmitting, handleChange, handleBlur }) => (
            <Form>
              <TextField
                fullWidth
                label="URL de l'image"
                name="image_url"
                value={values.image_url}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.image_url && Boolean(errors.image_url)}
                helperText={touched.image_url && errors.image_url}
                margin="normal"
                placeholder="https://exemple.com/mon-image.jpg"
              />
                {values.image_url && (
                  <Box mt={2}>
                    <img src={values.image_url} alt="Aperçu" style={{ maxWidth: 200, maxHeight: 200, borderRadius: 8 }} />
                  </Box>
                )}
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

export default NewRecipePage;
