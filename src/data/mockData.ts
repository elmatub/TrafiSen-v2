// Données mock pour la simulation du backend TrafiSen

export const mockUsers = [
  { id: '1', name: 'Mamadou Diallo', phone: '+221771234567', points: 1250, level: 'gold', reports: 45, validated: 42 },
  { id: '2', name: 'Aminata Sow', phone: '+221762345678', points: 890, level: 'silver', reports: 32, validated: 28 },
  { id: '3', name: 'Moussa Faye', phone: '+221701456789', points: 2100, level: 'platinum', reports: 78, validated: 75 },
  { id: '4', name: 'Fatou Diop', phone: '+221771567890', points: 650, level: 'bronze', reports: 18, validated: 15 },
  { id: '5', name: 'Cheikh Fall', phone: '+221762678901', points: 1750, level: 'gold', reports: 56, validated: 52 },
];

export const mockIncidents = [
  { id: '1', type: 'accident', lat: 14.6928, lng: -17.4467, severity: 'high', title: 'Accident Avenue Pompidou', description: 'Collision entre 2 véhicules, circulation bloquée', time: new Date(Date.now() - 15 * 60000).toISOString(), reportedBy: 'Mamadou Diallo', verified: true },
  { id: '2', type: 'travaux', lat: 14.7167, lng: -17.4667, severity: 'medium', title: 'Travaux Rue de la Liberté', description: 'Finitions bitume, durée estimée 3 jours', time: new Date(Date.now() - 45 * 60000).toISOString(), reportedBy: 'Aminata Sow', verified: true },
  { id: '3', type: 'embouteillage', lat: 14.7040, lng: -17.4540, severity: 'medium', title: 'Bouchon carrefour Médina', description: 'File de 500m, cause accident en cours', time: new Date(Date.now() - 8 * 60000).toISOString(), reportedBy: 'Système IA', verified: true },
  { id: '4', type: 'incident', lat: 14.6950, lng: -17.4250, severity: 'low', title: 'Feu de signalisation défaillant', description: 'Feu orange clignotant, intervention programmée', time: new Date(Date.now() - 120 * 60000).toISOString(), reportedBy: 'Moussa Faye', verified: true },
  { id: '5', type: 'danger', lat: 14.7100, lng: -17.4400, severity: 'high', title: 'Nids de poule dangereux', description: 'Plusieurs nids de poule, risque pour les deux-roues', time: new Date(Date.now() - 60 * 60000).toISOString(), reportedBy: 'Cheikh Fall', verified: false },
];

export const mockCameras = [
  { id: 'cam1', name: 'Caméra Carrefour Liberté', lat: 14.7167, lng: -17.4667, status: 'active', lastUpdate: new Date(Date.now() - 2 * 60000).toISOString(), vehicles: 145, congestion: 35 },
  { id: 'cam2', name: 'Caméra Avenue Pompidou', lat: 14.6928, lng: -17.4467, status: 'active', lastUpdate: new Date(Date.now() - 1 * 60000).toISOString(), vehicles: 230, congestion: 78 },
  { id: 'cam3', name: 'Caméra Rond-point Almadies', lat: 14.7050, lng: -17.4750, status: 'maintenance', lastUpdate: new Date(Date.now() - 60 * 60000).toISOString(), vehicles: 0, congestion: 0 },
  { id: 'cam4', name: 'Caméra Pont Fass', lat: 14.7100, lng: -17.4300, status: 'active', lastUpdate: new Date(Date.now() - 3 * 60000).toISOString(), vehicles: 89, congestion: 52 },
  { id: 'cam5', name: 'Caméra Marché Tilène', lat: 14.6950, lng: -17.4150, status: 'active', lastUpdate: new Date(Date.now() - 5 * 60000).toISOString(), vehicles: 312, congestion: 85 },
  { id: 'cam6', name: 'Caméra Hôpital Principal', lat: 14.7000, lng: -17.4550, status: 'active', lastUpdate: new Date(Date.now() - 1 * 60000).toISOString(), vehicles: 67, congestion: 28 },
];

export const mockRewards = [
  { id: '1', name: 'Réduction 10% Dakar Dem Dikk', points: 500, category: 'transport', description: 'Bons de réduction valables 30 jours' },
  { id: '2', name: 'Bon carburant 5000 FCFA', points: 1000, category: 'carburant', description: 'Valable dans les stations Total partenaires' },
  { id: '3', name: 'Accès VIP match Lions', points: 2500, category: 'events', description: 'Places en tribunes pour matchs de football' },
  { id: '4', name: 'Coffret Welcome Dakar', points: 2000, category: 'sponsor', description: 'Products from local businesses' },
  { id: '5', name: 'Coursier gratuit 3 trajets', points: 800, category: 'delivery', description: 'Service de livraison sans frais' },
];

export const mockMinistryReports = [
  { id: '1', title: 'Travaux de reconstruction Route Nationale 1', location: ' Pikine', startDate: '2026-04-15', endDate: '2026-05-30', status: 'in_progress', impact: 'medium' },
  { id: '2', title: 'Installation nouveaux feux tricolores', location: 'Carrefour Scat', startDate: '2026-04-20', endDate: '2026-04-25', status: 'planned', impact: 'low' },
  { id: '3', title: 'Réfection pont Hann', location: 'Hann', startDate: '2026-03-01', endDate: '2026-06-30', status: 'in_progress', impact: 'high' },
  { id: '4', title: 'Pose câbles fibre optique', location: 'Zone du Port', startDate: '2026-04-18', endDate: '2026-04-30', status: 'in_progress', impact: 'medium' },
];

export const mockMinistryZones = [
  {
    id: 'zone_1',
    name: 'Zone travaux Plateau',
    description: 'Fermeture temporaire d’une portion de la route principale.',
    severity: 'high',
    active: true,
    points: [
      { lat: 14.6955, lng: -17.4500 },
      { lat: 14.6965, lng: -17.4440 },
      { lat: 14.6900, lng: -17.4430 },
      { lat: 14.6915, lng: -17.4495 },
    ],
  },
  {
    id: 'zone_2',
    name: 'Zone risque Médina',
    description: 'Secteur signalé avec plusieurs incidents et circulation ralentie.',
    severity: 'medium',
    active: true,
    points: [
      { lat: 14.6990, lng: -17.4440 },
      { lat: 14.7010, lng: -17.4400 },
      { lat: 14.6980, lng: -17.4370 },
      { lat: 14.6955, lng: -17.4410 },
    ],
  },
];

export const mockAnnouncements = [
  {
    id: 'ann_1',
    title: 'Travaux Avenue Cheikh Anta Diop',
    location: 'UCAD - Fann',
    description: 'Réfection de la chaussée, circulation réduite à 1 voie.',
    startDate: '2026-04-27',
    endDate: '2026-05-05',
    impact: 'high',
    status: 'approved',
    submittedBy: 'Ministère des Transports',
    reviewedBy: 'Super Administrateur',
    reviewComment: 'Conforme et impact confirmé.',
    reviewedAt: new Date(Date.now() - 3600000).toISOString(),
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 'ann_2',
    title: 'Maintenance feux tricolores Liberté 6',
    location: 'Liberté 6',
    description: 'Intervention technique de nuit pour modernisation des feux.',
    startDate: '2026-04-29',
    endDate: '2026-04-30',
    impact: 'medium',
    status: 'under_review',
    submittedBy: 'Ministère des Transports',
    reviewedBy: null,
    reviewComment: '',
    reviewedAt: null,
    createdAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: 'ann_3',
    title: 'Fermeture partielle Corniche Ouest',
    location: 'Corniche Ouest',
    description: 'Pose de glissières de sécurité. Déviation recommandée.',
    startDate: '2026-05-02',
    endDate: '2026-05-10',
    impact: 'high',
    status: 'rejected',
    submittedBy: 'Ministère des Transports',
    reviewedBy: 'Super Administrateur',
    reviewComment: 'Dates incohérentes avec le planning inter-ministériel.',
    reviewedAt: new Date(Date.now() - 86400000).toISOString(),
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
];

export const mockAIPredictions = [
  { id: '1', zone: 'Carrefour Liberté', predictionTime: '30 min', congestionLevel: 75, cause: 'Match de football au Stade Lat Dior à 19h', confidence: 92, alternativeRoutes: ['Via HLM', 'Via Biscuiterie'] },
  { id: '2', zone: 'Centre-ville Dakar', predictionTime: '60 min', congestionLevel: 85, cause: 'Friday prayer at Grande Mosquée', confidence: 88, alternativeRoutes: ['Corniche Ouest', 'Route des Almadies'] },
  { id: '3', zone: 'Marché Tilène', predictionTime: '120 min', congestionLevel: 90, cause: 'Marché hebdomadaire dimanche matin', confidence: 95, alternativeRoutes: ['Rue Prince', 'Avenue Malick Sy'] },
];

export const mockAuditLog = [
  { id: '1', action: 'Création compte utilisateur', user: 'Admin Système', target: 'Marie Louise Diop', timestamp: new Date(Date.now() - 2 * 3600000).toISOString(), severity: 'info' },
  { id: '2', action: 'Modification seuil alerte IA', user: 'Super Admin', target: 'Config IA', timestamp: new Date(Date.now() - 5 * 3600000).toISOString(), severity: 'warning' },
  { id: '3', action: 'Ajout caméra IoT', user: 'Super Admin', target: 'Caméra Cam7', timestamp: new Date(Date.now() - 8 * 3600000).toISOString(), severity: 'info' },
  { id: '4', action: 'Tentative accès non autorisée', user: 'Inconnu', target: 'Dashboard Admin', timestamp: new Date(Date.now() - 12 * 3600000).toISOString(), severity: 'critical' },
];

export const currentUser = mockUsers[0]; // Mamadou Diallo par défaut

// Fonction helper pour générer des données temporelles
export const getRecentActivity = () => {
  return [
    { type: 'report', message: 'Accident signalé à Avenue Pompidou', time: '12 min', points: 50 },
    { type: 'validation', message: 'Votre signalement a été validé par 3 usagers', time: '1h', points: 30 },
    { type: 'level', message: 'Badge Or activé !', time: '2h', points: 0 },
    { type: 'reward', message: 'Réduction 10% obtenue', time: '1 jour', points: -500 },
  ];
};

// KPIs simulés pour dashboard
export const getDashboardKPIs = () => ({
  totalUsers: 45823,
  activeUsersToday: 3245,
  incidentsReported: 156,
  incidentsValidated: 142,
  avgResponseTime: '4.2 min',
  congestionScore: 68,
  camerasOnline: 23,
  camerasTotal: 28,
  aiAccuracy: 94.5,
});

// Données heatmap pour carte prédictive
export const getHeatmapData = () => [
  { lat: 14.6928, lng: -17.4467, intensity: 0.9 },
  { lat: 14.7167, lng: -17.4667, intensity: 0.7 },
  { lat: 14.7050, lng: -17.4750, intensity: 0.6 },
  { lat: 14.6950, lng: -17.4150, intensity: 0.85 },
  { lat: 14.7100, lng: -17.4300, intensity: 0.5 },
  { lat: 14.7000, lng: -17.4550, intensity: 0.4 },
  { lat: 14.6850, lng: -17.4380, intensity: 0.75 },
];