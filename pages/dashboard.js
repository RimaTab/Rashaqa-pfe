import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { 
  ChevronLeft,
  ChevronRight,
  Star,
  Settings,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import FidaNavbar from '../components/RASHAQANavbar';
import styles from '../styles/Dashboard.module.css';

export default function Dashboard() {
  const router = useRouter();
  const [userData, setUserData] = useState(null);
  // Initialiser la date courante au jour réel
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date().getDate());
  const [calorieData, setCalorieData] = useState({
    apports: 0,
    depenses: 0,
    net: 0,
    meals: {},
    activities: []
  });
  const [quizData, setQuizData] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editValues, setEditValues] = useState({ poids_kg: '', taille_cm: '', moral: '' });
  const [saving, setSaving] = useState(false);
  const [mesureData, setMesureData] = useState(null);

  // Charger les données de calories depuis localStorage
  const loadCalorieData = () => {
    try {
      const savedData = localStorage.getItem('calorieData');
      if (savedData) {
        const data = JSON.parse(savedData);
        const today = new Date().toDateString();
        
        // Vérifier si les données sont pour aujourd'hui
        if (data.date === today) {
          setCalorieData(data);
        } else {
          // Charger depuis l'historique si disponible
          const history = JSON.parse(localStorage.getItem('calorieHistory') || '{}');
          const todayData = history[today];
          if (todayData) {
            setCalorieData(todayData);
          }
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement des données de calories:', error);
    }
  };

  useEffect(() => {
    // Get user data from localStorage
    const storedUserData = localStorage.getItem('userData');
    if (storedUserData) {
      setUserData(JSON.parse(storedUserData));
    } else {
      router.push('/login');
    }
  }, [router]);

  useEffect(() => {
    if (!userData) return;
    // Récupérer la dernière mesure pour l'utilisateur connecté
    fetch('/api/mesure')
      .then(res => res.json())
      .then(json => {
        const userMesures = (json.data || []).filter(row => row.users_id === userData.id);
        // Trier par date_enregistrement décroissante et prendre la plus récente
        userMesures.sort((a, b) => new Date(b.date_enregistrement) - new Date(a.date_enregistrement));
        setMesureData(userMesures.length > 0 ? userMesures[0] : null);
        setEditValues({
          poids_kg: userMesures[0]?.poids || '',
          taille_cm: userMesures[0]?.taille || '',
          moral: userMesures[0]?.moral || ''
        });
      });
  }, [userData]);

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await fetch('/api/mesure', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        users_id: userData.id,
        poids: editValues.poids_kg,
        taille: editValues.taille_cm,
        moral: editValues.moral
      })
    });
    setSaving(false);
    setEditOpen(false);
    // Rafraîchir les données
    fetch('/api/mesure')
      .then(res => res.json())
      .then(json => {
        const userMesures = (json.data || []).filter(row => row.users_id === userData.id);
        userMesures.sort((a, b) => new Date(b.date_enregistrement) - new Date(a.date_enregistrement));
        setMesureData(userMesures.length > 0 ? userMesures[0] : null);
      });
  };

  // Charger les données au montage du composant
  useEffect(() => {
    loadCalorieData();
    
    // Écouter les changements dans localStorage
    const handleStorageChange = () => {
      loadCalorieData();
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Vérifier périodiquement les mises à jour (pour la même page)
    const interval = setInterval(loadCalorieData, 2000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  if (!userData) {
    return <div className={styles.loading}>Chargement...</div>;
  }

  // Calendar functions
  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  const goToPreviousMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 1);
    setCurrentDate(newDate);
    setSelectedDate(null);
  };

  const goToNextMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 1);
    setCurrentDate(newDate);
    setSelectedDate(null);
  };

  const handleDateClick = (day) => {
    if (day && !day.empty) {
      setSelectedDate(day.day);
    }
  };

  // Générer les jours du calendrier en commençant par lundi
  const generateCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    // getDay() : 0=dimanche, 1=lundi, ...
    let startingDayOfWeek = firstDay.getDay();
    if (startingDayOfWeek === 0) startingDayOfWeek = 7; // Pour commencer par lundi
    const days = [];
    // Add empty cells for days before the first day of the month
    for (let i = 1; i < startingDayOfWeek; i++) {
      days.push({ empty: true, key: `empty-${i}` });
    }
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const isToday = date.toDateString() === new Date().toDateString();
      const isSelected = day === selectedDate;
      days.push({
        day,
        date,
        isToday,
        isSelected,
        key: `day-${day}`
      });
    }
    return days;
  };

  const calendarDays = generateCalendarDays();

  return (
    <>
      <Head>
        <title>Tableau de bord - FIDA</title>
        <meta name="description" content="Tableau de bord personnel" />
      </Head>
      
      <FidaNavbar />
      
      <div className={styles.dashboardContainer}>
        {/* Header with title */}
        <div className={styles.dashboardHeader}>
          <h1 className={styles.dashboardTitle}>Tableau de bord</h1>
        </div>

        <div className={styles.dashboardContent}>
          {/* Left Column - Calendar */}
          <div className={styles.leftColumn}>
            <div className={styles.calendarSection}>
              <div className={styles.calendarHeader}>
                <button onClick={goToPreviousMonth} className={styles.navButton}>
                  <ChevronLeft size={16} />
                </button>
                <span className={styles.monthYear}>
                  {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                </span>
                <button onClick={goToNextMonth} className={styles.navButton}>
                  <ChevronRight size={16} />
                </button>
              </div>
              
              <div className={styles.calendarGrid}>
                <div className={styles.weekDays}>
                  {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(day => (
                    <div key={day} className={styles.weekDay}>{day}</div>
                  ))}
                </div>
                
                <div className={styles.daysContainer}>
                  {calendarDays.map((day) => (
                    <div
                      key={day.key}
                      className={`${styles.dayCell} ${
                        day.empty ? styles.emptyDay : styles.validDay
                      } ${
                        day.isToday ? styles.today : ''
                      } ${
                        day.isSelected ? styles.selected : ''
                      }`}
                      onClick={() => !day.empty && handleDateClick(day)}
                    >
                      {!day.empty && day.day}
                    </div>
                  ))}
                </div>
              </div>
              
              <div className={styles.legend}>
                <span className={styles.legendText}>Légende</span>
              </div>
              
              <button className={styles.monthlyReportBtn}>
                📊 Bilan mensuel
              </button>
            </div>
          </div>

          {/* Center Column - Main Content */}
          <div className={styles.centerColumn}>
            {/* Alert Section */}
            <div className={styles.alertSection}>
              <div className={styles.alertBox}>
                <AlertTriangle className={styles.alertIcon} size={16} />
                <div className={styles.alertContent}>
                  <strong>Attention :</strong> Votre compte ne bénéficie pas de toutes les fonctionnalités du site !
                  <br />
                  <span className={styles.upgradeLink}>Mettre à niveau maintenant</span>
                </div>
              </div>
            </div>

            {/* Current Mode */}
            <div className={styles.currentMode}>
              <span className={styles.modeLabel}>Mode actuel :</span>
              <span className={styles.modeValue}>Mode compteur de calories</span>
              <RefreshCw className={styles.refreshIcon} size={16} />
            </div>

            {/* Apports et dépenses */}
            <div className={styles.nutritionSection}>
              <h3 className={styles.sectionTitle}>Apports et dépenses ✓</h3>
              
              <div className={styles.mealsList}>
                <div className={styles.mealItem}>
                  <span className={styles.mealIcon}>🥐</span>
                  <span className={styles.mealName}>Petit Déjeuner :</span>
                  <span className={styles.mealCalories}>{calorieData.meals.petitDejeuner?.calories || 0} kcal</span>
                </div>
                <div className={styles.mealItem}>
                  <span className={styles.mealIcon}>🍽️</span>
                  <span className={styles.mealName}>Déjeuner :</span>
                  <span className={styles.mealCalories}>{calorieData.meals.dejeuner?.calories || 0} kcal</span>
                </div>
                <div className={styles.mealItem}>
                  <span className={styles.mealIcon}>🍎</span>
                  <span className={styles.mealName}>Collation :</span>
                  <span className={styles.mealCalories}>{calorieData.meals.collation?.calories || 0} kcal</span>
                </div>
                <div className={styles.mealItem}>
                  <span className={styles.mealIcon}>🍖</span>
                  <span className={styles.mealName}>Dîner :</span>
                  <span className={styles.mealCalories}>{calorieData.meals.diner?.calories || 0} kcal</span>
                </div>
                <div className={styles.mealItem}>
                  <span className={styles.mealIcon}>🏃</span>
                  <span className={styles.mealName}>Activités physiques :</span>
                  <span className={styles.mealCalories}>
                    {calorieData.activities.reduce((total, activity) => total + (activity.duration || 0), 0)} min / {calorieData.depenses} kcal dépensées
                  </span>
                </div>
              </div>
              
              <div className={styles.totalSection}>
                <div className={styles.totalItem}>
                  <strong>TOTAL consommé : {calorieData.apports.toLocaleString()} kcal</strong>
                </div>
                <div className={styles.totalItem}>
                  <strong>TOTAL activités physiques : {calorieData.activities.reduce((total, activity) => total + (activity.duration || 0), 0)} min / {calorieData.depenses.toLocaleString()} kcal dépensées</strong>
                </div>
              </div>
            </div>

            {/* Mesures Section */}
            <div className={styles.measuresSection}>
              <h3 className={styles.sectionTitle}>Mesures ✓</h3>
              
              <div className={styles.measuresList}>
                <div className={styles.measureItem}>
                  <span className={styles.measureLabel}>Poids :</span>
                  <span className={styles.measureValue}>{mesureData ? mesureData.poids + ' kg' : '??'}</span>
                </div>
                <div className={styles.measureItem}>
                  <span className={styles.measureLabel}>Tour de taille :</span>
                  <span className={styles.measureValue}>{mesureData ? mesureData.taille + ' cm' : '??'}</span>
                </div>
                <div className={styles.measureItem}>
                  <span className={styles.measureLabel}>Moral :</span>
                  <span className={styles.measureValue}>{mesureData ? (mesureData.moral || '??') : '??'}</span>
                </div>
              </div>
              
              <div className={styles.measureActions}>
                <button className={styles.addMeasureBtn} onClick={() => setEditOpen(true)}>Ajouter/Modifier mes mesures</button>
              </div>
              {editOpen && (
                <form onSubmit={handleEditSubmit} className={styles.editMeasureForm} style={{ marginTop: 16, background: '#f9f9f9', padding: 16, borderRadius: 8 }}>
                  <div style={{ marginBottom: 8 }}>
                    <label>Poids (kg) : </label>
                    <input type="number" name="poids_kg" value={editValues.poids_kg} onChange={handleEditChange} min="0" step="0.1" required />
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    <label>Tour de taille (cm) : </label>
                    <input type="number" name="taille_cm" value={editValues.taille_cm} onChange={handleEditChange} min="0" step="0.1" required />
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    <label>Moral : </label>
                    <input type="text" name="moral" value={editValues.moral} onChange={handleEditChange} placeholder="Bien, Fatigué, etc." />
                  </div>
                  <button type="submit" disabled={saving} style={{ marginRight: 8 }}>Enregistrer</button>
                  <button type="button" onClick={() => setEditOpen(false)} disabled={saving}>Annuler</button>
                </form>
              )}
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className={styles.rightColumn}>
            {/* Astuce du jour */}
            <div className={styles.tipWidget}>
              <h3 className={styles.tipTitle}>Astuce du jour</h3>
              <div className={styles.tipContent}>
                <p>À essayer : d'autres variétés de salade : les jaunes, les rouges, les frisées ou les bicolores !</p>
              </div>
              <div className={styles.tipRating}>
                <span className={styles.ratingLabel}>Note des utilisateurs :</span>
                <div className={styles.stars}>
                  <Star size={14} className={styles.starFilled} />
                  <Star size={14} className={styles.starFilled} />
                  <Star size={14} className={styles.starEmpty} />
                  <Star size={14} className={styles.starEmpty} />
                  <Star size={14} className={styles.starEmpty} />
                </div>
                <span className={styles.ratingCount}>(21 votes)</span>
              </div>
              <div className={styles.tipActions}>
                <span className={styles.tipActionLabel}>Noter cette astuce :</span>
                <span className={styles.tipActionText}>Pas d'étoile /</span>
                <div className={styles.ratingStars}>
                  <Star size={12} className={styles.starEmpty} />
                  <Star size={12} className={styles.starEmpty} />
                  <Star size={12} className={styles.starEmpty} />
                  <Star size={12} className={styles.starEmpty} />
                  <Star size={12} className={styles.starEmpty} />
                </div>
                <button className={styles.okButton}>Ok!</button>
              </div>
            </div>

            {/* Mes contacts */}
            <div className={styles.contactsWidget}>
              <div className={styles.contactsHeader}>
                <h3 className={styles.contactsTitle}>Mes contacts</h3>
                <button className={styles.settingsButton}>
                  <Settings size={16} />
                </button>
              </div>
              <div className={styles.contactsContent}>
                <div className={styles.messageAlert}>
                  <span className={styles.messageNumber}>1</span>
                  <span className={styles.messageText}>Message(s) non lu(s)</span>
                </div>
                <button className={styles.newMessageButton}>
                  Message privé
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
