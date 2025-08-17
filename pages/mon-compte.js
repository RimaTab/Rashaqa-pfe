import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { 
  User, 
  Settings, 
  MessageSquare, 
  Bell, 
  CreditCard, 
  Trash2,
  Eye,
  EyeOff,
  Save
} from 'lucide-react';
import FidaNavbar from '../components/RASHAQANavbar';
import styles from '../styles/MonCompte.module.css';

export default function MonCompte() {
  const router = useRouter();
  const [userData, setUserData] = useState(null);
  const [activeSection, setActiveSection] = useState('mes-informations');
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    pseudo: '',
    email: '',
    newPassword: '',
    confirmPassword: '',
    newsletter: false
  });

  useEffect(() => {
    // Get user data from localStorage
    const storedUserData = localStorage.getItem('userData');
    if (storedUserData) {
      const user = JSON.parse(storedUserData);
      setUserData(user);
      setFormData({
        pseudo: user.username || user.firstName || '',
        email: user.email || '',
        newPassword: '',
        confirmPassword: '',
        newsletter: false
      });
    } else {
      router.push('/login');
    }
  }, [router]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = () => {
    // Update user data in localStorage
    const updatedUserData = {
      ...userData,
      username: formData.pseudo,
      email: formData.email
    };
    
    localStorage.setItem('userData', JSON.stringify(updatedUserData));
    setUserData(updatedUserData);
    
    alert('Informations mises à jour avec succès !');
  };

  if (!userData) {
    return <div className={styles.loading}>Chargement...</div>;
  }

  const menuItems = [
    {
      id: 'mes-informations',
      label: 'Mes informations',
      icon: <User size={18} />
    },
    {
      id: 'forum-messagerie',
      label: 'Forum / Messagerie / Actualités',
      icon: <MessageSquare size={18} />
    },
    {
      id: 'abonnement',
      label: 'Mon abonnement / mes commandes',
      icon: <CreditCard size={18} />
    },
    {
      id: 'supprimer',
      label: 'Supprimer mon compte',
      icon: <Trash2 size={18} />
    }
  ];

  return (
    <>
      <Head>
        <title>Mon Compte - Fida</title>
        <meta name="description" content="Gérez votre compte personnel" />
      </Head>

      <div className={styles.container}>
        <FidaNavbar />
        
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Mon compte</h1>
        </div>
        
        <div className={styles.mainLayout}>
          {/* Sidebar */}
          <aside className={styles.sidebar}>
            <div className={styles.sidebarHeader}>

              <h2 className={styles.sidebarTitle}>Gérer mon compte</h2>
            </div>
            
            <nav className={styles.sidebarNav}>
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`${styles.navButton} ${
                    activeSection === item.id ? styles.navButtonActive : ''
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </aside>

          {/* Main Content */}
          <main className={styles.mainContent}>
            {activeSection === 'mes-informations' && (
              <div className={styles.contentSection}>
                <div className={styles.alertBox}>
                  <strong>Attention :</strong> Votre compte ne bénéficie pas de toutes les fonctionnalités du site ! 
                  <a href="#" className={styles.upgradeLink}>Mettre à niveau maintenant</a>
                </div>

                <div className={styles.formSection}>
                  <h3 className={styles.sectionTitle}>Mes informations</h3>
                  
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>Pseudo</label>
                      <input
                        type="text"
                        name="pseudo"
                        value={formData.pseudo}
                        onChange={handleInputChange}
                        className={styles.formInput}
                        placeholder="Votre pseudo"
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>Nouveau mot de passe</label>
                      <div className={styles.passwordGroup}>
                        <input
                          type={showPassword ? "text" : "password"}
                          name="newPassword"
                          value={formData.newPassword}
                          onChange={handleInputChange}
                          className={styles.formInput}
                          placeholder="Minimum 6 minuscules, majuscules, chiffres et caractères spéciaux parmi _#*!?="
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className={styles.passwordToggle}
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                      <div className={styles.passwordHint}>
                        Minimum 6 minuscules, majuscules, chiffres et caractères spéciaux parmi _#*!?=
                      </div>
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>Confirmation du nouveau mot de passe</label>
                      <input
                        type={showPassword ? "text" : "password"}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        className={styles.formInput}
                        placeholder="Confirmez votre mot de passe"
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>Email *</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className={styles.formInput}
                        placeholder="votre@email.com"
                        required
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <div className={styles.checkboxGroup}>
                        <input
                          type="checkbox"
                          id="newsletter"
                          name="newsletter"
                          checked={formData.newsletter}
                          onChange={handleInputChange}
                          className={styles.checkbox}
                        />
                        <label htmlFor="newsletter" className={styles.checkboxLabel}>
                          Je souhaite recevoir par email la newsletter de MenuNature.com
                        </label>
                      </div>
                    </div>

                    <div className={styles.formFooter}>
                      <div className={styles.requiredNote}>* Champs obligatoires</div>
                      <button onClick={handleSave} className={styles.saveButton}>
                        <Save size={18} />
                        Enregistrer
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'forum-messagerie' && (
              <div className={styles.contentSection}>
                <h3 className={styles.sectionTitle}>Forum / Messagerie / Actualités</h3>
                <div className={styles.placeholderContent}>
                  <MessageSquare size={48} />
                  <p>Gestion des messages et actualités</p>
                  <p>Cette section vous permettra de gérer vos messages du forum et vos préférences de communication.</p>
                </div>
              </div>
            )}

            {activeSection === 'abonnement' && (
              <div className={styles.contentSection}>
                <h3 className={styles.sectionTitle}>Mon abonnement / mes commandes</h3>
                <div className={styles.placeholderContent}>
                  <CreditCard size={48} />
                  <p>Gestion de l'abonnement</p>
                  <p>Consultez votre abonnement actuel et l'historique de vos commandes.</p>
                </div>
              </div>
            )}

            {activeSection === 'supprimer' && (
              <div className={styles.contentSection}>
                <h3 className={styles.sectionTitle}>Supprimer mon compte</h3>
                <div className={styles.dangerZone}>
                  <div className={styles.warningBox}>
                    <Trash2 size={24} />
                    <div>
                      <h4>Attention : Action irréversible</h4>
                      <p>La suppression de votre compte entraînera la perte définitive de toutes vos données.</p>
                    </div>
                  </div>
                  <button className={styles.dangerButton}>
                    <Trash2 size={18} />
                    Supprimer définitivement mon compte
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </>
  );
}
