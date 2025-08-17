import React, { useState } from 'react';
import FidaNavbar from '../components/RASHAQANavbar';
import styles from '../styles/Bilans.module.css';

export default function Bilans() {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [mealPlan, setMealPlan] = useState({});

  // Fonction pour obtenir les dates de la semaine
  const getWeekDates = (date) => {
    const week = [];
    const startDate = new Date(date);
    const day = startDate.getDay();
    const diff = startDate.getDate() - day + (day === 0 ? -6 : 1); // Lundi comme premier jour
    startDate.setDate(diff);

    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      week.push(currentDate);
    }
    return week;
  };

  const weekDates = getWeekDates(currentWeek);
  const dayNames = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  const mealTypes = [
    { key: 'petitDejeuner', name: 'Petit Déjeuner', icon: '🥐', color: '#E3F2FD' },
    { key: 'dejeuner', name: 'Déjeuner', icon: '🍽️', color: '#E8F5E8' },
    { key: 'collation', name: 'Collation', icon: '🍎', color: '#FFF3E0' },
    { key: 'diner', name: 'Dîner', icon: '🍖', color: '#FFEBEE' }
  ];

  // Navigation semaine
  const goToPreviousWeek = () => {
    const newDate = new Date(currentWeek);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentWeek(newDate);
  };

  const goToNextWeek = () => {
    const newDate = new Date(currentWeek);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentWeek(newDate);
  };

  // Formatage des dates
  const formatDateRange = () => {
    const firstDay = weekDates[0];
    const lastDay = weekDates[6];
    return `Période du ${firstDay.getDate().toString().padStart(2, '0')}/${(firstDay.getMonth() + 1).toString().padStart(2, '0')}/${firstDay.getFullYear()} au ${lastDay.getDate().toString().padStart(2, '0')}/${(lastDay.getMonth() + 1).toString().padStart(2, '0')}/${lastDay.getFullYear()}`;
  };

  const handleMealChange = (dayIndex, mealType, value) => {
    const dateKey = weekDates[dayIndex].toDateString();
    setMealPlan(prev => ({
      ...prev,
      [dateKey]: {
        ...prev[dateKey],
        [mealType]: value
      }
    }));
  };

  const getMealValue = (dayIndex, mealType) => {
    const dateKey = weekDates[dayIndex].toDateString();
    return mealPlan[dateKey]?.[mealType] || '';
  };

  return (
    <>
      <FidaNavbar />
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Mes Bilans - Planificateur de Repas</h1>
          
          {/* Alerte d'information */}
          <div className={styles.alert}>
            <strong>Attention :</strong> les données saisies ou modifiées manuellement dans les cases ci-dessous peuvent être imprimées mais ne sont pas enregistrées.
          </div>

          {/* Navigation de semaine */}
          <div className={styles.weekNavigation}>
            <button onClick={goToPreviousWeek} className={styles.navButton}>
              ← Semaine précédente
            </button>
            <h2 className={styles.weekTitle}>{formatDateRange()}</h2>
            <button onClick={goToNextWeek} className={styles.navButton}>
              Semaine suivante →
            </button>
          </div>

          {/* Boutons d'action */}
          <div className={styles.actionButtons}>
            <button className={styles.printButton}>
              🖨️ Imprimer mon menu
            </button>
            <button className={styles.downloadButton}>
              📥 Télécharger le modèle de menu vide à remplir
            </button>
          </div>
        </div>

        {/* Grille de planification */}
        <div className={styles.planningGrid}>
          {/* En-têtes des types de repas */}
          <div className={styles.mealHeaders}>
            <div className={styles.dayColumn}></div>
            {mealTypes.map(meal => (
              <div key={meal.key} className={styles.mealHeader} style={{ backgroundColor: meal.color }}>
                <div className={styles.mealIcon}>{meal.icon}</div>
                <div className={styles.mealName}>{meal.name}</div>
              </div>
            ))}
          </div>

          {/* Lignes pour chaque jour */}
          {weekDates.map((date, dayIndex) => (
            <div key={dayIndex} className={styles.dayRow}>
              <div className={styles.dayLabel}>
                <div className={styles.dayName}>{dayNames[dayIndex]}</div>
                <div className={styles.dayDate}>
                  {date.getDate().toString().padStart(2, '0')}-{(date.getMonth() + 1).toString().padStart(2, '0')}-{date.getFullYear()}
                </div>
              </div>
              
              {mealTypes.map(meal => (
                <div key={meal.key} className={styles.mealCell}>
                  <textarea
                    className={styles.mealInput}
                    placeholder={`Saisir ${meal.name.toLowerCase()}...`}
                    value={getMealValue(dayIndex, meal.key)}
                    onChange={(e) => handleMealChange(dayIndex, meal.key, e.target.value)}
                    rows={4}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Pied de page avec conseils */}
        <div className={styles.footer}>
          <div className={styles.tips}>
            <h3>💡 Conseils pour bien planifier vos repas :</h3>
            <ul>
              <li>Variez les sources de protéines tout au long de la semaine</li>
              <li>Incluez des légumes de saison dans chaque repas principal</li>
              <li>Préparez vos collations à l'avance pour éviter les grignotages</li>
              <li>Pensez à boire suffisamment d'eau entre les repas</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
