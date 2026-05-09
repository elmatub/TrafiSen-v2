// API simulée pour TrafiSen Backend

import { mockUsers, mockIncidents, mockCameras, mockRewards, mockMinistryReports, mockMinistryZones, mockAIPredictions, mockAuditLog, mockAnnouncements, getDashboardKPIs, getHeatmapData, getRecentActivity, currentUser } from '../data/mockData';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Simuler les appels API avec délai
export const api = {
  // ===== UTILISATEURS =====
  async getCurrentUser() {
    await delay(300);
    return { success: true, data: currentUser };
  },

  async getLeaderboard() {
    await delay(400);
    return { success: true, data: mockUsers.sort((a, b) => b.points - a.points) };
  },

  async getUserProfile(userId) {
    await delay(300);
    const user = mockUsers.find(u => u.id === userId);
    return { success: true, data: user || currentUser };
  },

  // ===== INCIDENTS =====
  async getIncidents() {
    await delay(400);
    return { success: true, data: mockIncidents };
  },

  async getNearbyIncidents(lat, lng, radius = 5000) {
    await delay(300);
    // Filtre les incidents dans un rayon (simplifié)
    return { success: true, data: mockIncidents };
  },

  async reportIncident(data) {
    await delay(500);
    const newIncident = {
      id: `inc_${Date.now()}`,
      ...data,
      time: new Date().toISOString(),
      reportedBy: currentUser.name,
      verified: false,
    };
    return { success: true, data: newIncident, points: 50 };
  },

  async validateIncident(incidentId) {
    await delay(300);
    return { success: true, data: { incidentId, validated: true }, points: 20 };
  },

  // ===== CAMERAS IoT =====
  async getCameras() {
    await delay(400);
    return { success: true, data: mockCameras };
  },

  async getCameraFeed(cameraId) {
    await delay(500);
    const camera = mockCameras.find(c => c.id === cameraId);
    return { success: true, data: camera };
  },

  // ===== RECOMPENSES =====
  async getRewards() {
    await delay(300);
    return { success: true, data: mockRewards };
  },

  async redeemReward(rewardId) {
    await delay(400);
    const reward = mockRewards.find(r => r.id === rewardId);
    return { success: true, data: reward, remainingPoints: currentUser.points - reward.points };
  },

  // ===== MINISTERE =====
  async getMinistryReports() {
    await delay(400);
    return { success: true, data: mockMinistryReports };
  },

  async createWorkDeclaration(data) {
    await delay(500);
    const newReport = {
      id: `work_${Date.now()}`,
      ...data,
      status: 'planned',
      createdAt: new Date().toISOString(),
    };
    return { success: true, data: newReport };
  },

  async getMinistryZones() {
    await delay(300);
    return { success: true, data: mockMinistryZones };
  },

  async saveMinistryZone(data) {
    await delay(500);
    const newZone = {
      id: `zone_${Date.now()}`,
      ...data,
      active: true,
    };
    mockMinistryZones.unshift(newZone);
    return { success: true, data: newZone };
  },

  // ===== ANNONCES OFFICIELLES =====
  async getAnnouncements(filters = {}) {
    await delay(300);
    const { status } = filters;
    const data = status
      ? mockAnnouncements.filter((announcement) => announcement.status === status)
      : [...mockAnnouncements];
    return { success: true, data };
  },

  async submitAnnouncement(data) {
    await delay(500);
    const publishNow = Boolean(data.publishNow);
    const newAnnouncement = {
      id: `ann_${Date.now()}`,
      ...data,
      status: publishNow ? 'approved' : 'under_review',
      submittedBy: 'Ministère des Transports',
      reviewedBy: publishNow ? 'Ministère (publication directe)' : null,
      reviewComment: publishNow ? 'Annonce publiée immédiatement par le ministère.' : '',
      reviewedAt: publishNow ? new Date().toISOString() : null,
      createdAt: new Date().toISOString(),
    };
    mockAnnouncements.unshift(newAnnouncement);
    return { success: true, data: newAnnouncement };
  },

  async reviewAnnouncement(announcementId, decision, reviewComment = '') {
    await delay(400);
    const announcement = mockAnnouncements.find((item) => item.id === announcementId);
    if (!announcement) {
      return { success: false, error: 'Annonce introuvable' };
    }
    announcement.status = decision === 'approve' ? 'approved' : 'rejected';
    announcement.reviewComment = reviewComment || (decision === 'approve' ? 'Annonce validée.' : 'Annonce refusée.');
    announcement.reviewedBy = 'Super Administrateur';
    announcement.reviewedAt = new Date().toISOString();
    return { success: true, data: announcement };
  },

  async getPublicAnnouncements() {
    await delay(300);
    const data = mockAnnouncements.filter((announcement) => announcement.status === 'approved');
    return { success: true, data };
  },

  async getRouteAlternatives({ durationMinutes = 0, destination = 'Destination' }) {
    await delay(250);
    const activeIncidentPenalty = mockIncidents.filter((incident) => incident.severity === 'high').length;
    const activeZonePenalty = mockMinistryZones.filter((zone) => zone.active && zone.severity === 'high').length;
    const hazardCount = activeIncidentPenalty + activeZonePenalty;
    const base = Math.max(10, durationMinutes || 15);
    return {
      success: true,
      data: [
        {
          id: 'fastest',
          label: 'Le plus rapide',
          eta: `${base} min`,
          confidence: 90,
          note: `Trajet optimisé vers ${destination} en priorisant la vitesse. Risque : ${hazardCount} zone(s) chargée(s) détectée(s).`,
        },
        {
          id: 'balanced',
          label: 'Équilibré',
          eta: `${base + 5} min`,
          confidence: 88,
          note: `Itinéraire alternatif évitant les ${hazardCount} zones à fort impact pour un trajet plus stable.`,
        },
        {
          id: 'safe',
          label: 'Le plus sûr',
          eta: `${base + 9} min`,
          confidence: 95,
          note: 'Privilégie les axes dégagés et les annonces officielles du ministère.',
        },
      ],
    };
  },

  // ===== PREDICTIONS IA =====
  async getAIPredictions() {
    await delay(400);
    return { success: true, data: mockAIPredictions };
  },

  async getCongestionForecast(zone) {
    await delay(300);
    const prediction = mockAIPredictions.find(p => p.zone.includes(zone));
    return { success: true, data: prediction || mockAIPredictions[0] };
  },

  // ===== DASHBOARD =====
  async getDashboardKPIs() {
    await delay(300);
    return { success: true, data: getDashboardKPIs() };
  },

  async getHeatmapData() {
    await delay(400);
    return { success: true, data: getHeatmapData() };
  },

  async getRecentActivity() {
    await delay(200);
    return { success: true, data: getRecentActivity() };
  },

  // ===== AUDIT LOG =====
  async getAuditLog() {
    await delay(400);
    return { success: true, data: mockAuditLog };
  },

  // ===== UTILISATEURS (ADMIN) =====
  async getAllUsers() {
    await delay(500);
    return { success: true, data: mockUsers };
  },

  async createUser(data) {
    await delay(400);
    const newUser = { id: `user_${Date.now()}`, ...data };
    return { success: true, data: newUser };
  },

  async updateUser(userId, data) {
    await delay(400);
    const user = mockUsers.find(u => u.id === userId);
    return { success: true, data: { ...user, ...data } };
  },

  async deleteUser(userId) {
    await delay(300);
    return { success: true, data: { deleted: userId } };
  },

  // ===== CONFIG IA =====
  async getAIConfig() {
    await delay(300);
    return {
      success: true,
      data: {
        alertThreshold: 70,
        predictionHorizon: 60,
        zones: ['Dakar Centre', 'Pikine', 'Guediawaye', 'Rufisque'],
        sensitivity: 0.75,
      }
    };
  },

  async updateAIConfig(config) {
    await delay(400);
    return { success: true, data: config };
  },
};

// Hook personnalisé pour les appels API
export const useApi = () => {
  const call = async (method, ...args) => {
    try {
      return await api[method](...args);
    } catch (error) {
      console.error('API Error:', error);
      return { success: false, error: error.message };
    }
  };
  return { call };
};