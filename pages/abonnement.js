import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import FidaNavbar from '../components/RASHAQANavbar';
import styles from '../styles/Abonnement.module.css';

export default function Abonnement() {
  const router = useRouter();
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    // Get user data from localStorage
    const storedUserData = localStorage.getItem('userData');
    if (storedUserData) {
      setUserData(JSON.parse(storedUserData));
    } else {
      router.push('/login');
    }
  }, [router]);

  if (!userData) {
    return <div className={styles.loading}>Chargement...</div>;
  }

  return (
    <>
      <Head>
        <title>Abonnement - Plans et Tarifs</title>
        <meta name="description" content="Choisissez votre plan d'abonnement" />
      </Head>
      
      <FidaNavbar />
      
      <div className={styles.container}>
        <div className={styles.plansContainer}>
          {/* Plan Essentiel */}
          <div className={styles.planCard}>
            <div className={styles.planHeader}>
              <h2 className={styles.planTitle}>ESSENTIEL</h2>
            </div>
            
            <div className={styles.planContent}>
              <div className={styles.featuresList}>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Compteur de calories</span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Journal alimentaire et sportif</span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Aliments personnalisés (maximum 30)</span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Repas favoris (maximum 10)</span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Calcul de l'IMC</span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Courbes de poids, tour de taille et moral</span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Listes de courses</span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Menus de la semaine</span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Partager avec des amis</span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Forum</span>
                </div>
              </div>
              
              <div className={styles.pricing}>
                <div className={styles.priceLabel}>Gratuit</div>
                <div className={styles.price}>0 DT</div>
              </div>
              
              <button className={styles.subscribeButton}>
                Créer mon compte / me connecter
              </button>
            </div>
          </div>

          {/* Plan Premium */}
          <div className={`${styles.planCard} ${styles.premiumCard}`}>
            <div className={styles.planHeader}>
              <div className={styles.premiumBadge}>
                <span className={styles.crown}>👑</span>
                <h2 className={styles.planTitle}>PREMIUM</h2>
              </div>
            </div>
            
            <div className={styles.planContent}>
              <div className={styles.featuresList}>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Compteur de calories</span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Journal alimentaire et sportif</span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Aliments personnalisés <strong>illimités</strong></span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Repas favoris <strong>illimités</strong></span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Calcul de l'IMC</span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Courbes de poids, tour de taille et moral</span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}>
                    <strong>Courbes et suivi de mesures personnalisées</strong>
                    <br />
                    <span className={styles.subFeature}>(ex : tour de cuisse, tour de bras etc...)</span>
                  </span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Listes de courses</span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Menus de la semaine</span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Partager avec des amis</span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}>Forum</span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}><strong>Définir des objectifs personnels</strong></span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}><strong>Bilan mensuel personnalisé</strong></span>
                </div>
                <div className={styles.feature}>
                  <span className={styles.featureText}><strong>Exporter les données en CSV</strong></span>
                </div>
              </div>
              
              <div className={styles.pricing}>
                <div className={styles.price}>18.50 DT / mois TTC</div>
              </div>
              
              <button className={`${styles.subscribeButton} ${styles.premiumButton}`}>
                S'abonner au Premium
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
