import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import FidaNavbar from '../components/RASHAQANavbar';
import styles from '../styles/Messages.module.css';

export default function Messages() {
  const router = useRouter();
  const [userData, setUserData] = useState(null);
  const [selectedUser, setSelectedUser] = useState('');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    // Get user data from localStorage
    const storedUserData = localStorage.getItem('userData');
    if (storedUserData) {
      setUserData(JSON.parse(storedUserData));
    } else {
      router.push('/login');
    }
  }, [router]);

  const handleSendMessage = () => {
    if (selectedUser && message.trim()) {
      const newMessage = {
        id: Date.now(),
        to: selectedUser,
        content: message,
        timestamp: new Date().toLocaleString(),
        from: userData?.nom || 'Moi'
      };
      
      setMessages([...messages, newMessage]);
      setMessage('');
      alert('Message envoyé avec succès !');
    } else {
      alert('Veuillez sélectionner un utilisateur et saisir un message.');
    }
  };

  if (!userData) {
    return <div className={styles.loading}>Chargement...</div>;
  }

  return (
    <>
      <Head>
        <title>Messagerie et Amis</title>
        <meta name="description" content="Messagerie et gestion des amis" />
      </Head>
      
      <FidaNavbar />
      
      <div className={styles.container}>
        <div className={styles.mainContent}>
          {/* Sidebar */}
          <div className={styles.sidebar}>
            <div className={styles.sidebarHeader}>
              <div className={styles.logoSection}>

                <h2 className={styles.title}>Messagerie et Amis</h2>
              </div>
              <div className={styles.settingsIcon}>⚙️</div>
            </div>

            <div className={styles.menuList}>
              <div className={styles.menuItem}>
                <span className={styles.menuText}>Nouveau message</span>
              </div>
              
              <div className={styles.menuItem}>
                <span className={styles.menuText}>Boîte de réception</span>
                <span className={styles.notificationBadge}>1</span>
              </div>
              
              <div className={styles.menuItem}>
                <span className={styles.menuText}>Envoyer une demande d'ami</span>
              </div>
              
              <div className={styles.menuItem}>
                <span className={styles.menuText}>Demandes d'ami en attente</span>
              </div>
              
              <div className={styles.menuItem}>
                <span className={styles.menuText}>Mes contacts :</span>
              </div>
            </div>

            <div className={styles.contactsSection}>
              <div className={styles.contactsBox}>
                <p className={styles.forumText}>
                  <em>Rendez-vous sur le <strong>Forum</strong> pour rencontrer d'autres membres de la communauté.</em>
                </p>
              </div>
              
              <div className={styles.blackList}>
                <span className={styles.blackListText}>Liste noire</span>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className={styles.contentArea}>
            <div className={styles.messageHeader}>
              <h3 className={styles.messageTitle}>Nouveau message privé</h3>
            </div>

            <div className={styles.messageForm}>
              <div className={styles.contactInfo}>
                <span className={styles.contactText}>
                  Contacter un <strong>utilisateur inscrit sur MenuNature.com</strong> :
                </span>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Pseudo :</label>
                <input
                  type="text"
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                  className={styles.pseudoInput}
                  placeholder="Nom d'utilisateur"
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Message :</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className={styles.messageTextarea}
                  placeholder="Tapez votre message ici..."
                  rows={8}
                />
              </div>

              <div className={styles.buttonContainer}>
                <button 
                  onClick={handleSendMessage}
                  className={styles.sendButton}
                >
                  Envoyer
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
