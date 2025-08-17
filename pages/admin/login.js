import { useState, useEffect } from 'react';
import { styled } from '@mui/material/styles';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  TextField,
  Typography,
  Avatar,
  Container,
  InputAdornment,
  IconButton,
  Alert,
  CircularProgress,
  Paper,
  useTheme,
  useMediaQuery,
  Fade,
  Zoom
} from '@mui/material';
import {
  Lock as LockIcon,
  Visibility,
  VisibilityOff,
  ArrowBack as ArrowBackIcon,
  Person as PersonIcon,
  Error as ErrorIcon
} from '@mui/icons-material';
import useAuth from '../../hooks/useAuth';

const StyledContainer = styled(Container)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '100vh',
  padding: theme.spacing(3),
}));

const StyledCard = styled(Card)(({ theme }) => ({
  width: '100%',
  maxWidth: 450,
  padding: theme.spacing(4),
  boxShadow: theme.shadows[10],
  borderRadius: theme.shape.borderRadius * 2,
}));

const AdminLogin = () => {
  const router = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { isAuthenticated, login, isLoading } = useAuth();

  // Handle redirection after successful login
  useEffect(() => {
    // Only redirect if we have a success state from the login function
    if (isAuthenticated && formData.username && formData.password) {
      router.push('/admin');
    }
  }, [isAuthenticated, formData, router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      // Simulation d'un appel API pour l'authentification
      // Dans une application réelle, vous feriez un appel à votre API
      const response = await new Promise((resolve) => 
        setTimeout(() => resolve({
          success: formData.username === 'admin' && formData.password === 'admin123',
          token: 'dummy-jwt-token',
          user: {
            id: 1,
            username: formData.username,
            email: 'admin@example.com',
            role: 'admin',
            name: 'Administrateur'
          }
        }), 1000)
      );
      
      if (response.success) {
        // Connecter l'utilisateur
        login(response.token, response.user);
      } else {
        throw new Error('Nom d\'utilisateur ou mot de passe incorrect');
      }
    } catch (err) {
      setError(err.message || 'Une erreur est survenue lors de la connexion');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Afficher un indicateur de chargement pendant la vérification de l'authentification
  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          backgroundColor: theme.palette.background.default,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <Head>
        <title>Connexion Admin - Tableau de bord</title>
        <meta name="description" content="Page de connexion à l'administration" />
      </Head>
      
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: theme.palette.background.default,
          backgroundImage: 'linear-gradient(45deg, #f5f7fa 0%, #e4e8f0 100%)',
          padding: theme.spacing(3),
        }}
      >
        <StyledContainer component="main" maxWidth="sm">
          <Box sx={{ width: '100%', maxWidth: 500, mx: 'auto' }}>
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Typography
                component="h1"
                variant="h4"
                sx={{
                  fontWeight: 700,
                  color: 'primary.main',
                  mb: 1,
                }}
              >
                Tableau de bord
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Veuillez vous connecter pour accéder à l'administration
              </Typography>
            </Box>
            
            <Fade in={!isLoading}>
              <Paper 
                elevation={isMobile ? 0 : 4} 
                sx={{ 
                  p: 4, 
                  borderRadius: 3,
                  position: 'relative',
                  overflow: 'hidden',
                  '&:before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 4,
                    background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                  }
                }}
              >
              <Box sx={{ textAlign: 'center', mb: 3 }}>
                <Avatar
                  sx={{
                    width: 60,
                    height: 60,
                    mx: 'auto',
                    mb: 1,
                    bgcolor: 'primary.main',
                  }}
                >
                  <PersonIcon fontSize="large" />
                </Avatar>
                <Typography component="h2" variant="h6">
                  Connexion administrateur
                </Typography>
              </Box>
              
              {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                  {error}
                </Alert>
              )}
              
              <Box component="form" onSubmit={handleSubmit} noValidate>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  id="username"
                  label="Nom d'utilisateur"
                  name="username"
                  autoComplete="username"
                  autoFocus
                  value={formData.username}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  sx={{ mb: 2 }}
                />
                
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  name="password"
                  label="Mot de passe"
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          disabled={isSubmitting}
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                
                <Zoom in={!isLoading} style={{ transitionDelay: '50ms' }}>
                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    size="large"
                    sx={{
                      mt: 3,
                      mb: 2,
                      py: 1.5,
                      fontSize: '1rem',
                      fontWeight: 600,
                      borderRadius: 2,
                      textTransform: 'none',
                      boxShadow: '0 4px 14px 0 rgba(0, 118, 255, 0.39)',
                      '&:hover': {
                        transform: 'translateY(-1px)',
                        boxShadow: '0 6px 20px 0 rgba(0, 118, 255, 0.23)',
                      },
                      transition: 'all 0.2s ease',
                    }}
                    disabled={isSubmitting || isLoading}
                  >
                    {isLoading ? (
                      <CircularProgress size={24} color="inherit" />
                    ) : (
                      'Se connecter'
                    )}
                  </Button>
                </Zoom>

                <Zoom in={!isLoading} style={{ transitionDelay: '100ms' }}>
                  <Box sx={{ mt: 2, textAlign: 'center' }}>
                    <Link href="/" passHref>
                      <Button
                        startIcon={<ArrowBackIcon />}
                        size="small"
                        sx={{ 
                          textTransform: 'none',
                          color: 'text.secondary',
                          '&:hover': {
                            color: 'primary.main',
                            backgroundColor: 'transparent',
                          }
                        }}
                        disabled={isSubmitting || isLoading}
                      >
                        Retour au site
                      </Button>
                    </Link>
                  </Box>
                </Zoom>

                {error && (
                  <Zoom in={!!error}>
                    <Box 
                      sx={{
                        mt: 2,
                        display: 'flex',
                        alignItems: 'center',
                        color: 'error.main',
                        '& svg': {
                          mr: 1
                        }
                      }}
                    >
                      <ErrorIcon fontSize="small" />
                      <Typography variant="body2">
                        {error}
                      </Typography>
                    </Box>
                  </Zoom>
                )}
              </Box>
            </Paper>
          </Fade>
            
          <Fade in={!isLoading}>
            <Box sx={{ mt: 4, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                &copy; {new Date().getFullYear()} Tous droits réservés
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                Version {process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0'}
              </Typography>
            </Box>
          </Fade>
          </Box>
        </StyledContainer>
      </Box>
    </>
  );
};

// Marquer la page comme publique pour éviter la redirection de connexion
AdminLogin.isPublic = true;

export default AdminLogin;
