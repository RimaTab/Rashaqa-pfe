import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { ArrowLeft, User, Settings, Bell, LogOut, Calendar, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import styles from '../styles/MealPlannerProfile.module.css';

export default function MealPlannerProfile() {
  const router = useRouter();
  const [userData, setUserData] = useState(null);
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [mealPlan, setMealPlan] = useState({});

  useEffect(() => {
    // Get user data from localStorage or API
    const storedUserData = localStorage.getItem('userData');
    if (storedUserData) {
      setUserData(JSON.parse(storedUserData));
    } else {
      // Redirect to login if no user data
      router.push('/login');
    }
  }, [router]);

  // Get week dates
  const getWeekDates = (date) => {
    const week = [];
    const startDate = new Date(date);
    const day = startDate.getDay();
    const diff = startDate.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    startDate.setDate(diff);

    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      week.push(currentDate);
    }
    return week;
  };

  const weekDates = getWeekDates(currentWeek);
  const weekStart = weekDates[0];
  const weekEnd = weekDates[6];

  const formatDate = (date) => {
    return date.toLocaleDateString('fr-FR', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric' 
    });
  };

  const getDayName = (date) => {
    return date.toLocaleDateString('fr-FR', { weekday: 'long' });
  };

  const navigateWeek = (direction) => {
    const newDate = new Date(currentWeek);
    newDate.setDate(newDate.getDate() + (direction * 7));
    setCurrentWeek(newDate);
  };

  const handleLogout = () => {
    localStorage.removeItem('userData');
    localStorage.removeItem('token');
    router.push('/login');
  };

  const mealTypes = [
    { 
      name: 'Petit Déjeuner', 
      icon: '🥐',
      key: 'breakfast'
    },
    { 
      name: 'Déjeuner', 
      icon: '🍽️',
      key: 'lunch'
    },
    { 
      name: 'Collation', 
      icon: '🍎',
      key: 'snack'
    },
    { 
      name: 'Dîner', 
      icon: '🍲',
      key: 'dinner'
    }
  ];

  if (!userData) {
    return <div className={styles.loading}>Chargement...</div>;
  }

  return (
    <>
      <Head>
        <title>Mon Planificateur de Repas - Fida</title>
        <meta name="description" content="Planifiez vos repas de la semaine" />
      </Head>

      <div className={styles.container}>
        {/* Header */}
        <header className={styles.header}>
          <div className={styles.headerContent}>
            <div className={styles.logo}>

              <span className={styles.logoText}>FIDA</span>
            </div>
            
            <nav className={styles.nav}>
              <a href="#" className={styles.navLink}>OUTILS MINCEUR</a>
              <a href="#" className={styles.navLink}>ACTUALITÉS</a>
              <a href="#" className={styles.navLink}>FORUM</a>
              <a href="#" className={styles.navLink}>ABONNEMENT</a>
              <a href="#" className={styles.navLink}>AIDE</a>
            </nav>

            <div className={styles.userSection}>
              <div className={styles.notificationBadge}>1</div>
              <div className={styles.languageFlags}>
                <span className={styles.flag}>🇫🇷</span>
                <span className={styles.flag}>🇬🇧</span>
              </div>
              <div className={styles.userMenu}>
                <User size={20} />
                <span>{userData.firstName}</span>
                <button onClick={handleLogout} className={styles.logoutBtn}>
                  <LogOut size={16} />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className={styles.main}>
          {/* Action Buttons */}
          <div className={styles.actionButtons}>
            <button className={styles.primaryBtn}>Créer un menu</button>
            <button className={styles.secondaryBtn}>Mes menus favoris</button>
            <button className={styles.tertiaryBtn}>Rechercher</button>
          </div>

          {/* Alert */}
          <div className={styles.alert}>
            <strong>Attention:</strong> les données saisies ou modifiées manuellement dans les cases ci-dessous peuvent être imprimées mais ne sont pas enregistrées.
          </div>

          {/* Week Navigation */}
          <div className={styles.weekNavigation}>
            <button onClick={() => navigateWeek(-1)} className={styles.navButton}>
              <ChevronLeft size={20} />
            </button>
            
            <h2 className={styles.weekTitle}>
              Période du {formatDate(weekStart)} au {formatDate(weekEnd)}
            </h2>
            
            <button onClick={() => navigateWeek(1)} className={styles.navButton}>
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Print Button */}
          <div className={styles.printSection}>
            <button className={styles.printBtn}>
              <Download size={16} />
              Imprimer mon menu
            </button>
            <a href="#" className={styles.templateLink}>
              Télécharger le modèle de menu vide à remplir
            </a>
          </div>

          {/* Meal Planning Grid */}
          <div className={styles.mealGrid}>
            {/* Header Row */}
            <div className={styles.gridHeader}>
              <div className={styles.dayColumn}></div>
              {mealTypes.map((meal) => (
                <div key={meal.key} className={styles.mealHeader}>
                  <div className={styles.mealIcon}>{meal.icon}</div>
                  <span className={styles.mealName}>{meal.name}</span>
                </div>
              ))}
            </div>

            {/* Days Rows */}
            {weekDates.map((date, dayIndex) => (
              <div key={dayIndex} className={styles.dayRow}>
                <div className={styles.dayLabel}>
                  <div className={styles.dayName}>
                    {getDayName(date).charAt(0).toUpperCase() + getDayName(date).slice(1)}
                  </div>
                  <div className={styles.dayDate}>
                    {formatDate(date)}
                  </div>
                </div>
                
                {mealTypes.map((meal) => (
                  <div key={meal.key} className={styles.mealCell}>
                    <textarea 
                      className={styles.mealInput}
                      placeholder={`Planifiez votre ${meal.name.toLowerCase()}`}
                      rows={4}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </main>
      </div>
    </>
  );
}
