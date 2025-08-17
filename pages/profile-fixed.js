import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { 
  ArrowLeft, 
  Camera, 
  User, 
  Edit, 
  Settings, 
  Bell, 
  CreditCard, 
  Heart, 
  LogOut, 
  Loader2 
} from 'lucide-react';
import styles from '../styles/Profile.module.css';

// Profile tab component
const ProfileTab = ({ userData, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ ...userData });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdate(formData);
    setIsEditing(false);
  };

  return (
    <div className={styles.profileTab}>
      <div className={styles.profileHeader}>
        <h2>Informations personnelles</h2>
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className={styles.editButton}
        >
          {isEditing ? 'Annuler' : 'Modifier'}
        </button>
      </div>

      <form onSubmit={handleSubmit} className={styles.profileForm}>
        <div className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label htmlFor="firstName">Prénom</label>
            <input
              type="text"
              id="firstName"
              name="firstName"
              value={formData.firstName || ''}
              onChange={handleChange}
              className={styles.infoInput}
              readOnly={!isEditing}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="lastName">Nom</label>
            <input
              type="text"
              id="lastName"
              name="lastName"
              value={formData.lastName || ''}
              onChange={handleChange}
              className={styles.infoInput}
              readOnly={!isEditing}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email || ''}
              onChange={handleChange}
              className={styles.infoInput}
              readOnly={!isEditing}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="phone">Téléphone</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone || ''}
              onChange={handleChange}
              className={styles.infoInput}
              readOnly={!isEditing}
            />
          </div>
        </div>

        {isEditing && (
          <div className={styles.formActions}>
            <button type="submit" className={styles.saveButton}>
              Enregistrer les modifications
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

// Main Profile Component
export default function Profile() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('profile');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showWelcome, setShowWelcome] = useState(false);
  const [userData, setUserData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    birthDate: '',
    address: '',
    city: '',
    zipCode: '',
    country: 'Tunisie',
    weight: '',
    height: '',
    goal: '',
    activityLevel: '',
    dietaryRestrictions: '',
    createdAt: new Date().toISOString()
  });

  // Load user data from localStorage
  useEffect(() => {
    try {
      const savedData = localStorage.getItem('userData');
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        setUserData(prev => ({
          ...prev,
          ...parsedData
        }));
        
        if (router.query.registered === 'true' || parsedData.justRegistered) {
          setShowWelcome(true);
          const updatedData = { ...parsedData, justRegistered: false };
          localStorage.setItem('userData', JSON.stringify(updatedData));
          const newUrl = window.location.pathname;
          window.history.replaceState({}, '', newUrl);
        }
      }
    } catch (err) {
      console.error('Error loading user data:', err);
      setError('Erreur lors du chargement des données utilisateur');
    } finally {
      setIsLoading(false);
    }
  }, [router.query]);

  const tabs = [
    { id: 'profile', label: 'Profil', icon: <User size={20} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={20} /> },
    { id: 'payment', label: 'Paiement', icon: <CreditCard size={20} /> },
    { id: 'favorites', label: 'Favoris', icon: <Heart size={20} /> },
    { id: 'settings', label: 'Paramètres', icon: <Settings size={20} /> },
  ];

  const handleLogout = () => {
    try {
      localStorage.removeItem('userData');
      localStorage.removeItem('quizAnswers');
      router.push('/');
    } catch (err) {
      console.error('Logout error:', err);
      setError('Erreur lors de la déconnexion');
    }
  };

  const updateUserData = (newData) => {
    const updatedData = { ...userData, ...newData };
    setUserData(updatedData);
    localStorage.setItem('userData', JSON.stringify(updatedData));
  };

  // Hide welcome message after 5 seconds
  useEffect(() => {
    if (showWelcome) {
      const timer = setTimeout(() => setShowWelcome(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [showWelcome]);

  if (isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <Loader2 className={styles.loadingSpinner} />
        <p>Chargement de votre profil...</p>
      </div>
    );
  }

  return (
    <div className={styles.profilePage}>
      {showWelcome && (
        <div className={styles.welcomeBanner}>
          <p>Bienvenue sur votre espace personnel ! Votre profil a été créé avec succès.</p>
        </div>
      )}
      
      <div className={styles.profileContainer}>
        <Head>
          <title>Mon Profil - RASHAQA</title>
          <meta name="description" content="Gérez votre profil utilisateur" />
        </Head>
        
        <div className={styles.mainContent}>
          <aside className={styles.sidebar}>
            <div className={styles.userCard}>
              <div className={styles.userAvatar}>
                <User size={48} />
              </div>
              <h3 className={styles.userName}>
                {userData.firstName} {userData.lastName}
              </h3>
              <p className={styles.userEmail}>{userData.email}</p>
            </div>
            
            <nav className={styles.nav}>
              <ul>
                {tabs.map((tab) => (
                  <li key={tab.id}>
                    <button
                      className={`${styles.navButton} ${
                        activeTab === tab.id ? styles.active : ''
                      }`}
                      onClick={() => setActiveTab(tab.id)}
                    >
                      {tab.icon}
                      <span>{tab.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
              
              <div className={styles.navFooter}>
                <button className={styles.logoutButton} onClick={handleLogout}>
                  <LogOut size={20} className={styles.navIcon} />
                  <span>Déconnexion</span>
                </button>
                <p className={styles.appVersion}>Version 1.0.0</p>
              </div>
            </nav>
          </aside>
          
          <main className={styles.content}>
            <div className={styles.contentHeader}>
              <button 
                onClick={() => router.back()}
                className={styles.backButton}
                aria-label="Retour"
              >
                <ArrowLeft size={20} />
              </button>
              <h1>Mon Profil</h1>
            </div>

            {error && (
              <div className={styles.errorMessage}>
                {error}
              </div>
            )}

            <div className={styles.tabContent}>
              {activeTab === 'profile' && (
                <ProfileTab 
                  userData={userData} 
                  onUpdate={updateUserData} 
                />
              )}
              
              {activeTab === 'notifications' && (
                <div className={styles.tabPanel}>
                  <h2>Notifications</h2>
                  <p>Gérez vos préférences de notification ici.</p>
                </div>
              )}
              
              {activeTab === 'payment' && (
                <div className={styles.tabPanel}>
                  <h2>Paiement</h2>
                  <p>Gérez vos méthodes de paiement ici.</p>
                </div>
              )}
              
              {activeTab === 'favorites' && (
                <div className={styles.tabPanel}>
                  <h2>Favoris</h2>
                  <p>Vos éléments enregistrés apparaîtront ici.</p>
                </div>
              )}
              
              {activeTab === 'settings' && (
                <div className={styles.tabPanel}>
                  <h2>Paramètres</h2>
                  <p>Configurez vos paramètres de compte.</p>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
