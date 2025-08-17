import React, { useState } from 'react';
import FidaNavbar from '../components/RASHAQANavbar';
import styles from '../styles/Calories.module.css';

export default function Calories() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [meals, setMeals] = useState({
    petitDejeuner: { calories: 0, foods: [] },
    dejeuner: { calories: 0, foods: [] },
    collation: { calories: 0, foods: [] },
    diner: { calories: 0, foods: [] }
  });
  const [activities, setActivities] = useState([]);
  const [newFood, setNewFood] = useState('');
  const [selectedActivity, setSelectedActivity] = useState('');
  const [activityDuration, setActivityDuration] = useState('');
  const [comment, setComment] = useState('');
  const [showFoodModal, setShowFoodModal] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedFoodItem, setSelectedFoodItem] = useState(null);
  const [selectedMealType, setSelectedMealType] = useState('petitDejeuner');
  const [foodQuantity, setFoodQuantity] = useState(1);

  // Fonction pour obtenir les jours du mois
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days = [];
    
    // Jours vides au début
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Jours du mois
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  const dayNames = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const selectDate = (date) => {
    if (date) {
      setSelectedDate(date);
    }
  };

  // Base de données d'aliments simulée
  const foodDatabase = [
    // Fruits
    { id: 1, name: 'Pomme, crue, avec peau', calories: 52, category: 'fruit', keywords: ['pomme', 'fruit', 'rouge', 'vert'], unit: 'fruit moyen (7cm dia)', weight: '138.00 g' },
    { id: 2, name: 'Pomme, crue, sans peau', calories: 48, category: 'fruit', keywords: ['pomme', 'fruit', 'pelée'], unit: 'moyenne', weight: '140.00 g' },
    { id: 3, name: 'Banane, crue', calories: 89, category: 'fruit', keywords: ['banane', 'fruit', 'jaune'], unit: 'moyenne', weight: '118.00 g' },
    { id: 4, name: 'Orange, crue', calories: 47, category: 'fruit', keywords: ['orange', 'fruit', 'agrume'], unit: 'moyenne', weight: '154.00 g' },
    { id: 5, name: 'Fraise, crue', calories: 32, category: 'fruit', keywords: ['fraise', 'fruit', 'rouge', 'berry'], unit: 'tasse', weight: '152.00 g' },
    
    // Légumes
    { id: 6, name: 'Pomme de terre, bouillie sans la peau', calories: 87, category: 'légume', keywords: ['pomme de terre', 'légume', 'féculent'], unit: 'moyenne', weight: '150.00 g' },
    { id: 7, name: 'Carotte, crue', calories: 41, category: 'légume', keywords: ['carotte', 'légume', 'orange'], unit: 'moyenne', weight: '61.00 g' },
    { id: 8, name: 'Tomate, crue', calories: 18, category: 'légume', keywords: ['tomate', 'légume', 'rouge'], unit: 'moyenne', weight: '123.00 g' },
    { id: 9, name: 'Laitue iceberg, (pommée), crue', calories: 14, category: 'légume', keywords: ['laitue', 'salade', 'légume', 'vert'], unit: 'tasse', weight: '72.00 g' },
    { id: 10, name: 'Brocoli, cru', calories: 25, category: 'légume', keywords: ['brocoli', 'légume', 'vert'], unit: 'tasse', weight: '91.00 g' },
    
    // Viandes
    { id: 11, name: 'Poulet, blanc, rôti, sans peau', calories: 165, category: 'viande', keywords: ['poulet', 'viande', 'blanc', 'volaille'], unit: '100g', weight: '100.00 g' },
    { id: 12, name: 'Bœuf, steak, grillé', calories: 271, category: 'viande', keywords: ['bœuf', 'viande', 'steak', 'rouge'], unit: '100g', weight: '100.00 g' },
    { id: 13, name: 'Saumon, grillé', calories: 206, category: 'poisson', keywords: ['saumon', 'poisson', 'rose'], unit: '100g', weight: '100.00 g' },
    
    // Féculents
    { id: 14, name: 'Riz blanc, cuit', calories: 130, category: 'féculent', keywords: ['riz', 'féculent', 'blanc'], unit: 'tasse', weight: '158.00 g' },
    { id: 15, name: 'Pâtes, cuites', calories: 131, category: 'féculent', keywords: ['pâtes', 'féculent', 'blé'], unit: 'tasse', weight: '140.00 g' },
    { id: 16, name: 'Pain blanc, tranche', calories: 79, category: 'féculent', keywords: ['pain', 'féculent', 'blanc', 'tranche'], unit: 'tranche', weight: '28.00 g' },
    
    // Produits transformés
    { id: 17, name: 'Frites de pomme de terre, préparée au restaurant', calories: 365, category: 'frite', keywords: ['frites', 'pomme de terre', 'huile', 'restaurant'], unit: '100g', weight: '100.00 g' },
    { id: 18, name: 'Chips de pommes de terre, séchées, nature', calories: 536, category: 'snack', keywords: ['chips', 'pomme de terre', 'snack'], unit: '100g', weight: '100.00 g' },
    { id: 19, name: 'Pomme de terre rissolée', calories: 265, category: 'légume', keywords: ['pomme de terre', 'rissolée', 'huile'], unit: '100g', weight: '100.00 g' },
    
    // Conserves
    { id: 20, name: 'Purée de pomme, en conserve, non sucrée', calories: 42, category: 'conserve', keywords: ['purée', 'pomme', 'conserve', 'compote'], unit: '100g', weight: '100.00 g' },
    
    // Produits laitiers
    { id: 21, name: 'Lait entier', calories: 61, category: 'laitier', keywords: ['lait', 'entier', 'vache'], unit: '100ml', weight: '100.00 ml' },
    { id: 22, name: 'Yaourt nature', calories: 59, category: 'laitier', keywords: ['yaourt', 'nature', 'lait'], unit: '100g', weight: '100.00 g' },
    { id: 23, name: 'Fromage cheddar', calories: 403, category: 'laitier', keywords: ['fromage', 'cheddar', 'lait'], unit: '100g', weight: '100.00 g' },
    
    // Œufs
    { id: 24, name: 'Œuf de poule, entier, cru', calories: 155, category: 'œuf', keywords: ['œuf', 'poule', 'entier'], unit: 'gros', weight: '50.00 g' },
    
    // Noix et graines
    { id: 25, name: 'Amandes, crues', calories: 579, category: 'noix', keywords: ['amandes', 'noix', 'crue'], unit: '100g', weight: '100.00 g' },
    { id: 26, name: 'Noix, crue', calories: 654, category: 'noix', keywords: ['noix', 'crue'], unit: '100g', weight: '100.00 g' }
  ];

  // Fonction de recherche d'aliments
  const searchFood = () => {
    if (newFood.trim()) {
      const searchTerm = newFood.toLowerCase().trim();
      
      // Filtrer les aliments basés sur le terme de recherche
      const filteredResults = foodDatabase.filter(food => 
        food.name.toLowerCase().includes(searchTerm) ||
        food.keywords.some(keyword => keyword.toLowerCase().includes(searchTerm))
      );
      
      // Limiter à 8 résultats maximum
      const limitedResults = filteredResults.slice(0, 8);
      
      // Formater les résultats pour la modal
      const formattedResults = limitedResults.map((food, index) => ({
        id: food.id,
        name: food.name,
        selected: index === 0, // Premier résultat sélectionné par défaut
        calories: food.calories,
        options: {
          quantity: 'Quantité standard',
          amount: 1,
          unit: food.unit,
          weight: food.weight
        },
        mealIcons: index === 0 ? ['🥐', '🍽️', '🍎', '🍖'] : undefined
      }));
      
      if (formattedResults.length > 0) {
        setSearchResults(formattedResults);
        setSelectedFoodItem(formattedResults[0]); // Sélectionner le premier par défaut
        setFoodQuantity(1); // Réinitialiser la quantité
        setShowFoodModal(true);
      } else {
        // Aucun résultat trouvé
        setSearchResults([]);
        setSelectedFoodItem(null);
        setShowFoodModal(true);
      }
    }
  };

  const addFood = (mealType) => {
    if (newFood.trim()) {
      // Simulation d'ajout de calories (normalement récupéré d'une base de données)
      const estimatedCalories = Math.floor(Math.random() * 200) + 50;
      
      setMeals(prev => ({
        ...prev,
        [mealType]: {
          calories: prev[mealType].calories + estimatedCalories,
          foods: [...prev[mealType].foods, { name: newFood, calories: estimatedCalories }]
        }
      }));
      setNewFood('');
    }
  };

  const addSelectedFood = () => {
    if (selectedFoodItem) {
      const totalCalories = Math.round(selectedFoodItem.calories * foodQuantity);
      const updatedMeals = {
        ...meals,
        [selectedMealType]: {
          calories: meals[selectedMealType].calories + totalCalories,
          foods: [...meals[selectedMealType].foods, { 
            name: selectedFoodItem.name, 
            calories: totalCalories,
            quantity: foodQuantity,
            unit: selectedFoodItem.options.unit
          }]
        }
      };
      
      setMeals(updatedMeals);
      
      // Synchroniser avec le dashboard
      syncWithDashboard(updatedMeals, activities);
      
      setShowFoodModal(false);
      setNewFood('');
      setFoodQuantity(1);
    }
  };

  // Fonction pour calculer le poids total basé sur la quantité
  const calculateTotalWeight = (baseWeight, quantity) => {
    const numericWeight = parseFloat(baseWeight.replace(/[^0-9.]/g, ''));
    const unit = baseWeight.replace(/[0-9.\s]/g, '');
    const totalWeight = (numericWeight * quantity).toFixed(2);
    return `${totalWeight} ${unit}`;
  };

  // Fonction pour gérer le changement de quantité
  const handleQuantityChange = (newQuantity) => {
    const quantity = Math.max(0.1, parseFloat(newQuantity) || 1);
    setFoodQuantity(quantity);
  };

  const addActivity = () => {
    if (selectedActivity && activityDuration) {
      const caloriesBurned = Math.floor(Math.random() * 300) + 100;
      const updatedActivities = [...activities, {
        name: selectedActivity,
        duration: activityDuration,
        calories: caloriesBurned
      }];
      
      setActivities(updatedActivities);
      
      // Synchroniser avec le dashboard
      syncWithDashboard(meals, updatedActivities);
      
      setSelectedActivity('');
      setActivityDuration('');
    }
  };

  // Fonction de synchronisation avec le dashboard
  const syncWithDashboard = (currentMeals, currentActivities) => {
    const today = new Date().toDateString();
    const totalCaloriesConsumed = Object.values(currentMeals).reduce((total, meal) => total + meal.calories, 0);
    const totalCaloriesBurned = currentActivities.reduce((total, activity) => total + activity.calories, 0);
    const netCalories = totalCaloriesConsumed - totalCaloriesBurned;
    
    const dashboardData = {
      date: today,
      apports: totalCaloriesConsumed,
      depenses: totalCaloriesBurned,
      net: netCalories,
      meals: currentMeals,
      activities: currentActivities,
      lastUpdated: new Date().toISOString()
    };
    
    // Sauvegarder dans localStorage
    localStorage.setItem('calorieData', JSON.stringify(dashboardData));
    
    // Sauvegarder aussi l'historique
    const existingHistory = JSON.parse(localStorage.getItem('calorieHistory') || '{}');
    existingHistory[today] = dashboardData;
    localStorage.setItem('calorieHistory', JSON.stringify(existingHistory));
  };

  const getTotalCalories = () => {
    return Object.values(meals).reduce((total, meal) => total + meal.calories, 0);
  };

  const getTotalActivitiesCalories = () => {
    return activities.reduce((total, activity) => total + activity.calories, 0);
  };

  const getNetCalories = () => {
    return getTotalCalories() - getTotalActivitiesCalories();
  };

  const formatDate = (date) => {
    return `${date.getDate()} ${monthNames[date.getMonth()]} ${date.getFullYear()}`;
  };

  const isToday = (date) => {
    const today = new Date();
    return date && date.toDateString() === today.toDateString();
  };

  const isSelectedDate = (date) => {
    return date && date.toDateString() === selectedDate.toDateString();
  };

  return (
    <>
      <FidaNavbar />
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Calcul des calories repas</h1>
        </div>

        <div className={styles.mainContent}>
          {/* Calendrier */}
          <div className={styles.calendarSection}>
            <div className={styles.calendarHeader}>
              <button onClick={goToPreviousMonth} className={styles.navButton}>
                ←
              </button>
              <h2 className={styles.monthTitle}>
                {formatDate(selectedDate)}
              </h2>
              <button onClick={goToNextMonth} className={styles.navButton}>
                →
              </button>
            </div>

            <div className={styles.calendar}>
              <div className={styles.dayHeaders}>
                {dayNames.map(day => (
                  <div key={day} className={styles.dayHeader}>{day}</div>
                ))}
              </div>
              <div className={styles.daysGrid}>
                {getDaysInMonth(currentMonth).map((date, index) => (
                  <div
                    key={index}
                    className={`${styles.dayCell} ${
                      date ? styles.validDay : styles.emptyDay
                    } ${
                      isToday(date) ? styles.today : ''
                    } ${
                      isSelectedDate(date) ? styles.selected : ''
                    }`}
                    onClick={() => selectDate(date)}
                  >
                    {date ? date.getDate() : ''}
                  </div>
                ))}
              </div>
            </div>

            <button className={styles.monthlyReportButton}>
              📊 Bilan mensuel
            </button>
          </div>

          {/* Section principale */}
          <div className={styles.mainSection}>
            {/* Barre d'ajout d'aliments */}
            <div className={styles.foodAddSection}>
              <div className={styles.foodAddHeader}>
                <span>🍎 Aliments personnalisés</span>
                <span>🍽️ Repas favoris</span>
                <span>🔄</span>
              </div>
              <div className={styles.foodAddInput}>
                <input
                  type="text"
                  placeholder="Ajouter un aliment consommé : ex : pomme | ou code barre, ex : 3067335319143"
                  value={newFood}
                  onChange={(e) => setNewFood(e.target.value)}
                  className={styles.foodInput}
                />
                <button 
                  onClick={searchFood} 
                  className={styles.okButton}
                >
                  Ok
                </button>
                <button className={styles.scanButton}>
                  📷 Scanner un code barre
                </button>
              </div>
            </div>

            {/* Sections des repas */}
            <div className={styles.mealsSection}>
              {[
                { key: 'petitDejeuner', name: 'Petit Déjeuner', icon: '🥐' },
                { key: 'dejeuner', name: 'Déjeuner', icon: '🍽️' },
                { key: 'collation', name: 'Collation', icon: '🍎' },
                { key: 'diner', name: 'Dîner', icon: '🍖' }
              ].map(meal => (
                <div key={meal.key} className={styles.mealCard}>
                  <div className={styles.mealHeader}>
                    <span className={styles.mealIcon}>{meal.icon}</span>
                    <span className={styles.mealName}>{meal.name}</span>
                    <span className={styles.mealCalories}>: {meals[meal.key].calories} kcal</span>
                  </div>
                  <div className={styles.mealFoods}>
                    {meals[meal.key].foods.map((food, index) => (
                      <div key={index} className={styles.foodItem}>
                        {food.name} - {food.calories} kcal
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Total des calories */}
            <div className={styles.totalSection}>
              <div className={styles.totalCalories}>
                <strong>TOTAL consommé : {getTotalCalories()} kcal</strong>
                <button className={styles.calculateButton}>
                  - Calculer mon besoin énergétique quotidien
                </button>
              </div>
            </div>

            {/* Section activités physiques */}
            <div className={styles.activitiesSection}>
              <h3>Ajouter une activité physique :</h3>
              <div className={styles.activityInputs}>
                <select
                  value={selectedActivity}
                  onChange={(e) => setSelectedActivity(e.target.value)}
                  className={styles.activitySelect}
                >
                  <option value="">Choisissez...</option>
                  <option value="Course à pied">Course à pied</option>
                  <option value="Vélo">Vélo</option>
                  <option value="Natation">Natation</option>
                  <option value="Marche">Marche</option>
                  <option value="Musculation">Musculation</option>
                </select>
                <input
                  type="text"
                  placeholder="Intensité :"
                  className={styles.intensityInput}
                />
                <select className={styles.effortSelect}>
                  <option>Effort léger</option>
                  <option>Effort modéré</option>
                  <option>Effort intense</option>
                </select>
                <input
                  type="number"
                  placeholder="Durée :"
                  value={activityDuration}
                  onChange={(e) => setActivityDuration(e.target.value)}
                  className={styles.durationInput}
                />
                <select className={styles.timeUnitSelect}>
                  <option>min</option>
                  <option>h</option>
                </select>
                <input
                  type="number"
                  placeholder="Dépense estimée :"
                  className={styles.caloriesInput}
                />
                <span>kcal</span>
                <button onClick={addActivity} className={styles.okButton}>
                  Ok
                </button>
              </div>

              <div className={styles.activitiesList}>
                <div className={styles.activitiesHeader}>
                  🏃 Activités physiques : {getTotalActivitiesCalories()} min / {getTotalActivitiesCalories()} kcal dépensées
                </div>
                {activities.map((activity, index) => (
                  <div key={index} className={styles.activityItem}>
                    {activity.name} - {activity.duration} min - {activity.calories} kcal
                  </div>
                ))}
              </div>

              <div className={styles.totalActivities}>
                <strong>TOTAL activités physiques : {getTotalActivitiesCalories()} min / {getTotalActivitiesCalories()} kcal dépensées</strong>
              </div>
            </div>
          </div>

          {/* Section commentaire */}
          <div className={styles.commentSection}>
            <h3>Commentaire pour cette journée :</h3>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Mon commentaire (privé, non visible des amis)"
              className={styles.commentTextarea}
            />
            <button className={styles.saveCommentButton}>
              Enregistrer le commentaire (privé)
            </button>

            <div className={styles.personalGoal}>
              <h3>🎯 Objectif personnel</h3>
            </div>
          </div>
        </div>

        {/* Modal de recherche d'aliments */}
        {showFoodModal && (
          <div className={styles.modalOverlay} onClick={() => setShowFoodModal(false)}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h2 className={styles.modalTitle}>Journal alimentaire</h2>
                <button 
                  className={styles.closeButton}
                  onClick={() => setShowFoodModal(false)}
                >
                  ×
                </button>
              </div>
              
              <div className={styles.modalContent}>
                <div className={styles.searchSection}>

                  <div className={styles.searchInput}>
                    <span>Rechercher un aliment :</span>
                    <input 
                      type="text" 
                      value={newFood}
                      onChange={(e) => setNewFood(e.target.value)}
                      placeholder="pomme"
                      className={styles.searchField}
                    />
                    <button onClick={searchFood} className={styles.searchButton}>Ok</button>
                  </div>
                </div>

                <div className={styles.resultsSection}>
                  {searchResults.map((food) => (
                    <div key={food.id} className={styles.foodResult}>
                      <div className={styles.foodCheckbox}>
                        <input 
                          type="checkbox" 
                          checked={selectedFoodItem?.id === food.id}
                          onChange={() => setSelectedFoodItem(food)}
                        />
                      </div>
                      
                      <div className={styles.foodDetails}>
                        <div className={styles.foodName}>{food.name}</div>
                        
                        {selectedFoodItem?.id === food.id && (
                          <div className={styles.foodOptions}>
                            <div className={styles.optionRow}>
                              <span>▶ Choisir la quantité consommée :</span>
                              <select className={styles.quantitySelect}>
                                <option>{food.options.quantity}</option>
                              </select>
                              <input 
                                type="number" 
                                value={foodQuantity}
                                onChange={(e) => handleQuantityChange(e.target.value)}
                                className={styles.amountInput}
                                min="0.1"
                                step="0.1"
                              />
                              <select className={styles.unitSelect}>
                                <option>{food.options.unit}</option>
                              </select>
                              <span className={styles.weight}>({calculateTotalWeight(food.options.weight, foodQuantity)})</span>
                            </div>
                            
                            <div className={styles.optionRow}>
                              <span>▶ Ajouter à mon repas :</span>
                              <div className={styles.mealIcons}>
                                <span 
                                  className={`${styles.mealIcon} ${selectedMealType === 'petitDejeuner' ? styles.selectedMeal : ''}`}
                                  onClick={() => setSelectedMealType('petitDejeuner')}
                                  title="Petit Déjeuner"
                                >
                                  🥐
                                </span>
                                <span 
                                  className={`${styles.mealIcon} ${selectedMealType === 'dejeuner' ? styles.selectedMeal : ''}`}
                                  onClick={() => setSelectedMealType('dejeuner')}
                                  title="Déjeuner"
                                >
                                  🍽️
                                </span>
                                <span 
                                  className={`${styles.mealIcon} ${selectedMealType === 'collation' ? styles.selectedMeal : ''}`}
                                  onClick={() => setSelectedMealType('collation')}
                                  title="Collation"
                                >
                                  🍎
                                </span>
                                <span 
                                  className={`${styles.mealIcon} ${selectedMealType === 'diner' ? styles.selectedMeal : ''}`}
                                  onClick={() => setSelectedMealType('diner')}
                                  title="Dîner"
                                >
                                  🍖
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className={styles.modalActions}>
                  <button 
                    onClick={addSelectedFood}
                    className={styles.addButton}
                    disabled={!selectedFoodItem}
                  >
                    Ajouter l'aliment sélectionné
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
