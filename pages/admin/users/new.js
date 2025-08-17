import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import AdminLayout from '@/components/admin/AdminLayout';
import adminUserService from '@/services/adminUserService';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  IconButton,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  CircularProgress,
  Avatar,
  Switch,
  FormControlLabel,
  Snackbar,
  Alert
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  Person as PersonIcon,
  Visibility,
  VisibilityOff,
  AdminPanelSettings as AdminIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';

// Schéma de validation avec Yup
const validationSchema = Yup.object().shape({
  username: Yup.string()
    .required("Le nom d'utilisateur est requis")
    .min(3, "Le nom d'utilisateur doit contenir au moins 3 caractères")
    .max(30, "Le nom d'utilisateur ne doit pas dépasser 30 caractères"),
  email: Yup.string()
    .email('Email invalide')
    .required("L'email est requis"),
  password: Yup.string()
    .required('Le mot de passe est requis')
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre'
    ),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password'), null], 'Les mots de passe doivent correspondre')
    .required('La confirmation du mot de passe est requise'),
  firstName: Yup.string()
    .max(50, 'Trop long!')
    .nullable(),
  lastName: Yup.string()
    .max(50, 'Trop long!')
    .nullable(),
  isAdmin: Yup.boolean()
    .default(false),
  isActive: Yup.boolean()
    .default(true)
});

export default function NewUser() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  const handleSubmit = async (values, { setSubmitting, setFieldError, resetForm }) => {
    try {
      setIsSubmitting(true);
      
      // Préparer les données pour l'API
      const userData = {
        username: values.username,
        email: values.email,
        password: values.password,
        firstName: values.firstName || null,
        lastName: values.lastName || null,
        isAdmin: values.isAdmin || false,
        isActive: values.isActive !== undefined ? values.isActive : true
      };
      
      // Appel au service pour créer l'utilisateur
      const response = await adminUserService.createUser(userData);
      
      if (response.success) {
        setSnackbar({
          open: true,
          message: 'Utilisateur créé avec succès',
          severity: 'success'
        });
        
        // Réinitialiser le formulaire après un court délai
        setTimeout(() => {
          resetForm();
          router.push('/admin/users');
        }, 1500);
      } else {
        throw new Error(response.message || "Erreur lors de la création de l'utilisateur");
      }
      
    } catch (error) {
      console.error('Erreur lors de la création de l\'utilisateur:', error);
      
      // Gestion des erreurs spécifiques
      if (error.message.includes('email')) {
        setFieldError('email', error.message);
      } else if (error.message.includes('username')) {
        setFieldError('username', error.message);
      } else {
        setSnackbar({
          open: true,
          message: error.message || 'Une erreur est survenue lors de la création de l\'utilisateur',
          severity: 'error'
        });
      }
    } finally {
      setIsSubmitting(false);
      setSubmitting(false);
    }
  };
  
  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const [avatarPreview, setAvatarPreview] = useState(null);

  const handleAvatarChange = (event, setFieldValue) => {
    const file = event.currentTarget.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
        setFieldValue('avatar', file);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <AdminLayout>
      <Head>
        <title>Nouvel Utilisateur - Admin</title>
      </Head>
      
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <IconButton onClick={() => router.back()} sx={{ mr: 2 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1">
            Nouvel Utilisateur
          </Typography>
        </Box>

        <Paper sx={{ p: 3 }}>
          <Formik
            initialValues={{
              username: '',
              email: '',
              password: '',
              confirmPassword: '',
              firstName: '',
              lastName: '',
              isAdmin: false,
              isActive: true
            }}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ values, errors, touched, handleChange, handleBlur, setFieldValue, isSubmitting }) => (
              <Form>
                <Grid container spacing={3}>
                  {/* Nom d'utilisateur */}
                  <Grid item xs={12} md={6}>
                    <Field
                      as={TextField}
                      fullWidth
                      name="username"
                      label="Nom d'utilisateur"
                      variant="outlined"
                      value={values.username}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.username && Boolean(errors.username)}
                      helperText={touched.username && errors.username}
                      required
                    />
                  </Grid>

                  {/* Email */}
                  <Grid item xs={12} md={6}>
                    <Field
                      as={TextField}
                      fullWidth
                      name="email"
                      type="email"
                      label="Email"
                      variant="outlined"
                      value={values.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.email && Boolean(errors.email)}
                      helperText={touched.email && errors.email}
                      required
                    />
                  </Grid>

                  {/* Password */}
                  <Grid item xs={12} md={6}>
                    <Field
                      as={TextField}
                      fullWidth
                      name="password"
                      label="Mot de passe"
                      type={showPassword ? 'text' : 'password'}
                      variant="outlined"
                      value={values.password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.password && Boolean(errors.password)}
                      helperText={
                        (touched.password && errors.password) || 
                        'Au moins 8 caractères, une majuscule, une minuscule et un chiffre'
                      }
                      required
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => setShowPassword(!showPassword)}
                              edge="end"
                            >
                              {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>

                  {/* Confirm Password */}
                  <Grid item xs={12} md={6}>
                    <Field
                      as={TextField}
                      fullWidth
                      name="confirmPassword"
                      label="Confirmer le mot de passe"
                      type={showConfirmPassword ? 'text' : 'password'}
                      variant="outlined"
                      value={values.confirmPassword}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.confirmPassword && Boolean(errors.confirmPassword)}
                      helperText={touched.confirmPassword && errors.confirmPassword}
                      required
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              edge="end"
                            >
                              {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>

                  {/* First Name */}
                  <Grid item xs={12} md={6}>
                    <Field
                      as={TextField}
                      fullWidth
                      name="firstName"
                      label="Prénom (optionnel)"
                      variant="outlined"
                      value={values.firstName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.firstName && Boolean(errors.firstName)}
                      helperText={touched.firstName && errors.firstName}
                    />
                  </Grid>

                  {/* Last Name */}
                  <Grid item xs={12} md={6}>
                    <Field
                      as={TextField}
                      fullWidth
                      name="lastName"
                      label="Nom (optionnel)"
                      variant="outlined"
                      value={values.lastName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.lastName && Boolean(errors.lastName)}
                      helperText={touched.lastName && errors.lastName}
                    />
                  </Grid>

                  {/* Admin Toggle */}
                  <Grid item xs={12} md={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={values.isAdmin}
                          onChange={(e) => setFieldValue('isAdmin', e.target.checked)}
                          color="primary"
                          name="isAdmin"
                        />
                      }
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <AdminIcon sx={{ mr: 1, color: values.isAdmin ? 'primary.main' : 'action' }} />
                          <Typography>Accès administrateur</Typography>
                        </Box>
                      }
                    />
                  </Grid>

                  {/* Active Toggle */}
                  <Grid item xs={12} md={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={values.isActive}
                          onChange={(e) => setFieldValue('isActive', e.target.checked)}
                          color="primary"
                          name="isActive"
                        />
                      }
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <CheckCircleIcon 
                            sx={{ 
                              mr: 1, 
                              color: values.isActive ? 'success.main' : 'action.disabled' 
                            }} 
                          />
                          <Typography>Compte actif</Typography>
                        </Box>
                      }
                    />
                  </Grid>

                  {/* Actions */}
                  <Grid item xs={12}>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 3 }}>
                      <Button
                        variant="outlined"
                        onClick={() => router.push('/admin/users')}
                        disabled={isSubmitting}
                      >
                        Annuler
                      </Button>
                      <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                        startIcon={isSubmitting ? <CircularProgress size={20} /> : <SaveIcon />}
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? 'Création...' : 'Créer l\'utilisateur'}
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
                
                {errors.submit && (
                  <Box mt={2}>
                    <Typography color="error">{errors.submit}</Typography>
                  </Box>
                )}
              </Form>
            )}
          </Formik>
        </Paper>
      </Box>
    </AdminLayout>
  );
}
