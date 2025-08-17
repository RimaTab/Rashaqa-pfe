import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import {
  Calendar,
  Calculator,
  BookOpen,
  BarChart3,
  TrendingUp,
  Activity,
  Utensils,
  Scale
} from 'lucide-react';
import FidaNavbar from '../components/RASHAQANavbar';
import styles from '../styles/Profile.module.css';
import enhancedStyles from '../styles/MealPlannerEnhanced.module.css';

export default function Profile() {
  const router = useRouter();
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const storedUserData = localStorage.getItem('userData');
    if (storedUserData) {
      setUserData(JSON.parse(storedUserData));
    } else {
      router.push('/login');
    }
  }, [router]);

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
        {/* FIDA Navbar */}
        <FidaNavbar />

        {/* Main Content */}
        <main className={styles.main}>
          {/* Welcome Section */}
          <div className={styles.welcomeSection}>
            <h1 className={styles.pageTitle}>Mon Planificateur de Repas</h1>
            <p className={styles.pageSubtitle}>Organisez vos repas de la semaine facilement</p>
          </div>

          {/* Action Buttons */}
          <div className={styles.actionButtons}>
            <button className={styles.primaryBtn}>
              <span className={styles.btnIcon}>➕</span>
              Créer un menu
            </button>
            <button className={styles.secondaryBtn}>
              <span className={styles.btnIcon}>⭐</span>
              Mes menus favoris
            </button>
            <button className={styles.tertiaryBtn}>
              <span className={styles.btnIcon}>🔍</span>
              Rechercher
            </button>
            <button className={styles.quaternaryBtn}>
              <span className={styles.btnIcon}>📊</span>
              Statistiques
            </button>
          </div>

          {/* Week Navigation */}
          <div className={styles.weekNavigationContainer}>
            <div className={styles.weekNavigation}>
              <button onClick={() => navigateWeek(-1)} className={styles.navButton} title="Semaine précédente">
                <ChevronLeft size={20} />
              </button>
              
              <div className={styles.weekInfo}>
                <h2 className={styles.weekTitle}>
                  Période du {formatDate(weekStart)} au {formatDate(weekEnd)}
                </h2>
                <p className={styles.weekSubtitle}>
                  Semaine {Math.ceil((weekStart.getTime() - new Date(weekStart.getFullYear(), 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000))}
                </p>
              </div>
              
              <button onClick={() => navigateWeek(1)} className={styles.navButton} title="Semaine suivante">
                <ChevronRight size={20} />
              </button>
            </div>

            {/* Quick Actions */}
            <div className={styles.quickActions}>
              <button className={styles.printBtn}>
                <Download size={16} />
                Imprimer
              </button>
              <button className={styles.saveBtn}>
                <span className={styles.btnIcon}>💾</span>
                Sauvegarder
              </button>
              <button className={styles.clearBtn}>
                <span className={styles.btnIcon}>🗑️</span>
                Effacer
              </button>
            </div>
          </div>

          {/* Alert */}
          <div className={styles.alert}>
            <span className={styles.alertIcon}>⚠️</span>
            <div className={styles.alertContent}>
              <strong>Information importante:</strong> Les données saisies peuvent être imprimées mais ne sont pas automatiquement sauvegardées. Utilisez le bouton "Sauvegarder" pour conserver vos modifications.
            </div>
          </div>

          {/* Template Link */}
          <div className={styles.templateSection}>
            <a href="#" className={styles.templateLink}>
              📄 Télécharger le modèle de menu vide à remplir
            </a>
          </div>

          {/* Meal Planning Grid */}
          <div className={styles.mealPlannerContainer}>
            <div className={styles.mealPlannerHeader}>
              <h3 className={styles.plannerTitle}>📅 Planification des Repas</h3>
              <div className={styles.plannerStats}>
                <span className={styles.statItem}>🍽️ 28 repas planifiés</span>
                <span className={styles.statItem}>✅ 85% complété</span>
              </div>
            </div>

            <div className={styles.mealGrid}>
              {/* Header Row */}
              <div className={styles.gridHeader}>
                <div className={styles.dayColumnHeader}>
                  <span className={styles.headerTitle}>Jour</span>
                </div>
                {mealTypes.map((meal) => (
                  <div key={meal.key} className={styles.mealHeader}>
                    <div className={styles.mealIconContainer}>
                      <div className={styles.mealIcon}>{meal.icon}</div>
                    </div>
                    <div className={styles.mealHeaderContent}>
                      <span className={styles.mealName}>{meal.name}</span>
                      <span className={styles.mealTime}>
                        {meal.key === 'breakfast' && '7h00 - 9h00'}
                        {meal.key === 'lunch' && '12h00 - 14h00'}
                        {meal.key === 'snack' && '16h00 - 17h00'}
                        {meal.key === 'dinner' && '19h00 - 21h00'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Days Rows */}
              {weekDates.map((date, dayIndex) => {
                const isToday = date.toDateString() === new Date().toDateString();
                const isWeekend = date.getDay() === 0 || date.getDay() === 6;
                
                return (
                  <div key={dayIndex} className={`${styles.dayRow} ${isToday ? styles.todayRow : ''} ${isWeekend ? styles.weekendRow : ''}`}>
                    <div className={styles.dayLabel}>
                      <div className={styles.dayInfo}>
                        <div className={styles.dayName}>
                          {getDayName(date).charAt(0).toUpperCase() + getDayName(date).slice(1)}
                          {isToday && <span className={styles.todayBadge}>Aujourd'hui</span>}
                        </div>
                        <div className={styles.dayDate}>
                          {formatDate(date)}
                        </div>
                        {isWeekend && <div className={styles.weekendBadge}>Weekend</div>}
                      </div>
                    </div>
                    
                    {mealTypes.map((meal) => (
                      <div key={meal.key} className={styles.mealCell}>
                        <div className={styles.mealCellHeader}>
                          <span className={styles.mealCellTitle}>{meal.name}</span>
                          <div className={styles.mealCellActions}>
                            <button className={styles.addBtn} title="Ajouter un plat">+</button>
                            <button className={styles.suggestBtn} title="Suggestions">💡</button>
                          </div>
                        </div>
                        <textarea 
                          className={styles.mealInput}
                          placeholder={`Ex: Salade verte, Poulet grillé, Riz complet...`}
                          rows={3}
                        />
                        <div className={styles.mealCellFooter}>
                          <span className={styles.calorieInfo}>~0 kcal</span>
                          <div className={styles.mealTags}>
                            <span className={styles.tag}>🥗 Léger</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>

            {/* Weekly Summary */}
            <div className={styles.weeklySummary}>
              <h4 className={styles.summaryTitle}>📊 Résumé de la Semaine</h4>
              <div className={styles.summaryGrid}>
                <div className={styles.summaryCard}>
                  <span className={styles.summaryIcon}>🍎</span>
                  <div className={styles.summaryContent}>
                    <span className={styles.summaryValue}>1,850</span>
                    <span className={styles.summaryLabel}>Kcal/jour moyen</span>
                  </div>
                </div>
                <div className={styles.summaryCard}>
                  <span className={styles.summaryIcon}>🥗</span>
                  <div className={styles.summaryContent}>
                    <span className={styles.summaryValue}>12</span>
                    <span className={styles.summaryLabel}>Légumes/semaine</span>
                  </div>
                </div>
                <div className={styles.summaryCard}>
                  <span className={styles.summaryIcon}>🥩</span>
                  <div className={styles.summaryContent}>
                    <span className={styles.summaryValue}>85g</span>
                    <span className={styles.summaryLabel}>Protéines/jour</span>
                  </div>
                </div>
                <div className={styles.summaryCard}>
                  <span className={styles.summaryIcon}>💧</span>
                  <div className={styles.summaryContent}>
                    <span className={styles.summaryValue}>2.1L</span>
                    <span className={styles.summaryLabel}>Eau/jour</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
