import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import FidaNavbar from '../components/RASHAQANavbar';
import styles from '../styles/Signup.module.css';

export default function Signup() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [quizData, setQuizData] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const [fieldErrors, setFieldErrors] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const clearFieldErrors = () => {
    setFieldErrors({
      username: '',
      email: '',
      password: '',
      confirmPassword: ''
    });
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = {
      username: '',
      email: '',
      password: '',
      confirmPassword: ''
    };

    if (!formData.username) {
      newErrors.username = 'Le nom d\'utilisateur est requis';
      isValid = false;
    }

    if (!formData.email) {
      newErrors.email = 'L\'email est requis';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Veuillez entrer un email valide';
      isValid = false;
    }

    if (!formData.password) {
      newErrors.password = 'Le mot de passe est requis';
      isValid = false;
    } else if (formData.password.length < 6) {
      newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères';
      isValid = false;
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
      isValid = false;
    }

    setFieldErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    clearFieldErrors();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    const apiUrl = '/api/auth/signup';
    const requestBody = {
      username: formData.username,
      email: formData.email,
      password: formData.password,
      firstName: formData.firstName,
      lastName: formData.lastName
    };

    console.log('Tentative d\'inscription avec les données:', requestBody);

    try {
      console.log('Envoi de la requête à:', apiUrl);
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      console.log('Réponse reçue, statut:', response.status);
      
      let data;
      try {
        data = await response.json();
        console.log('Données de la réponse:', data);
      } catch (jsonError) {
        console.error('Erreur lors de l\'analyse de la réponse JSON:', jsonError);
        throw new Error('Réserve du serveur invalide');
      }

      if (!response.ok) {
        console.error('Erreur de l\'API:', data);
        // Handle specific error cases
        if (data && data.code === 'USER_EXISTS') {
          // Update form state to show error under the specific field
          setFormData(prev => ({
            ...prev,
            errors: {
              ...prev.errors,
              [data.field]: data.message
            }
          }));
          // Focus the problematic field
          if (data.field === 'username') {
            document.getElementById('username')?.focus();
          } else if (data.field === 'email') {
            document.getElementById('email')?.focus();
          }
          return; // Don't throw error, let the form handle it
        }
        throw new Error(data.message || `Erreur HTTP: ${response.status}`);
      }

      // If coming from quiz, save quiz data to user profile
      if (quizData) {
        const userProfileData = {
          ...data.user,
          quizCompleted: true,
          quizAnswers: quizData,
          weight: quizData.weight || null,
          height: quizData.height || null,
          goal: quizData.objective || 'maintenir',
          activityLevel: quizData.activity || 'modéré',
          dietaryRestrictions: quizData.dietary_restrictions || []
        };
        
        // Save user data to localStorage
        localStorage.setItem('userData', JSON.stringify(userProfileData));
        localStorage.removeItem('quizAnswers');
        
        // Redirect to meal planner profile with quiz data
        router.push('/profile');
      } else {
        // Save basic user data and redirect to meal planner profile
        localStorage.setItem('userData', JSON.stringify(data.user));
        router.push('/profile');
      }
    } catch (err) {
      console.error('Erreur lors de l\'inscription:', err);
      
      // Gestion des erreurs spécifiques
      if (err.message.includes('User already exists') || err.message.includes('already exists')) {
        try {
          let errorData;
          // Essayer d'extraire les données d'erreur
          try {
            errorData = JSON.parse(err.message.replace('Error: ', ''));
          } catch (e) {
            errorData = { field: 'email' }; // Valeur par défaut si l'analyse échoue
          }
          
          if (errorData.field === 'email' || err.message.includes('email')) {
            setFieldErrors(prev => ({
              ...prev,
              email: 'Cet email est déjà utilisé par un autre compte'
            }));
          } else if (errorData.field === 'username' || err.message.includes('username')) {
            setFieldErrors(prev => ({
              ...prev,
              username: 'Ce nom d\'utilisateur est déjà pris'
            }));
          } else {
            setError('Un compte avec ces informations existe déjà');
          }
        } catch (parseError) {
          console.error('Erreur lors de l\'analyse du message d\'erreur:', parseError);
          setError('Une erreur est survenue lors de l\'inscription. Veuillez réessayer.');
        }
      } else if (err.message.includes('NetworkError') || err.message.includes('Failed to fetch')) {
        setError('Impossible de se connecter au serveur. Vérifiez votre connexion Internet.');
      } else {
        setError(`Erreur: ${err.message || 'Une erreur est survenue lors de l\'inscription. Veuillez réessayer.'}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Check if user is coming from quiz
  useEffect(() => {
    if (router.query.fromQuiz === 'true') {
      const savedQuizData = localStorage.getItem('quizAnswers');
      if (savedQuizData) {
        setQuizData(JSON.parse(savedQuizData));
      }
    }
  }, [router.query]);

  return (
    <>
      <div className={styles.container}>
        <div className={styles.formContainer}>
          <div className={styles.formContent}>
            <h1 className={styles.title}>
              <span style={{ color: 'var(--primary)' }}>
                {quizData ? 'Finalisez votre inscription' : 'Créer un compte'}
              </span>
            </h1>
            <p className={styles.subtitle}>
              {quizData 
                ? 'Complétez votre inscription pour accéder à votre plan personnalisé' 
                : 'Rejoignez RASHAQA pour accéder à nos recettes et plans nutritionnels'}
            </p>
            
            {error && <div className={styles.error}>{error}</div>}
            
            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="username">Nom d'utilisateur</label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Nom d'utilisateur"
                  className={`${styles.input} ${fieldErrors.username ? styles.inputError : ''}`}
                  required
                />
                {fieldErrors.username && (
                  <p className={styles.errorText}>{fieldErrors.username}</p>
                )}
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="firstName">Prénom</label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="Votre prénom"
                  className={styles.input}
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="lastName">Nom de famille</label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Votre nom de famille"
                  className={styles.input}
                />
              </div>
              
              <div className={styles.formGroup}>
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Votre email"
                  className={`${styles.input} ${fieldErrors.email ? styles.inputError : ''}`}
                  required
                />
                {fieldErrors.email && (
                  <p className={styles.errorText}>{fieldErrors.email}</p>
                )}
              </div>
              
              <div className={styles.formGroup}>
                <label htmlFor="password">Mot de passe</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="cree votre mot de passe"
                  className={styles.input}
                  minLength="6"
                  required
                />
                <div className={styles.helperText}>
                 Le mot de passe doit contenir au moins 6 caractères
                </div>
              </div>
              
              <div className={styles.formGroup}>
                <label htmlFor="confirmPassword">Confirmer Mot de Passe*</label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirmer le mot de passe"
                  className={styles.input}
                  minLength="6"
                  required
                />
              </div>
              
              <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
                <button 
                  type="submit" 
                  className={styles.submitButton}
                  disabled={isLoading}>
                  {isLoading ? (
                    <span>Chargement...</span>
                  ) : quizData ? (
                    <button class="bg-rose-500 hover:bg-rose-500 text-white font-semibold px-6 py-2 rounded-full shadow">Finaliser mon inscription</button>
                  
                  ) : (
                    <button class="bg-rose-500 hover:bg-rose-500 text-white font-semibold px-6 py-2 rounded-full shadow">Créer mon compte</button>
                  )}
                </button>

                <p className={styles.termsText}>
                  En créant un compte, vous acceptez nos{" "}
                  <a href="#" className={styles.link}>Conditions d'utilisation</a> et notre{" "}
                  <a href="#" className={styles.link}>Politique de confidentialité</a>.
                </p>

                <p className={styles.loginLink}>
                  Vous avez déjà un compte ?{" "}
                  <Link 
                    href="/login" 
                    className={styles.loginLinkText}
                    onClick={(e) => {
                      // If coming from quiz, pass the quiz data to login
                      if (quizData) {
                        e.preventDefault();
                        router.push({
                          pathname: '/login',
                          query: { fromQuiz: 'true' }
                        });
                      }
                    }}
                  >
                    Connectez-vous
                  </Link>
                </p>
              </div>
            </form>
          </div>
          
          {/* Image */}
          <div className={styles.imageContainer}>
            <img src="/login.webp" alt="Inscription" />
          </div>
        </div>
      </div>
    </>
  );
}