export type LanguageCode = 'en' | 'fr' | 'es' | 'rw' | 'sw';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  shortLabel: string;
  locale: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', label: 'English', shortLabel: 'EN', locale: 'en-US' },
  { code: 'fr', label: 'Français', shortLabel: 'FR', locale: 'fr-FR' },
  { code: 'es', label: 'Español', shortLabel: 'ES', locale: 'es-ES' },
  { code: 'rw', label: 'Ikinyarwanda', shortLabel: 'RW', locale: 'rw-RW' },
  { code: 'sw', label: 'Kiswahili', shortLabel: 'SW', locale: 'sw-KE' },
];

export interface Translations {
  common: {
    loadingApp: string;
    loadError: string;
    save: string;
    saving: string;
    cancel: string;
    close: string;
    dismiss: string;
    delete: string;
    add: string;
    goal: string;
    synced: string;
    unsavedChanges: string;
    signIn: string;
    signingIn: string;
    signOut: string;
    continueWithGoogle: string;
    openingGoogle: string;
    getStarted: string;
    freePlan: string;
    plusPreview: string;
    plusActive: string;
    plusShort: string;
    lightMode: string;
    darkMode: string;
    switchToLight: string;
    switchToDark: string;
    light: string;
    dark: string;
    system: string;
    appearance: string;
    language: string;
    privacyTerms: string;
    installApp: string;
    installIos: string;
    offlineViewing: string;
    todayTag: string;
    dailyLog: string;
    goodMorning: string;
    goodAfternoon: string;
    goodEvening: string;
    gotIt: string;
  };
  nav: {
    today: string;
    habits: string;
    workouts: string;
    nutrition: string;
    vitals: string;
    timers: string;
    trends: string;
    coach: string;
    goals: string;
    daywellPlus: string;
    upgradePlus: string;
    more: string;
    primaryNav: string;
    mobileNav: string;
    moreWorkouts: string;
    moreCoach: string;
    moreVitals: string;
    moreTimers: string;
    moreGoals: string;
    morePlusActive: string;
    morePlusUpgrade: string;
  };
  reminders: {
    hydrationBanner: string;
    bedtimeBanner: string;
  };
  toasts: {
    activityAdded: string;
    activityRemoved: string;
    mealLogged: string;
    mealRemoved: string;
    measurementSaved: string;
    measurementDeleted: string;
    workoutSaved: string;
    workoutDeleted: string;
    habitAdded: string;
    habitUpdated: string;
    habitArchived: string;
    habitRestored: string;
    habitDeleted: string;
    starterHabitsAdded: string;
    sampleWeekLoaded: string;
    goalsSaved: string;
    heightSaved: string;
    nutritionGoalsUpdated: string;
    postureExists: string;
    postureAdded: string;
    plusEnabled: string;
    switchedFree: string;
    recordsCleared: string;
    csvExported: string;
    jsonDownloaded: string;
    checkInSaved: string;
    sleepUpdated: string;
    stepsUpdated: string;
    freeHabitLimit: string;
  };
  welcome: {
    navTrack: string;
    navHow: string;
    navPrivacy: string;
    eyebrow: string;
    headline: string;
    subheadline: string;
    storageNote: string;
    features: {
      hydrationTitle: string;
      hydrationDesc: string;
      sleepTitle: string;
      sleepDesc: string;
      movementTitle: string;
      movementDesc: string;
      habitsTitle: string;
      habitsDesc: string;
    };
    howTitle: string;
    howSubtitle: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    privacyTitle: string;
    privacyDesc: string;
    footerBrand: string;
    footerSync: string;
  };
  today: {
    prevDay: string;
    nextDay: string;
    hydration: string;
    sleep: string;
    activeMinutes: string;
    steps: string;
    hrs: string;
    min: string;
    quality: string;
    logSleep: string;
    editSleep: string;
    sleepQualityPlaceholder: string;
    sleepQ1: string;
    sleepQ2: string;
    sleepQ3: string;
    sleepQ4: string;
    sleepQ5: string;
    setTotal: string;
    totalStepsPlaceholder: string;
    dailyHabits: string;
    completedOf: string;
    noActiveHabits: string;
    manageHabits: string;
    startRoutinesTitle: string;
    startRoutinesDesc: string;
    addStarterHabits: string;
    createCustomHabit: string;
    streakSuffix: string;
    activityLog: string;
    activityLogDesc: string;
    addEntry: string;
    closeForm: string;
    activityPlaceholder: string;
    minutesPlaceholder: string;
    caloriesPlaceholder: string;
    optionalNote: string;
    saveEntry: string;
    noActivities: string;
    moodReflection: string;
    moodReflectionDesc: string;
    mood: string;
    energyLevel: string;
    notSet: string;
    dailyNote: string;
    dailyNotePlaceholder: string;
    saveCheckIn: string;
    moods: Record<string, string>;
    activityTypes: Record<string, string>;
    habitCategories: Record<string, string>;
  };
  goals: {
    eyebrow: string;
    title: string;
    dailyTargetsTitle: string;
    dailyTargetsDesc: string;
    hydrationUnit: string;
    weightUnit: string;
    waterTarget: string;
    sleepTarget: string;
    activeTarget: string;
    stepsTarget: string;
    calorieTarget: string;
    proteinTarget: string;
    weightTarget: string;
    heightTarget: string;
    saveTargets: string;
    savingTargets: string;
    appearanceDesc: string;
    languageDesc: string;
    remindersTitle: string;
    remindersDesc: string;
    hydrationNudge: string;
    interval: string;
    everyHours: string;
    activeHoursHint: string;
    bedtimeWindDown: string;
    targetBedtime: string;
    bedtimeHint: string;
    browserAlertsDesc: string;
    notSupported: string;
    enableBrowserAlerts: string;
    disableBrowserAlerts: string;
    exportTitle: string;
    exportDesc: string;
    jsonBackup: string;
    jsonPlus: string;
    print: string;
    printPlus: string;
    clearTitle: string;
    clearDesc: string;
    clearData: string;
    confirmDelete: string;
    clearing: string;
    privacyTitle: string;
    privacyDesc: string;
    viewPrivacy: string;
    deleteAccountTitle: string;
    deleteAccountDesc: string;
    deleteAccountBtn: string;
    confirmAccountDelete: string;
    deleting: string;
  };
  privacy: {
    title: string;
    closeAria: string;
    recordsTitle: string;
    recordsBody: string;
    aiTitle: string;
    aiBody: string;
    disclaimerTitle: string;
    disclaimerBody: string;
    controlsTitle: string;
    controlsBody: string;
  };
  views: {
    habitsTitle: string;
    workoutsTitle: string;
    nutritionTitle: string;
    vitalsTitle: string;
    timersTitle: string;
    trendsTitle: string;
    coachTitle: string;
    premiumTitle: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  en: {
    common: {
      loadingApp: 'Loading Daywell...',
      loadError: 'Could not load your saved records. Please refresh to try again.',
      save: 'Save',
      saving: 'Saving...',
      cancel: 'Cancel',
      close: 'Close',
      dismiss: 'Dismiss',
      delete: 'Delete',
      add: 'Add',
      goal: 'Goal',
      synced: 'Synced',
      unsavedChanges: 'Unsaved changes',
      signIn: 'Sign in',
      signingIn: 'Signing in...',
      signOut: 'Sign out',
      continueWithGoogle: 'Continue with Google',
      openingGoogle: 'Opening Google...',
      getStarted: 'Get started',
      freePlan: 'Free plan',
      plusPreview: 'Plus preview',
      plusActive: 'Plus active',
      plusShort: 'Plus',
      lightMode: 'Light mode',
      darkMode: 'Dark mode',
      switchToLight: 'Switch to light mode',
      switchToDark: 'Switch to dark mode',
      light: 'Light',
      dark: 'Dark',
      system: 'System',
      appearance: 'Appearance',
      language: 'Language',
      privacyTerms: 'Privacy & terms',
      installApp: 'Install app',
      installIos: 'Install on iOS',
      offlineViewing: 'Offline — viewing cached view',
      todayTag: 'Today',
      dailyLog: 'Daily log',
      goodMorning: 'Good morning',
      goodAfternoon: 'Good afternoon',
      goodEvening: 'Good evening',
      gotIt: 'Got it',
    },
    nav: {
      today: 'Today',
      habits: 'Habits',
      workouts: 'Workouts',
      nutrition: 'Nutrition',
      vitals: 'Vitals',
      timers: 'Timers',
      trends: 'Trends',
      coach: 'AI Coach',
      goals: 'Goals',
      daywellPlus: 'Daywell Plus',
      upgradePlus: 'Upgrade to Plus',
      more: 'More',
      primaryNav: 'Primary navigation',
      mobileNav: 'Mobile navigation',
      moreWorkouts: 'Workouts & exercises',
      moreCoach: 'AI Coach (Plus)',
      moreVitals: 'Body & vitals',
      moreTimers: 'Breathing & fasting timers',
      moreGoals: 'Goals, reminders & exports',
      morePlusActive: 'Daywell Plus (Active)',
      morePlusUpgrade: 'Upgrade to Daywell Plus',
    },
    reminders: {
      hydrationBanner: 'Hydration nudge — pause for a glass of water to stay on pace today.',
      bedtimeBanner: 'Bedtime wind-down — target is {time}. Consider dimming screens and stretching.',
    },
    toasts: {
      activityAdded: 'Activity added',
      activityRemoved: 'Activity removed',
      mealLogged: 'Meal logged',
      mealRemoved: 'Meal removed',
      measurementSaved: 'Measurement saved',
      measurementDeleted: 'Measurement deleted',
      workoutSaved: 'Workout saved',
      workoutDeleted: 'Workout deleted',
      habitAdded: 'Habit added',
      habitUpdated: 'Habit updated',
      habitArchived: 'Habit archived',
      habitRestored: 'Habit restored',
      habitDeleted: 'Habit deleted',
      starterHabitsAdded: 'Starter habits added',
      sampleWeekLoaded: 'Sample week loaded',
      goalsSaved: 'Goals saved',
      heightSaved: 'Height saved',
      nutritionGoalsUpdated: 'Nutrition goals updated',
      postureExists: 'Posture habit is already in your list',
      postureAdded: 'Posture habit added to Habits & Today',
      plusEnabled: 'Daywell Plus preview enabled',
      switchedFree: 'Switched to Free plan',
      recordsCleared: 'Wellness records cleared',
      csvExported: 'CSV exported',
      jsonDownloaded: 'JSON backup downloaded',
      checkInSaved: 'Check-in saved',
      sleepUpdated: 'Sleep updated',
      stepsUpdated: 'Steps updated',
      freeHabitLimit: 'Free plan allows up to 10 active habits — explore Daywell Plus',
    },
    welcome: {
      navTrack: 'What you track',
      navHow: 'How it works',
      navPrivacy: 'Privacy',
      eyebrow: 'Personal wellness journal · Synced to your account',
      headline: 'A calm daily record for healthy living.',
      subheadline:
        'Log water, sleep, movement, habits, and reflections in under a minute each day. Review clear weekly trends without clutter or noisy dashboards.',
      storageNote: 'Private per-account storage · Export CSV anytime',
      features: {
        hydrationTitle: 'Hydration',
        hydrationDesc: 'Tap to log water in milliliters or ounces against your daily target.',
        sleepTitle: 'Sleep & recovery',
        sleepDesc: 'Track nightly hours and rest quality to spot energy patterns early.',
        movementTitle: 'Movement',
        movementDesc: 'Record daily active minutes, steps, walks, workouts, and meals.',
        habitsTitle: 'Daily habits',
        habitsDesc: 'Build repeatable routines with quiet streak counts and reflections.',
      },
      howTitle: 'Designed for daily consistency',
      howSubtitle:
        'Three short workflows keep your health records accurate without turning self-care into homework.',
      step1Title: '01. Log the essentials',
      step1Desc:
        'Quick-tap buttons increment water, active minutes, and steps. Add sleep hours, mood, and a brief note whenever you pause.',
      step2Title: '02. Check off routines',
      step2Desc:
        'Define the small daily habits that matter to you—hydration, movement, nutrition, sleep, or mindfulness—and track steady streaks.',
      step3Title: '03. Review weekly trends',
      step3Desc:
        'Compare hydration, sleep duration, and active minutes across 7, 14, or 30 days. Click any date in your history to refine past notes.',
      privacyTitle: 'Your wellness records stay strictly yours',
      privacyDesc:
        'Every profile, daily check-in, habit, and activity log is scoped to your verified Google account. Download your full history as CSV or clear saved records anytime from Goals.',
      footerBrand: 'Daywell · Personal Healthy-Life Tracker',
      footerSync: 'Google Sign-In · Cloud Firestore Sync',
    },
    today: {
      prevDay: 'Previous day',
      nextDay: 'Next day',
      hydration: 'Hydration',
      sleep: 'Sleep',
      activeMinutes: 'Active minutes',
      steps: 'Steps',
      hrs: 'hrs',
      min: 'min',
      quality: 'Quality',
      logSleep: 'Log sleep',
      editSleep: 'Edit sleep',
      sleepQualityPlaceholder: 'Quality',
      sleepQ1: '1 · Poor',
      sleepQ2: '2 · Restless',
      sleepQ3: '3 · Okay',
      sleepQ4: '4 · Rested',
      sleepQ5: '5 · Deep',
      setTotal: 'Set total',
      totalStepsPlaceholder: 'Total steps',
      dailyHabits: 'Daily habits',
      completedOf: '{done} of {total} completed',
      noActiveHabits: 'No active habits yet',
      manageHabits: 'Manage habits',
      startRoutinesTitle: 'Start with a few simple routines',
      startRoutinesDesc:
        'Add your own habits or load five balanced daily essentials covering hydration, movement, nutrition, sleep, and mindfulness.',
      addStarterHabits: 'Add starter habits',
      createCustomHabit: 'Create custom habit',
      streakSuffix: '{count}d streak',
      activityLog: 'Activity log',
      activityLogDesc: 'Workouts, walks, meals, and mindfulness sessions',
      addEntry: 'Add entry',
      closeForm: 'Close',
      activityPlaceholder: 'e.g., Morning park walk',
      minutesPlaceholder: 'Minutes',
      caloriesPlaceholder: 'kcal (optional)',
      optionalNote: 'Optional note',
      saveEntry: 'Save entry',
      noActivities: 'No activities logged for this day yet.',
      moodReflection: 'Mood & reflection',
      moodReflectionDesc: 'Capture how you feel to connect habits with energy',
      mood: 'Mood',
      energyLevel: 'Energy level',
      notSet: 'Not set',
      dailyNote: 'Daily note',
      dailyNotePlaceholder: 'What helped your focus, sleep, or energy today?',
      saveCheckIn: 'Save check-in',
      moods: {
        great: 'Energized',
        good: 'Steady',
        calm: 'Calm',
        tired: 'Tired',
        stressed: 'Stressed',
      },
      activityTypes: {
        walk: 'Walk',
        workout: 'Workout',
        meal: 'Meal',
        mindfulness: 'Mindfulness',
      },
      habitCategories: {
        hydration: 'Hydration',
        movement: 'Movement',
        nutrition: 'Nutrition',
        sleep: 'Sleep',
        mindfulness: 'Mindfulness',
      },
    },
    goals: {
      eyebrow: 'Personal daily targets, units & data exports',
      title: 'Goals & preferences',
      dailyTargetsTitle: 'Daily targets',
      dailyTargetsDesc:
        'Progress rings on Today, Nutrition, Vitals, and Trends update immediately when saved.',
      hydrationUnit: 'Hydration unit',
      weightUnit: 'Weight unit',
      waterTarget: 'Water target ({unit})',
      sleepTarget: 'Sleep target (hours)',
      activeTarget: 'Active minutes target',
      stepsTarget: 'Daily steps target',
      calorieTarget: 'Calorie target (kcal)',
      proteinTarget: 'Protein target (g)',
      weightTarget: 'Weight target ({unit})',
      heightTarget: 'Height for BMI (cm)',
      saveTargets: 'Save targets',
      savingTargets: 'Saving targets...',
      appearanceDesc: 'Choose light, dark, or match your device setting. Saved on this device.',
      languageDesc: 'Choose the display language for Daywell. Saved on this device.',
      remindersTitle: 'Hydration & bedtime reminders',
      remindersDesc:
        'Saved on this device only. Shows a quiet in-app banner when due, with optional browser alerts.',
      hydrationNudge: 'Hydration nudge',
      interval: 'Interval',
      everyHours: 'Every {n} hour(s)',
      activeHoursHint: 'Active between 7:00 AM and 10:00 PM.',
      bedtimeWindDown: 'Bedtime wind-down',
      targetBedtime: 'Target bedtime',
      bedtimeHint: 'Nudges 30 minutes before your target time.',
      browserAlertsDesc: 'Optional browser notifications (only while Daywell is open)',
      notSupported: 'Not supported in browser',
      enableBrowserAlerts: 'Enable browser alerts',
      disableBrowserAlerts: 'Disable browser alerts',
      exportTitle: 'Export history',
      exportDesc:
        'Download {count} logged day(s) as CSV, or export a full JSON backup with Daywell Plus.',
      jsonBackup: 'JSON backup',
      jsonPlus: 'JSON · Plus',
      print: 'Print',
      printPlus: 'Print · Plus',
      clearTitle: 'Clear wellness records',
      clearDesc:
        'Deletes all saved habits, daily logs, activities, workouts, meals, and body measurements.',
      clearData: 'Clear data',
      confirmDelete: 'Confirm delete',
      clearing: 'Clearing...',
      privacyTitle: 'Privacy, AI data & terms',
      privacyDesc: 'Review how your wellness logs and optional AI requests are handled.',
      viewPrivacy: 'View privacy notice',
      deleteAccountTitle: 'Delete account',
      deleteAccountDesc:
        'Permanently deletes your profile, all saved records, and your Daywell sign-in.',
      deleteAccountBtn: 'Delete account',
      confirmAccountDelete: 'Confirm account delete',
      deleting: 'Deleting...',
    },
    privacy: {
      title: 'Privacy, AI data & terms',
      closeAria: 'Close privacy notice',
      recordsTitle: 'Your wellness records',
      recordsBody:
        'Habits, daily check-ins, workouts, meals, and body measurements are stored privately in your Firebase account under your user ID. Other users cannot read or modify your records.',
      aiTitle: 'AI Coach & meal photo scanning',
      aiBody:
        'When you choose to use the AI Coach, Weekly Brief, meal text estimator, or meal photo scanner, only the relevant summary, text, or resized meal photo is sent over an authenticated request to the server-side Gemini endpoint to return your result. Daywell does not store uploaded meal photos in your database or browser history.',
      disclaimerTitle: 'Wellness disclaimer',
      disclaimerBody:
        'Daywell is a personal wellness tracking tool—not a medical device. BMI ranges, nutrition estimates, workout templates, and AI Coach responses are informational only and do not constitute medical advice, diagnosis, or treatment. Always consult a qualified clinician for medical concerns.',
      controlsTitle: 'Your data controls',
      controlsBody:
        'You can export your history as CSV or JSON anytime from Goals, clear your saved wellness records, or permanently delete your account and profile. Hydration, bedtime reminders, and fasting timer state stay in local storage on this device.',
    },
    views: {
      habitsTitle: 'Habits',
      workoutsTitle: 'Workouts',
      nutritionTitle: 'Nutrition',
      vitalsTitle: 'Body & vitals',
      timersTitle: 'Wellness timers',
      trendsTitle: 'Trends & history',
      coachTitle: 'AI Coach',
      premiumTitle: 'Plans & Daywell Plus',
    },
  },

  fr: {
    common: {
      loadingApp: 'Chargement de Daywell...',
      loadError: 'Impossible de charger vos données. Veuillez actualiser la page.',
      save: 'Enregistrer',
      saving: 'Enregistrement...',
      cancel: 'Annuler',
      close: 'Fermer',
      dismiss: 'Ignorer',
      delete: 'Supprimer',
      add: 'Ajouter',
      goal: 'Objectif',
      synced: 'Synchronisé',
      unsavedChanges: 'Modifications non enregistrées',
      signIn: 'Connexion',
      signingIn: 'Connexion...',
      signOut: 'Déconnexion',
      continueWithGoogle: 'Continuer avec Google',
      openingGoogle: 'Ouverture de Google...',
      getStarted: 'Commencer',
      freePlan: 'Offre gratuite',
      plusPreview: 'Aperçu Plus',
      plusActive: 'Plus actif',
      plusShort: 'Plus',
      lightMode: 'Mode clair',
      darkMode: 'Mode sombre',
      switchToLight: 'Passer en mode clair',
      switchToDark: 'Passer en mode sombre',
      light: 'Clair',
      dark: 'Sombre',
      system: 'Système',
      appearance: 'Apparence',
      language: 'Langue',
      privacyTerms: 'Confidentialité',
      installApp: "Installer l'appli",
      installIos: 'Installer sur iOS',
      offlineViewing: 'Hors ligne — vue en cache',
      todayTag: "Aujourd'hui",
      dailyLog: 'Journal du jour',
      goodMorning: 'Bonjour',
      goodAfternoon: 'Bon après-midi',
      goodEvening: 'Bonsoir',
      gotIt: 'Compris',
    },
    nav: {
      today: "Aujourd'hui",
      habits: 'Habitudes',
      workouts: 'Séances',
      nutrition: 'Nutrition',
      vitals: 'Mesures',
      timers: 'Minuteurs',
      trends: 'Tendances',
      coach: 'Coach IA',
      goals: 'Objectifs',
      daywellPlus: 'Daywell Plus',
      upgradePlus: 'Passer à Plus',
      more: 'Plus',
      primaryNav: 'Navigation principale',
      mobileNav: 'Navigation mobile',
      moreWorkouts: 'Séances et exercices',
      moreCoach: 'Coach IA (Plus)',
      moreVitals: 'Corps et constantes',
      moreTimers: 'Respiration et jeûne',
      moreGoals: 'Objectifs, rappels et exports',
      morePlusActive: 'Daywell Plus (Actif)',
      morePlusUpgrade: 'Passer à Daywell Plus',
    },
    reminders: {
      hydrationBanner: "Rappel d'hydratation — buvez un verre d'eau pour rester dans le rythme.",
      bedtimeBanner: "Heure du coucher — objectif {time}. Pensez à baisser les écrans et vous étirer.",
    },
    toasts: {
      activityAdded: 'Activité ajoutée',
      activityRemoved: 'Activité supprimée',
      mealLogged: 'Repas enregistré',
      mealRemoved: 'Repas supprimé',
      measurementSaved: 'Mesure enregistrée',
      measurementDeleted: 'Mesure supprimée',
      workoutSaved: 'Séance enregistrée',
      workoutDeleted: 'Séance supprimée',
      habitAdded: 'Habitude ajoutée',
      habitUpdated: 'Habitude mise à jour',
      habitArchived: 'Habitude archivée',
      habitRestored: 'Habitude restaurée',
      habitDeleted: 'Habitude supprimée',
      starterHabitsAdded: 'Habitudes de départ ajoutées',
      sampleWeekLoaded: 'Semaine exemple chargée',
      goalsSaved: 'Objectifs enregistrés',
      heightSaved: 'Taille enregistrée',
      nutritionGoalsUpdated: 'Objectifs nutrition mis à jour',
      postureExists: 'Cette habitude de posture est déjà dans votre liste',
      postureAdded: 'Habitude de posture ajoutée',
      plusEnabled: 'Aperçu Daywell Plus activé',
      switchedFree: 'Passé à l’offre gratuite',
      recordsCleared: 'Données effacées',
      csvExported: 'CSV exporté',
      jsonDownloaded: 'Sauvegarde JSON téléchargée',
      checkInSaved: 'Bilan enregistré',
      sleepUpdated: 'Sommeil mis à jour',
      stepsUpdated: 'Pas mis à jour',
      freeHabitLimit: "L'offre gratuite permet 10 habitudes actives — découvrez Daywell Plus",
    },
    welcome: {
      navTrack: 'Ce que vous suivez',
      navHow: 'Comment ça marche',
      navPrivacy: 'Confidentialité',
      eyebrow: 'Journal de bien-être personnel · Synchronisé',
      headline: 'Un suivi quotidien calme pour une vie saine.',
      subheadline:
        "Notez eau, sommeil, mouvement, habitudes et ressentis en moins d'une minute par jour. Suivez vos tendances sans surcharge.",
      storageNote: 'Stockage privé par compte · Export CSV à tout moment',
      features: {
        hydrationTitle: 'Hydratation',
        hydrationDesc: 'Enregistrez votre eau en ml ou oz par rapport à votre objectif.',
        sleepTitle: 'Sommeil & récupération',
        sleepDesc: "Suivez vos heures et la qualité du repos pour repérer vos cycles d'énergie.",
        movementTitle: 'Mouvement',
        movementDesc: 'Notez minutes actives, pas, marches, séances et repas.',
        habitsTitle: 'Habitudes quotidiennes',
        habitsDesc: 'Construisez des routines régulières avec un suivi discret des séries.',
      },
      howTitle: 'Pensé pour la régularité',
      howSubtitle: 'Trois gestes simples pour garder un suivi fiable sans contrainte.',
      step1Title: "01. Notez l'essentiel",
      step1Desc:
        'Ajoutez eau, minutes actives et pas en un geste. Complétez sommeil, humeur et note quand vous voulez.',
      step2Title: '02. Validez vos routines',
      step2Desc:
        'Choisissez les petites habitudes qui comptent — hydratation, mouvement, nutrition, sommeil ou calme.',
      step3Title: '03. Analysez vos tendances',
      step3Desc:
        'Comparez hydratation, sommeil et activité sur 7, 14 ou 30 jours. Ouvrez n’importe quel jour.',
      privacyTitle: 'Vos données restent strictement privées',
      privacyDesc:
        'Chaque profil et journal est lié à votre compte Google vérifié. Exportez ou supprimez vos données depuis Objectifs.',
      footerBrand: 'Daywell · Suivi bien-être personnel',
      footerSync: 'Connexion Google · Cloud Firestore',
    },
    today: {
      prevDay: 'Jour précédent',
      nextDay: 'Jour suivant',
      hydration: 'Hydratation',
      sleep: 'Sommeil',
      activeMinutes: 'Minutes actives',
      steps: 'Pas',
      hrs: 'h',
      min: 'min',
      quality: 'Qualité',
      logSleep: 'Noter le sommeil',
      editSleep: 'Modifier',
      sleepQualityPlaceholder: 'Qualité',
      sleepQ1: '1 · Mauvais',
      sleepQ2: '2 · Agité',
      sleepQ3: '3 · Correct',
      sleepQ4: '4 · Reposé',
      sleepQ5: '5 · Profond',
      setTotal: 'Définir',
      totalStepsPlaceholder: 'Total de pas',
      dailyHabits: 'Habitudes du jour',
      completedOf: '{done} sur {total} terminées',
      noActiveHabits: 'Aucune habitude active',
      manageHabits: 'Gérer',
      startRoutinesTitle: 'Commencez avec quelques routines simples',
      startRoutinesDesc:
        'Ajoutez vos propres habitudes ou chargez cinq essentiels équilibrés pour bien démarrer.',
      addStarterHabits: 'Ajouter les essentiels',
      createCustomHabit: 'Créer une habitude',
      streakSuffix: '{count} j',
      activityLog: 'Journal d’activité',
      activityLogDesc: 'Séances, marches, repas et moments de calme',
      addEntry: 'Ajouter',
      closeForm: 'Fermer',
      activityPlaceholder: 'ex., Marche matinale au parc',
      minutesPlaceholder: 'Minutes',
      caloriesPlaceholder: 'kcal (optionnel)',
      optionalNote: 'Note optionnelle',
      saveEntry: 'Enregistrer',
      noActivities: 'Aucune activité enregistrée pour ce jour.',
      moodReflection: 'Humeur & réflexion',
      moodReflectionDesc: 'Notez votre ressenti pour relier habitudes et énergie',
      mood: 'Humeur',
      energyLevel: "Niveau d'énergie",
      notSet: 'Non défini',
      dailyNote: 'Note du jour',
      dailyNotePlaceholder: "Qu'est-ce qui a aidé votre énergie ou votre concentration ?",
      saveCheckIn: 'Enregistrer',
      moods: {
        great: 'Énergique',
        good: 'Stable',
        calm: 'Calme',
        tired: 'Fatigué',
        stressed: 'Stressé',
      },
      activityTypes: {
        walk: 'Marche',
        workout: 'Séance',
        meal: 'Repas',
        mindfulness: 'Calme',
      },
      habitCategories: {
        hydration: 'Hydratation',
        movement: 'Mouvement',
        nutrition: 'Nutrition',
        sleep: 'Sommeil',
        mindfulness: 'Calme',
      },
    },
    goals: {
      eyebrow: 'Objectifs quotidiens, unités et exports',
      title: 'Objectifs & préférences',
      dailyTargetsTitle: 'Objectifs quotidiens',
      dailyTargetsDesc:
        "Les anneaux de progression s'actualisent immédiatement après enregistrement.",
      hydrationUnit: "Unité d'eau",
      weightUnit: 'Unité de poids',
      waterTarget: 'Objectif eau ({unit})',
      sleepTarget: 'Objectif sommeil (heures)',
      activeTarget: 'Objectif minutes actives',
      stepsTarget: 'Objectif pas quotidiens',
      calorieTarget: 'Objectif calories (kcal)',
      proteinTarget: 'Objectif protéines (g)',
      weightTarget: 'Objectif poids ({unit})',
      heightTarget: 'Taille pour IMC (cm)',
      saveTargets: 'Enregistrer les objectifs',
      savingTargets: 'Enregistrement...',
      appearanceDesc: 'Choisissez clair, sombre ou le réglage de votre appareil.',
      languageDesc: "Choisissez la langue d'affichage de Daywell.",
      remindersTitle: 'Rappels eau & coucher',
      remindersDesc: 'Enregistrés localement sur cet appareil.',
      hydrationNudge: "Rappel d'eau",
      interval: 'Intervalle',
      everyHours: 'Toutes les {n} h',
      activeHoursHint: 'Actif entre 7h00 et 22h00.',
      bedtimeWindDown: 'Heure de coucher',
      targetBedtime: 'Heure cible',
      bedtimeHint: 'Alerte 30 minutes avant votre heure cible.',
      browserAlertsDesc: 'Notifications navigateur optionnelles (quand Daywell est ouvert)',
      notSupported: 'Non pris en charge',
      enableBrowserAlerts: 'Activer les alertes',
      disableBrowserAlerts: 'Désactiver les alertes',
      exportTitle: "Exporter l'historique",
      exportDesc: 'Téléchargez {count} jour(s) en CSV ou une sauvegarde JSON avec Daywell Plus.',
      jsonBackup: 'Sauvegarde JSON',
      jsonPlus: 'JSON · Plus',
      print: 'Imprimer',
      printPlus: 'Imprimer · Plus',
      clearTitle: 'Effacer les données',
      clearDesc: 'Supprime toutes vos habitudes, séances, repas et mesures enregistrés.',
      clearData: 'Effacer',
      confirmDelete: 'Confirmer',
      clearing: 'Suppression...',
      privacyTitle: 'Confidentialité & conditions',
      privacyDesc: 'Consultez comment vos données et requêtes IA sont gérées.',
      viewPrivacy: 'Voir la notice',
      deleteAccountTitle: 'Supprimer le compte',
      deleteAccountDesc: 'Supprime définitivement votre profil, vos données et votre accès.',
      deleteAccountBtn: 'Supprimer le compte',
      confirmAccountDelete: 'Confirmer la suppression',
      deleting: 'Suppression...',
    },
    privacy: {
      title: 'Confidentialité, IA & conditions',
      closeAria: 'Fermer la notice',
      recordsTitle: 'Vos données de bien-être',
      recordsBody:
        'Vos habitudes, bilans, séances, repas et mesures sont stockés de façon privée dans votre compte Firebase. Personne d’autre ne peut y accéder.',
      aiTitle: 'Coach IA & analyse photo',
      aiBody:
        'Lorsque vous utilisez le Coach IA ou le scanner de repas, seul le résumé ou la photo redimensionnée est envoyé de façon sécurisée pour obtenir la réponse. Les photos ne sont pas conservées.',
      disclaimerTitle: 'Avertissement',
      disclaimerBody:
        'Daywell est un outil de suivi personnel et non un dispositif médical. Consultez un professionnel de santé pour tout avis médical.',
      controlsTitle: 'Contrôle des données',
      controlsBody:
        'Exportez vos données en CSV ou JSON, effacez vos enregistrements ou supprimez votre compte à tout moment depuis Objectifs.',
    },
    views: {
      habitsTitle: 'Habitudes',
      workoutsTitle: 'Séances',
      nutritionTitle: 'Nutrition',
      vitalsTitle: 'Corps & constantes',
      timersTitle: 'Minuteurs bien-être',
      trendsTitle: 'Tendances & historique',
      coachTitle: 'Coach IA',
      premiumTitle: 'Offres & Daywell Plus',
    },
  },

  es: {
    common: {
      loadingApp: 'Cargando Daywell...',
      loadError: 'No se pudieron cargar tus registros. Recarga la página.',
      save: 'Guardar',
      saving: 'Guardando...',
      cancel: 'Cancelar',
      close: 'Cerrar',
      dismiss: 'Descartar',
      delete: 'Eliminar',
      add: 'Añadir',
      goal: 'Meta',
      synced: 'Sincronizado',
      unsavedChanges: 'Cambios sin guardar',
      signIn: 'Iniciar sesión',
      signingIn: 'Iniciando...',
      signOut: 'Cerrar sesión',
      continueWithGoogle: 'Continuar con Google',
      openingGoogle: 'Abriendo Google...',
      getStarted: 'Empezar',
      freePlan: 'Plan gratuito',
      plusPreview: 'Vista Plus',
      plusActive: 'Plus activo',
      plusShort: 'Plus',
      lightMode: 'Modo claro',
      darkMode: 'Modo oscuro',
      switchToLight: 'Cambiar a modo claro',
      switchToDark: 'Cambiar a modo oscuro',
      light: 'Claro',
      dark: 'Oscuro',
      system: 'Sistema',
      appearance: 'Apariencia',
      language: 'Idioma',
      privacyTerms: 'Privacidad',
      installApp: 'Instalar app',
      installIos: 'Instalar en iOS',
      offlineViewing: 'Sin conexión — vista en caché',
      todayTag: 'Hoy',
      dailyLog: 'Registro diario',
      goodMorning: 'Buenos días',
      goodAfternoon: 'Buenas tardes',
      goodEvening: 'Buenas noches',
      gotIt: 'Entendido',
    },
    nav: {
      today: 'Hoy',
      habits: 'Hábitos',
      workouts: 'Entrenos',
      nutrition: 'Nutrición',
      vitals: 'Signos',
      timers: 'Temporiz.',
      trends: 'Tendencias',
      coach: 'Coach IA',
      goals: 'Metas',
      daywellPlus: 'Daywell Plus',
      upgradePlus: 'Pasar a Plus',
      more: 'Más',
      primaryNav: 'Navegación principal',
      mobileNav: 'Navegación móvil',
      moreWorkouts: 'Entrenamientos y ejercicios',
      moreCoach: 'Coach IA (Plus)',
      moreVitals: 'Cuerpo y vitales',
      moreTimers: 'Respiración y ayuno',
      moreGoals: 'Metas, recordatorios y descargas',
      morePlusActive: 'Daywell Plus (Activo)',
      morePlusUpgrade: 'Pasar a Daywell Plus',
    },
    reminders: {
      hydrationBanner: 'Recordatorio de agua — bebe un vaso para mantener el ritmo hoy.',
      bedtimeBanner: 'Hora de dormir — meta {time}. Baja la luz de las pantallas y relájate.',
    },
    toasts: {
      activityAdded: 'Actividad añadida',
      activityRemoved: 'Actividad eliminada',
      mealLogged: 'Comida registrada',
      mealRemoved: 'Comida eliminada',
      measurementSaved: 'Medición guardada',
      measurementDeleted: 'Medición eliminada',
      workoutSaved: 'Entrenamiento guardado',
      workoutDeleted: 'Entrenamiento eliminado',
      habitAdded: 'Hábito añadido',
      habitUpdated: 'Hábito actualizado',
      habitArchived: 'Hábito archivado',
      habitRestored: 'Hábito restaurado',
      habitDeleted: 'Hábito eliminado',
      starterHabitsAdded: 'Hábitos iniciales añadidos',
      sampleWeekLoaded: 'Semana de ejemplo cargada',
      goalsSaved: 'Metas guardadas',
      heightSaved: 'Altura guardada',
      nutritionGoalsUpdated: 'Metas de nutrición actualizadas',
      postureExists: 'Este hábito de postura ya está en tu lista',
      postureAdded: 'Hábito de postura añadido',
      plusEnabled: 'Vista previa de Daywell Plus activada',
      switchedFree: 'Cambiado al plan gratuito',
      recordsCleared: 'Registros eliminados',
      csvExported: 'CSV exportado',
      jsonDownloaded: 'Respaldo JSON descargado',
      checkInSaved: 'Registro guardado',
      sleepUpdated: 'Sueño actualizado',
      stepsUpdated: 'Pasos actualizados',
      freeHabitLimit: 'El plan gratuito permite hasta 10 hábitos activos',
    },
    welcome: {
      navTrack: 'Qué registras',
      navHow: 'Cómo funciona',
      navPrivacy: 'Privacidad',
      eyebrow: 'Diario personal de bienestar · Sincronizado',
      headline: 'Un registro diario sereno para vivir mejor.',
      subheadline:
        'Anota agua, sueño, movimiento, hábitos y reflexiones en menos de un minuto al día. Revisa tendencias claras sin ruido.',
      storageNote: 'Almacenamiento privado · Exporta CSV cuando quieras',
      features: {
        hydrationTitle: 'Hidratación',
        hydrationDesc: 'Registra agua en ml u oz frente a tu meta diaria.',
        sleepTitle: 'Sueño y descanso',
        sleepDesc: 'Sigue horas y calidad de descanso para detectar patrones de energía.',
        movementTitle: 'Movimiento',
        movementDesc: 'Anota minutos activos, pasos, caminatas, entrenos y comidas.',
        habitsTitle: 'Hábitos diarios',
        habitsDesc: 'Crea rutinas constantes con rachas tranquilas y reflexiones.',
      },
      howTitle: 'Diseñado para la constancia',
      howSubtitle: 'Tres pasos sencillos para cuidar tu salud sin complicarte.',
      step1Title: '01. Registra lo esencial',
      step1Desc: 'Suma agua, minutos activos y pasos con un toque.',
      step2Title: '02. Marca tus rutinas',
      step2Desc: 'Define hábitos de hidratación, movimiento, nutrición, sueño o calma.',
      step3Title: '03. Revisa tendencias',
      step3Desc: 'Compara tus datos en 7, 14 o 30 días y ajusta cualquier día.',
      privacyTitle: 'Tus datos son estrictamente tuyos',
      privacyDesc:
        'Cada registro pertenece a tu cuenta de Google verificada. Exporta o borra todo desde Metas.',
      footerBrand: 'Daywell · Seguimiento de bienestar',
      footerSync: 'Inicio con Google · Cloud Firestore',
    },
    today: {
      prevDay: 'Día anterior',
      nextDay: 'Día siguiente',
      hydration: 'Hidratación',
      sleep: 'Sueño',
      activeMinutes: 'Minutos activos',
      steps: 'Pasos',
      hrs: 'h',
      min: 'min',
      quality: 'Calidad',
      logSleep: 'Registrar sueño',
      editSleep: 'Editar',
      sleepQualityPlaceholder: 'Calidad',
      sleepQ1: '1 · Malo',
      sleepQ2: '2 · Inquieto',
      sleepQ3: '3 · Regular',
      sleepQ4: '4 · Descansado',
      sleepQ5: '5 · Profundo',
      setTotal: 'Fijar total',
      totalStepsPlaceholder: 'Pasos totales',
      dailyHabits: 'Hábitos diarios',
      completedOf: '{done} de {total} completados',
      noActiveHabits: 'Sin hábitos activos',
      manageHabits: 'Gestionar',
      startRoutinesTitle: 'Empieza con rutinas sencillas',
      startRoutinesDesc: 'Añade tus hábitos o carga cinco básicos equilibrados.',
      addStarterHabits: 'Añadir hábitos iniciales',
      createCustomHabit: 'Crear hábito',
      streakSuffix: '{count}d racha',
      activityLog: 'Registro de actividad',
      activityLogDesc: 'Entrenos, caminatas, comidas y calma',
      addEntry: 'Añadir',
      closeForm: 'Cerrar',
      activityPlaceholder: 'ej., Caminata por el parque',
      minutesPlaceholder: 'Minutos',
      caloriesPlaceholder: 'kcal (opcional)',
      optionalNote: 'Nota opcional',
      saveEntry: 'Guardar',
      noActivities: 'Aún no hay actividades registradas este día.',
      moodReflection: 'Ánimo y reflexión',
      moodReflectionDesc: 'Conecta tus hábitos con cómo te sientes',
      mood: 'Ánimo',
      energyLevel: 'Nivel de energía',
      notSet: 'Sin definir',
      dailyNote: 'Nota diaria',
      dailyNotePlaceholder: '¿Qué ayudó hoy a tu enfoque o energía?',
      saveCheckIn: 'Guardar',
      moods: {
        great: 'Con energía',
        good: 'Estable',
        calm: 'Tranquilo',
        tired: 'Cansado',
        stressed: 'Estresado',
      },
      activityTypes: {
        walk: 'Caminata',
        workout: 'Entreno',
        meal: 'Comida',
        mindfulness: 'Calma',
      },
      habitCategories: {
        hydration: 'Hidratación',
        movement: 'Movimiento',
        nutrition: 'Nutrición',
        sleep: 'Sueño',
        mindfulness: 'Calma',
      },
    },
    goals: {
      eyebrow: 'Metas diarias, unidades y exportaciones',
      title: 'Metas y preferencias',
      dailyTargetsTitle: 'Metas diarias',
      dailyTargetsDesc: 'Los anillos de progreso se actualizan al guardar.',
      hydrationUnit: 'Unidad de agua',
      weightUnit: 'Unidad de peso',
      waterTarget: 'Meta de agua ({unit})',
      sleepTarget: 'Meta de sueño (horas)',
      activeTarget: 'Meta de minutos activos',
      stepsTarget: 'Meta diaria de pasos',
      calorieTarget: 'Meta de calorías (kcal)',
      proteinTarget: 'Meta de proteína (g)',
      weightTarget: 'Meta de peso ({unit})',
      heightTarget: 'Altura para IMC (cm)',
      saveTargets: 'Guardar metas',
      savingTargets: 'Guardando...',
      appearanceDesc: 'Elige modo claro, oscuro o según tu dispositivo.',
      languageDesc: 'Elige el idioma de Daywell. Se guarda en este dispositivo.',
      remindersTitle: 'Recordatorios de agua y sueño',
      remindersDesc: 'Guardados solo en este dispositivo.',
      hydrationNudge: 'Recordatorio de agua',
      interval: 'Intervalo',
      everyHours: 'Cada {n} h',
      activeHoursHint: 'Activo entre las 7:00 y las 22:00.',
      bedtimeWindDown: 'Hora de dormir',
      targetBedtime: 'Hora objetivo',
      bedtimeHint: 'Avisa 30 minutos antes.',
      browserAlertsDesc: 'Alertas opcionales del navegador (con Daywell abierto)',
      notSupported: 'No compatible',
      enableBrowserAlerts: 'Activar alertas',
      disableBrowserAlerts: 'Desactivar alertas',
      exportTitle: 'Exportar historial',
      exportDesc: 'Descarga {count} día(s) en CSV o respaldo JSON con Daywell Plus.',
      jsonBackup: 'Respaldo JSON',
      jsonPlus: 'JSON · Plus',
      print: 'Imprimir',
      printPlus: 'Imprimir · Plus',
      clearTitle: 'Borrar registros',
      clearDesc: 'Elimina todos tus hábitos, registros, entrenos, comidas y mediciones.',
      clearData: 'Borrar datos',
      confirmDelete: 'Confirmar',
      clearing: 'Borrando...',
      privacyTitle: 'Privacidad y términos',
      privacyDesc: 'Consulta cómo se manejan tus datos y consultas de IA.',
      viewPrivacy: 'Ver aviso',
      deleteAccountTitle: 'Eliminar cuenta',
      deleteAccountDesc: 'Elimina permanentemente tu perfil, datos y acceso.',
      deleteAccountBtn: 'Eliminar cuenta',
      confirmAccountDelete: 'Confirmar eliminación',
      deleting: 'Eliminando...',
    },
    privacy: {
      title: 'Privacidad, IA y términos',
      closeAria: 'Cerrar aviso de privacidad',
      recordsTitle: 'Tus registros de bienestar',
      recordsBody:
        'Hábitos, registros, entrenos, comidas y medidas se guardan de forma privada en tu cuenta de Firebase.',
      aiTitle: 'Coach IA y escaneo de comidas',
      aiBody:
        'Al usar funciones de IA solo se envía el texto o imagen redimensionada necesaria. No guardamos tus fotos.',
      disclaimerTitle: 'Aviso de bienestar',
      disclaimerBody:
        'Daywell no es un dispositivo médico. Consulta siempre a un profesional de la salud.',
      controlsTitle: 'Control de tus datos',
      controlsBody:
        'Exporta tu historial en CSV o JSON, borra registros o elimina tu cuenta en cualquier momento desde Metas.',
    },
    views: {
      habitsTitle: 'Hábitos',
      workoutsTitle: 'Entrenamientos',
      nutritionTitle: 'Nutrición',
      vitalsTitle: 'Cuerpo y vitales',
      timersTitle: 'Temporizadores',
      trendsTitle: 'Tendencias e historial',
      coachTitle: 'Coach IA',
      premiumTitle: 'Planes y Daywell Plus',
    },
  },

  rw: {
    common: {
      loadingApp: 'Daywell irimo gufunguka...',
      loadError: 'Ntibishobotse gufungura amakuru yawe. Ongera ugerageze.',
      save: 'Bika',
      saving: 'Birimo kubikwa...',
      cancel: 'Hagarika',
      close: 'Funga',
      dismiss: 'Bireke',
      delete: 'Siba',
      add: 'Ongeraho',
      goal: 'Intego',
      synced: 'Byabitswe',
      unsavedChanges: 'Impinduka ntizirabikwa',
      signIn: 'Injira',
      signingIn: 'Birimo kwinjira...',
      signOut: 'Sohoka',
      continueWithGoogle: 'Komeza na Google',
      openingGoogle: 'Google irimo gufunguka...',
      getStarted: 'Tangira',
      freePlan: 'Ubuntu',
      plusPreview: 'Igerageza rya Plus',
      plusActive: 'Plus irakora',
      plusShort: 'Plus',
      lightMode: 'Urumuri',
      darkMode: 'Umwijima',
      switchToLight: 'Hindura ube mu rumuri',
      switchToDark: 'Hindura ube mu mwijima',
      light: 'Urumuri',
      dark: 'Umwijima',
      system: 'Sisitemu',
      appearance: 'Imigaragarire',
      language: 'Ururimi',
      privacyTerms: 'Ibanga & amategeko',
      installApp: 'Shyiramo porogaramu',
      installIos: 'Shyiramo kuri iOS',
      offlineViewing: 'Nta murongo — urimo kureba ibyabitswe',
      todayTag: 'Uyu munsi',
      dailyLog: 'Inyandiko y’umunsi',
      goodMorning: 'Mwaramutse',
      goodAfternoon: 'Mwiriwe',
      goodEvening: 'Mwiriwe neza',
      gotIt: 'Ndabyumva',
    },
    nav: {
      today: 'Uyu munsi',
      habits: 'Imigenzo',
      workouts: 'Imyitozo',
      nutrition: 'Imirire',
      vitals: 'Ibipimo',
      timers: 'Isaha',
      trends: 'Imigendekere',
      coach: 'Umujyanama IA',
      goals: 'Intego',
      daywellPlus: 'Daywell Plus',
      upgradePlus: 'Jya kuri Plus',
      more: 'Ibindi',
      primaryNav: 'Urutonde rukuru',
      mobileNav: 'Urutonde rwa telefoni',
      moreWorkouts: 'Imyitozo n’ingufu',
      moreCoach: 'Umujyanama IA (Plus)',
      moreVitals: 'Umubiri n’ibipimo',
      moreTimers: 'Guhumeka no kwifata',
      moreGoals: 'Intego, kwibutsa no gusohora',
      morePlusActive: 'Daywell Plus (Irakora)',
      morePlusUpgrade: 'Jya kuri Daywell Plus',
    },
    reminders: {
      hydrationBanner: 'Ibutso ryo kunywa amazi — fata ikirahuri cy’amazi ukomeze intego yawe.',
      bedtimeBanner: 'Igihe cyo kuryama — intego ni {time}. Gabanya urumuri rw’ibikoresho.',
    },
    toasts: {
      activityAdded: 'Igikorwa cyongeweho',
      activityRemoved: 'Igikorwa cyasibwe',
      mealLogged: 'Ifunguro ryabitswe',
      mealRemoved: 'Ifunguro ryasibwe',
      measurementSaved: 'Igipimo cyabitswe',
      measurementDeleted: 'Igipimo cyasibwe',
      workoutSaved: 'Imyitozo yabitswe',
      workoutDeleted: 'Imyitozo yasibwe',
      habitAdded: 'Umugenzo wongeweho',
      habitUpdated: 'Umugenzo wahinduwe',
      habitArchived: 'Umugenzo washyizwe mu bubiko',
      habitRestored: 'Umugenzo wagaruwe',
      habitDeleted: 'Umugenzo wasibwe',
      starterHabitsAdded: 'Imigenzo y’ibanze yongeweho',
      sampleWeekLoaded: 'Icyumweru cy’urugero cyashyizwemo',
      goalsSaved: 'Intego zabitswe',
      heightSaved: 'Uburebure bwabitswe',
      nutritionGoalsUpdated: 'Intego z’imirire zahinduwe',
      postureExists: 'Uyu mugenzo w’imimerere usanzwe uhari',
      postureAdded: 'Umugenzo w’imimerere wongeweho',
      plusEnabled: 'Igerageza rya Daywell Plus ryafunguwe',
      switchedFree: 'Wasubiye ku buryo bw’ubuntu',
      recordsCleared: 'Amakuru yose yasibwe',
      csvExported: 'CSV yasohowe',
      jsonDownloaded: 'JSON yamanuwe',
      checkInSaved: 'Isuzuma ryabitswe',
      sleepUpdated: 'Ibitotsi byahinduwe',
      stepsUpdated: 'Intambwe zahinduwe',
      freeHabitLimit: 'Ubuntu bwemera imigenzo 10 — reba Daywell Plus',
    },
    welcome: {
      navTrack: 'Ibyo ukurikirana',
      navHow: 'Uko bikora',
      navPrivacy: 'Ibanga',
      eyebrow: 'Ikayi y’ubuzima bwiza · Ibihujwe na konti yawe',
      headline: 'Inyandiko ituje ya buri munsi y’ubuzima bwiza.',
      subheadline:
        'Andika amazi, ibitotsi, imyitozo, imigenzo n’ibitekerezo mu gihe gito buri munsi. Reba uko bihagaze nta kavuyo.',
      storageNote: 'Bubikwa mu ibanga · Sohora CSV igihe icyo ari cyo cyose',
      features: {
        hydrationTitle: 'Amazi',
        hydrationDesc: 'Andika amazi wanyoye mu ml cyangwa oz ugereranyije n’intego.',
        sleepTitle: 'Ibitotsi & ikiruhuko',
        sleepDesc: 'Kurikirana amasaha n’ubwiza bw’ibitotsi umenye imbaraga zawe.',
        movementTitle: 'Imyitozo',
        movementDesc: 'Andika iminota wakoresheje, intambwe, urugendo n’amafunguro.',
        habitsTitle: 'Imigenzo ya buri munsi',
        habitsDesc: 'Wubake gahunda ihamye ukurikirana iminsi ikurikirana.',
      },
      howTitle: 'Byateguwe ku bwo gukomeza',
      howSubtitle: 'Ibintu bitatu byoroshye bituma ukurikirana ubuzima neza.',
      step1Title: '01. Andika iby’ingenzi',
      step1Desc: 'Ongeramo amazi, iminota n’intambwe mu kanya gato.',
      step2Title: '02. Emeza imigenzo yawe',
      step2Desc: 'Hitamo imigenzo irimo amazi, imyitozo, imirire, ibitotsi no gutuza.',
      step3Title: '03. Reba imigendekere',
      step3Desc: 'Gereranya iminsi 7, 14 cyangwa 30 ukore impinduka aho bikenewe.',
      privacyTitle: 'Amakuru yawe ni ayawe wenyine',
      privacyDesc:
        'Buri nyandiko ibikwa kuri konti yawe ya Google. Ushobora kuyisohora cyangwa kuyisiba muri Intego.',
      footerBrand: 'Daywell · Gukurikirana ubuzima bwiza',
      footerSync: 'Kwinjira na Google · Cloud Firestore',
    },
    today: {
      prevDay: 'Umunsi ubanziriza',
      nextDay: 'Umunsi ukurikira',
      hydration: 'Amazi',
      sleep: 'Ibitotsi',
      activeMinutes: 'Iminota y’imikoro',
      steps: 'Intambwe',
      hrs: 'amasaha',
      min: 'min',
      quality: 'Ubwiza',
      logSleep: 'Andika ibitotsi',
      editSleep: 'Hindura',
      sleepQualityPlaceholder: 'Ubwiza',
      sleepQ1: '1 · Bibi',
      sleepQ2: '2 · Ntibihagije',
      sleepQ3: '3 · Bisanzwe',
      sleepQ4: '4 · Byiza',
      sleepQ5: '5 · Byiza cyane',
      setTotal: 'Shiraho',
      totalStepsPlaceholder: 'Intambwe zose',
      dailyHabits: 'Imigenzo ya buri munsi',
      completedOf: '{done} kuri {total} byakozwe',
      noActiveHabits: 'Nta migenzo irimo',
      manageHabits: 'Gucunga',
      startRoutinesTitle: 'Tangira n’imigenzo yoroshye',
      startRoutinesDesc: 'Ongeramo iyawe cyangwa ukoreshe itanu y’ibanze.',
      addStarterHabits: 'Ongeramo iy’ibanze',
      createCustomHabit: 'Kora umugenzo',
      streakSuffix: 'iminsi {count}',
      activityLog: 'Ibikorwa by’umunsi',
      activityLogDesc: 'Imyitozo, urugendo, amafunguro no gutuza',
      addEntry: 'Ongeraho',
      closeForm: 'Funga',
      activityPlaceholder: 'urugero: Kugenda mu gitondo',
      minutesPlaceholder: 'Iminota',
      caloriesPlaceholder: 'kcal (si ngombwa)',
      optionalNote: 'Icyitonderwa (si ngombwa)',
      saveEntry: 'Bika',
      noActivities: 'Nta bikorwa birandikwa uyu munsi.',
      moodReflection: 'Imyumvire & ibitekerezo',
      moodReflectionDesc: 'Andika uko wiyumva ubihuze n’imigenzo yawe',
      mood: 'Imyumvire',
      energyLevel: 'Imbaraga',
      notSet: 'Ntibirashyirwaho',
      dailyNote: 'Inyandiko y’umunsi',
      dailyNotePlaceholder: 'Ni iki cyagufashije uyu munsi?',
      saveCheckIn: 'Bika isuzuma',
      moods: {
        great: 'Mfite imbaraga',
        good: 'Neza',
        calm: 'Ntuje',
        tired: 'Ndaruhe',
        stressed: 'Mpangayitse',
      },
      activityTypes: {
        walk: 'Urugendo',
        workout: 'Imyitozo',
        meal: 'Ifunguro',
        mindfulness: 'Gutuza',
      },
      habitCategories: {
        hydration: 'Amazi',
        movement: 'Imyitozo',
        nutrition: 'Imirire',
        sleep: 'Ibitotsi',
        mindfulness: 'Gutuza',
      },
    },
    goals: {
      eyebrow: 'Intego za buri munsi, ibipimo no gusohora amakuru',
      title: 'Intego & ibyifuzo',
      dailyTargetsTitle: 'Intego za buri munsi',
      dailyTargetsDesc: 'Ibimenyetso by’intego bihita bihinduka umaze kubika.',
      hydrationUnit: 'Igipimo cy’amazi',
      weightUnit: 'Igipimo cy’ibiro',
      waterTarget: 'Intego y’amazi ({unit})',
      sleepTarget: 'Intego y’ibitotsi (amasaha)',
      activeTarget: 'Intego y’iminota',
      stepsTarget: 'Intego y’intambwe',
      calorieTarget: 'Intego ya kaloli (kcal)',
      proteinTarget: 'Intego ya poroteyine (g)',
      weightTarget: 'Intego y’ibiro ({unit})',
      heightTarget: 'Uburebure bwa BMI (cm)',
      saveTargets: 'Bika intego',
      savingTargets: 'Birimo kubikwa...',
      appearanceDesc: 'Hitamo urumuri, umwijima cyangwa uko igikoresho kimeze.',
      languageDesc: 'Hitamo ururimi Daywell ikoresha kuri iki gikoresho.',
      remindersTitle: 'Kwibutsa amazi no kuryama',
      remindersDesc: 'Bibikwa kuri iki gikoresho gusa.',
      hydrationNudge: 'Kwibutsa kunywa amazi',
      interval: 'Intera',
      everyHours: 'Buri masaha {n}',
      activeHoursHint: 'Bikora hagati ya saa 1:00 za mu gitondo na saa 4:00 z’ijoro.',
      bedtimeWindDown: 'Kwibutsa kuryama',
      targetBedtime: 'Isaha yo kuryama',
      bedtimeHint: 'Bikwibutsa iminota 30 mbere.',
      browserAlertsDesc: 'Amakuru ya mushakisha (igihe Daywell ifunguye)',
      notSupported: 'Ntibishyigikiwe',
      enableBrowserAlerts: 'Fungura ubutumwa',
      disableBrowserAlerts: 'Hagarika ubutumwa',
      exportTitle: 'Sohora amakuru',
      exportDesc: 'Manura iminsi {count} muri CSV cyangwa JSON hamwe na Daywell Plus.',
      jsonBackup: 'Ububiko bwa JSON',
      jsonPlus: 'JSON · Plus',
      print: 'Sohora ku rupapuro',
      printPlus: 'Rupapuro · Plus',
      clearTitle: 'Siba amakuru yose',
      clearDesc: 'Bisiba imigenzo, ibyanditswe, imyitozo, amafunguro n’ibipimo.',
      clearData: 'Siba amakuru',
      confirmDelete: 'Emeza gusiba',
      clearing: 'Birimo gusibwa...',
      privacyTitle: 'Ibanga, IA & amategeko',
      privacyDesc: 'Reba uko amakuru yawe na IA bicungwa.',
      viewPrivacy: 'Reba ibanga',
      deleteAccountTitle: 'Siba konti',
      deleteAccountDesc: 'Bisiba burundu konti yawe n’amakuru yose.',
      deleteAccountBtn: 'Siba konti',
      confirmAccountDelete: 'Emeza gusiba konti',
      deleting: 'Birimo gusibwa...',
    },
    privacy: {
      title: 'Ibanga, IA & amategeko',
      closeAria: 'Funga ibanga',
      recordsTitle: 'Amakuru yawe y’ubuzima',
      recordsBody:
        'Imigenzo, inyandiko, imyitozo, amafunguro n’ibipimo bibikwa mu ibanga kuri konti yawe ya Firebase.',
      aiTitle: 'Umujyanama IA & ifoto y’amafunguro',
      aiBody:
        'Iyo ukoresheje IA, hoherezwa gusa amakuru akenewe. Amafoto y’amafunguro ntabikwa.',
      disclaimerTitle: 'Icyitonderwa',
      disclaimerBody:
        'Daywell si igikoresho cy’ubuvuzi. Baza muganga mbere yo gufata imyanzuro y’ubuzima.',
      controlsTitle: 'Kugenzura amakuru yawe',
      controlsBody:
        'Ushobora gusohora CSV cyangwa JSON, gusiba amakuru cyangwa konti igihe cyose muri Intego.',
    },
    views: {
      habitsTitle: 'Imigenzo',
      workoutsTitle: 'Imyitozo',
      nutritionTitle: 'Imirire',
      vitalsTitle: 'Umubiri & ibipimo',
      timersTitle: 'Isaha z’ubuzima',
      trendsTitle: 'Imigendekere & amateka',
      coachTitle: 'Umujyanama IA',
      premiumTitle: 'Gahunda & Daywell Plus',
    },
  },

  sw: {
    common: {
      loadingApp: 'Inapakia Daywell...',
      loadError: 'Imeshindwa kupakia kumbukumbu zako. Tafadhali jaribu tena.',
      save: 'Hifadhi',
      saving: 'Inahifadhi...',
      cancel: 'Ghairi',
      close: 'Funga',
      dismiss: 'Ondoa',
      delete: 'Futa',
      add: 'Ongeza',
      goal: 'Lengo',
      synced: 'Imehifadhiwa',
      unsavedChanges: 'Mabadiliko hayajahifadhiwa',
      signIn: 'Ingia',
      signingIn: 'Inaingia...',
      signOut: 'Toka',
      continueWithGoogle: 'Endelea na Google',
      openingGoogle: 'Inafungua Google...',
      getStarted: 'Anza sasa',
      freePlan: 'Mpango wa bure',
      plusPreview: 'Hakikisho la Plus',
      plusActive: 'Plus imewashwa',
      plusShort: 'Plus',
      lightMode: 'Mwanga',
      darkMode: 'Giza',
      switchToLight: 'Badili kuwa mwanga',
      switchToDark: 'Badili kuwa giza',
      light: 'Mwanga',
      dark: 'Giza',
      system: 'Mfumo',
      appearance: 'Mwonekano',
      language: 'Lugha',
      privacyTerms: 'Faragha & masharti',
      installApp: 'Sakinisha programu',
      installIos: 'Sakinisha kwenye iOS',
      offlineViewing: 'Nje ya mtandao — mwonekano uliohifadhiwa',
      todayTag: 'Leo',
      dailyLog: 'Kumbukumbu ya siku',
      goodMorning: 'Habari za asubuhi',
      goodAfternoon: 'Habari za mchana',
      goodEvening: 'Habari za jioni',
      gotIt: 'Nimeelewa',
    },
    nav: {
      today: 'Leo',
      habits: 'Tabia',
      workouts: 'Mazoezi',
      nutrition: 'Lishe',
      vitals: 'Vipimo',
      timers: 'Vipima muda',
      trends: 'Mwenendo',
      coach: 'Kocha IA',
      goals: 'Malengo',
      daywellPlus: 'Daywell Plus',
      upgradePlus: 'Pata Plus',
      more: 'Zaidi',
      primaryNav: 'Urambazaji mkuu',
      mobileNav: 'Urambazaji wa simu',
      moreWorkouts: 'Mazoezi',
      moreCoach: 'Kocha IA (Plus)',
      moreVitals: 'Mwili na vipimo',
      moreTimers: 'Kupumua na kufunga',
      moreGoals: 'Malengo, vikumbusho na usafirishaji',
      morePlusActive: 'Daywell Plus (Imewashwa)',
      morePlusUpgrade: 'Pata Daywell Plus',
    },
    reminders: {
      hydrationBanner: 'Kikumbusho cha maji — kunywa glasi ya maji uendelee na lengo lako.',
      bedtimeBanner: 'Muda wa kulala — lengo ni {time}. Punguza mwanga wa skrini.',
    },
    toasts: {
      activityAdded: 'Shughuli imeongezwa',
      activityRemoved: 'Shughuli imefutwa',
      mealLogged: 'Mlo umehifadhiwa',
      mealRemoved: 'Mlo umefutwa',
      measurementSaved: 'Kipimo kimehifadhiwa',
      measurementDeleted: 'Kipimo kimefutwa',
      workoutSaved: 'Zoezi limehifadhiwa',
      workoutDeleted: 'Zoezi limefutwa',
      habitAdded: 'Tabia imeongezwa',
      habitUpdated: 'Tabia imesasishwa',
      habitArchived: 'Tabia imehifadhiwa',
      habitRestored: 'Tabia imerejeshwa',
      habitDeleted: 'Tabia imefutwa',
      starterHabitsAdded: 'Tabia za msingi zimeongezwa',
      sampleWeekLoaded: 'Wiki ya mfano imepakiwa',
      goalsSaved: 'Malengo yamehifadhiwa',
      heightSaved: 'Urefu umehifadhiwa',
      nutritionGoalsUpdated: 'Malengo ya lishe yamesasishwa',
      postureExists: 'Tabia hii tayari ipo kwenye orodha yako',
      postureAdded: 'Tabia ya mkao imeongezwa',
      plusEnabled: 'Hakikisho la Daywell Plus limewashwa',
      switchedFree: 'Umerudi kwenye mpango wa bure',
      recordsCleared: 'Kumbukumbu zote zimefutwa',
      csvExported: 'CSV imetolewa',
      jsonDownloaded: 'Nakala ya JSON imepakuliwa',
      checkInSaved: 'Maoni yamehifadhiwa',
      sleepUpdated: 'Usingizi umesasishwa',
      stepsUpdated: 'Hatua zimesasishwa',
      freeHabitLimit: 'Mpango wa bure unaruhusu tabia 10 — angalia Daywell Plus',
    },
    welcome: {
      navTrack: 'Unachofuatilia',
      navHow: 'Jinsi inavyofanya kazi',
      navPrivacy: 'Faragha',
      eyebrow: 'Daftari binafsi la afya · Imesawazishwa',
      headline: 'Kumbukumbu tulivu ya kila siku kwa maisha yenye afya.',
      subheadline:
        'Rekodi maji, usingizi, mazoezi, tabia na tafakari kwa chini ya dakika moja kila siku. Ona mwenendo wako kwa uwazi.',
      storageNote: 'Hifadhi binafsi · Hamisha CSV wakati wowote',
      features: {
        hydrationTitle: 'Maji',
        hydrationDesc: 'Rekodi maji kwa ml au oz kulingana na lengo lako.',
        sleepTitle: 'Usingizi na mapumziko',
        sleepDesc: 'Fuatilia saa na ubora wa usingizi ili kutambua mwenendo wa nguvu.',
        movementTitle: 'Mazoezi',
        movementDesc: 'Rekodi dakika za kazi, hatua, matembezi na milo.',
        habitsTitle: 'Tabia za kila siku',
        habitsDesc: 'Jenga taratibu za kudumu kwa ufuatiliaji mtulivu.',
      },
      howTitle: 'Imeundwa kwa uthabiti',
      howSubtitle: 'Hatua tatu fupi za kuweka kumbukumbu zako za afya sawa.',
      step1Title: '01. Rekodi mambo muhimu',
      step1Desc: 'Ongeza maji, dakika na hatua kwa mguso mmoja.',
      step2Title: '02. Kagua tabia zako',
      step2Desc: 'Chagua tabia za maji, mazoezi, lishe, usingizi au utulivu.',
      step3Title: '03. Kagua mwenendo',
      step3Desc: 'Linganisha siku 7, 14 au 30 na urekebishe maelezo ya awali.',
      privacyTitle: 'Kumbukumbu zako ni zako pekee',
      privacyDesc:
        'Kila rekodi inahusishwa na akaunti yako ya Google. Hamisha au futa wakati wowote kupitia Malengo.',
      footerBrand: 'Daywell · Kifuatiliaji cha afya',
      footerSync: 'Ingia na Google · Cloud Firestore',
    },
    today: {
      prevDay: 'Siku iliyopita',
      nextDay: 'Siku inayofuata',
      hydration: 'Maji',
      sleep: 'Usingizi',
      activeMinutes: 'Dakika za shughuli',
      steps: 'Hatua',
      hrs: 'saa',
      min: 'dak',
      quality: 'Ubora',
      logSleep: 'Rekodi usingizi',
      editSleep: 'Hariri',
      sleepQualityPlaceholder: 'Ubora',
      sleepQ1: '1 · Mbaya',
      sleepQ2: '2 · Isiyo tulivu',
      sleepQ3: '3 · Wastani',
      sleepQ4: '4 · Nzuri',
      sleepQ5: '5 · Nzuri sana',
      setTotal: 'Weka jumla',
      totalStepsPlaceholder: 'Jumla ya hatua',
      dailyHabits: 'Tabia za siku',
      completedOf: '{done} kati ya {total} zimekamilika',
      noActiveHabits: 'Hakuna tabia bado',
      manageHabits: 'Simamia',
      startRoutinesTitle: 'Anza na taratibu rahisi',
      startRoutinesDesc: 'Ongeza tabia zako au chagua tano za msingi.',
      addStarterHabits: 'Ongeza za msingi',
      createCustomHabit: 'Unda tabia',
      streakSuffix: 'siku {count}',
      activityLog: 'Orodha ya shughuli',
      activityLogDesc: 'Mazoezi, matembezi, milo na utulivu',
      addEntry: 'Ongeza',
      closeForm: 'Funga',
      activityPlaceholder: 'mf., Kutembea asubuhi',
      minutesPlaceholder: 'Dakika',
      caloriesPlaceholder: 'kcal (hiari)',
      optionalNote: 'Maelezo (hiari)',
      saveEntry: 'Hifadhi',
      noActivities: 'Hakuna shughuli zilizorekodiwa leo.',
      moodReflection: 'Hisia na tafakari',
      moodReflectionDesc: 'Rekodi jinsi unavyojisikia leo',
      mood: 'Hisia',
      energyLevel: 'Kiwango cha nguvu',
      notSet: 'Haijawekwa',
      dailyNote: 'Maelezo ya siku',
      dailyNotePlaceholder: 'Nini kilikusaidia leo?',
      saveCheckIn: 'Hifadhi',
      moods: {
        great: 'Mchangamfu',
        good: 'Tulivu',
        calm: 'Safi',
        tired: 'Nimechoka',
        stressed: 'Msongo',
      },
      activityTypes: {
        walk: 'Matembezi',
        workout: 'Zoezi',
        meal: 'Mlo',
        mindfulness: 'Utulivu',
      },
      habitCategories: {
        hydration: 'Maji',
        movement: 'Mazoezi',
        nutrition: 'Lishe',
        sleep: 'Usingizi',
        mindfulness: 'Utulivu',
      },
    },
    goals: {
      eyebrow: 'Malengo ya siku, vipimo na usafirishaji',
      title: 'Malengo na mapendeleo',
      dailyTargetsTitle: 'Malengo ya kila siku',
      dailyTargetsDesc: 'Pete za maendeleo husasishwa mara tu ukihifadhi.',
      hydrationUnit: 'Kipimo cha maji',
      weightUnit: 'Kipimo cha uzito',
      waterTarget: 'Lengo la maji ({unit})',
      sleepTarget: 'Lengo la usingizi (saa)',
      activeTarget: 'Lengo la dakika',
      stepsTarget: 'Lengo la hatua',
      calorieTarget: 'Lengo la kalori (kcal)',
      proteinTarget: 'Lengo la protini (g)',
      weightTarget: 'Lengo la uzito ({unit})',
      heightTarget: 'Urefu kwa BMI (cm)',
      saveTargets: 'Hifadhi malengo',
      savingTargets: 'Inahifadhi...',
      appearanceDesc: 'Chagua mwanga, giza au mpangilio wa kifaa chako.',
      languageDesc: 'Chagua lugha ya Daywell kwenye kifaa hiki.',
      remindersTitle: 'Vikumbusho vya maji na kulala',
      remindersDesc: 'Vinahifadhiwa kwenye kifaa hiki pekee.',
      hydrationNudge: 'Kikumbusho cha maji',
      interval: 'Muda',
      everyHours: 'Kila saa {n}',
      activeHoursHint: 'Inafanya kazi kati ya 7:00 AM na 10:00 PM.',
      bedtimeWindDown: 'Muda wa kulala',
      targetBedtime: 'Muda lengwa',
      bedtimeHint: 'Inakumbusha dakika 30 kabla.',
      browserAlertsDesc: 'Arifa za hiari za kivinjari (Daywell ikiwa wazi)',
      notSupported: 'Haipatikani',
      enableBrowserAlerts: 'Washa arifa',
      disableBrowserAlerts: 'Zima arifa',
      exportTitle: 'Hamisha historia',
      exportDesc: 'Pakua siku {count} kama CSV au JSON ukiwa na Daywell Plus.',
      jsonBackup: 'Nakala JSON',
      jsonPlus: 'JSON · Plus',
      print: 'Chapisha',
      printPlus: 'Chapisha · Plus',
      clearTitle: 'Futa kumbukumbu zote',
      clearDesc: 'Inafuta tabia, shughuli, mazoezi, milo na vipimo vyote.',
      clearData: 'Futa data',
      confirmDelete: 'Thibitisha',
      clearing: 'Inafuta...',
      privacyTitle: 'Faragha, IA na masharti',
      privacyDesc: 'Ona jinsi kumbukumbu zako na maombi ya IA yanavyoshughulikiwa.',
      viewPrivacy: 'Ona ilani',
      deleteAccountTitle: 'Futa akaunti',
      deleteAccountDesc: 'Inafuta kabisa wasifu, data na akaunti yako.',
      deleteAccountBtn: 'Futa akaunti',
      confirmAccountDelete: 'Thibitisha kufuta akaunti',
      deleting: 'Inafuta...',
    },
    privacy: {
      title: 'Faragha, IA na masharti',
      closeAria: 'Funga ilani ya faragha',
      recordsTitle: 'Kumbukumbu zako za afya',
      recordsBody:
        'Tabia, mazoezi, milo na vipimo vinahifadhiwa kwa siri kwenye akaunti yako ya Firebase.',
      aiTitle: 'Kocha IA na picha za chakula',
      aiBody:
        'Unapotumia IA, maelezo yanayohitajika pekee hutumwa. Picha zako hazihifadhiwi.',
      disclaimerTitle: 'Onyo la afya',
      disclaimerBody:
        'Daywell si kifaa cha matibabu. Wasiliana na daktari kwa ushauri wa kiafya.',
      controlsTitle: 'Udhibiti wa data yako',
      controlsBody:
        'Hamisha CSV au JSON, futa data au futa akaunti yako wakati wowote kupitia Malengo.',
    },
    views: {
      habitsTitle: 'Tabia',
      workoutsTitle: 'Mazoezi',
      nutritionTitle: 'Lishe',
      vitalsTitle: 'Mwili na vipimo',
      timersTitle: 'Vipima muda',
      trendsTitle: 'Mwenendo na historia',
      coachTitle: 'Kocha IA',
      premiumTitle: 'Mipango na Daywell Plus',
    },
  },
};

export function formatTemplate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ''));
}

export function getLocaleForLanguage(lang: LanguageCode): string {
  return LANGUAGE_OPTIONS.find((opt) => opt.code === lang)?.locale ?? 'en-US';
}
