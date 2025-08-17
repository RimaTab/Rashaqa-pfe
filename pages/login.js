import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import FidaNavbar from '../components/RASHAQANavbar';
import styles from '../styles/Login.module.css';

export default function Login() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Validation
    const errors = {};
    if (!formData.email.trim()) {
      errors.email = 'L\'email est requis';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Veuillez entrer un email valide';
    }
    if (!formData.password) {
      errors.password = 'Le mot de passe est requis';
    }
    
    if (Object.keys(errors).length > 0) {
      setError(errors);
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Send login request to the API
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email.trim(),
          password: formData.password
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle API validation errors
        if (data.field) {
          setError(data.message || 'Erreur de validation');
          return;
        }
        throw new Error(data.message || 'Échec de la connexion');
      }

      // Save user data to localStorage
      localStorage.setItem('userData', JSON.stringify(data.user));
      
      // Show success message
      console.log('Connexion réussie:', data.user);
      
      // Check if there's a quiz in progress
      const hasQuizInProgress = localStorage.getItem('quizAnswers') !== null;
      
      // Rediriger vers le profil après connexion réussie
      if (hasQuizInProgress) {
        // Si l'utilisateur a un quiz en cours, le rediriger pour le terminer
        router.push('/welcome');
      } else {
        // Sinon, le rediriger vers son profil
        router.push('/profile');
      }
    } catch (err) {
      console.error('Erreur lors de la connexion:', err);
      setError('Une erreur est survenue lors de la connexion. Veuillez réessayer.');
    }
  };

  return (
    <>
      <div className={styles.container}>
        <div className={styles.loginContainer}>
          <div className={styles.formContent}>
            <h1 className={styles.title} dangerouslySetInnerHTML={{ __html: '<font style="vertical-align: inherit;">Connexion</font>' }}></h1>
            
            {Object.keys(error).length > 0 && typeof error === 'object' && (
              <div className={styles.error}>
                {Object.values(error).map((err, index) => (
                  <p key={index}>{err}</p>
                ))}
              </div>
            )}
            
            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="email">Adresse e-mail</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Entrez votre email"
                  className={`${styles.input} ${error.email ? styles.inputError : ''}`}
                  disabled={isLoading}
                  autoComplete="username"
                />
                {error && error.field === 'email' && (
                  <span className={styles.errorText}>{error.message}</span>
                )}
              </div>
              
              <div className={styles.formGroup}>
                <div className={styles.passwordLabelContainer}>
                  <label htmlFor="password">Mot de passe</label>
                  <Link href="/forgot-password" className={styles.forgotPasswordLink}>
                    Mot de passe oublié ?
                  </Link>
                </div>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Entrez votre mot de passe"
                  className={`${styles.input} ${error.password ? styles.inputError : ''}`}
                  disabled={isLoading}
                  autoComplete="current-password"
                />
                {error && error.field === 'password' && (
                  <span className={styles.errorText}>{error.message}</span>
                )}
              </div>
              
              <button 
                type="submit" 
                className={`${styles.button} ${isLoading ? styles.buttonLoading : ''}`}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <span className={styles.spinner}></span>
                    Connexion en cours...
                  </>
                ) : (
                  'Se connecter'
                )}
              </button>
            </form>
            
            <p className={styles.signupLink}>
              Vous n'avez pas de compte? <Link href="/signup">Créer un compte</Link>
            </p>
          </div>
          
          <div className={styles.imageContainer}>
            <img src="/login.webp" alt="Alimentation saine" />
          </div>
        </div>
      </div>
    </>
  );
}
