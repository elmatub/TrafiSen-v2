// Écrans Interface Web Ministère - TrafiSen

import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, Badge, Input, Select, KPICard, Tabs, ProgressBar, Modal } from '../../components/ui';
import { Sidebar, TopBar, Breadcrumb } from '../../components/navigation';
import MapLeaflet from '../../components/MapLeaflet';
import { colors } from '../../theme/designSystem';
import { api } from '../../api/simulatedApi';
import { mockAIPredictions } from '../../data/mockData';

// ===== DASHBOARD MINISTÈRE =====
export const MinistryDashboard = ({ sidebarOpen, onToggleSidebar }) => {
  const [kpis, setKpis] = useState(null);
  const [predictions, setPredictions] = useState([]);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [alertData, setAlertData] = useState({
    title: '',
    location: '',
    description: '',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    impact: 'high',
  });
  const [incidents, setIncidents] = useState([]);
  const [zones, setZones] = useState([]);
  const [zoneMode, setZoneMode] = useState(false);
  const [draftZonePoints, setDraftZonePoints] = useState([]);
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneDesc, setNewZoneDesc] = useState('');
  const [newZoneSeverity, setNewZoneSeverity] = useState('high');
  const [savingZone, setSavingZone] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.getDashboardKPIs().then(res => res.success && setKpis(res.data));
    api.getAIPredictions().then(res => res.success && setPredictions(res.data));
    api.getIncidents().then(res => res.success && setIncidents(res.data));
    api.getMinistryZones().then(res => res.success && setZones(res.data));
  }, []);

  const handlePublishAlert = async () => {
    if (!alertData.title.trim() || !alertData.location.trim() || !alertData.description.trim()) {
      alert('Veuillez remplir le titre, la localisation et la description.');
      return;
    }

    const response = await api.submitAnnouncement({
      ...alertData,
      publishNow: true,
    });

    if (response.success) {
      setShowAlertModal(false);
      setAlertData({
        title: '',
        location: '',
        description: '',
        startDate: new Date().toISOString().slice(0, 10),
        endDate: new Date().toISOString().slice(0, 10),
        impact: 'high',
      });
      alert('Alerte publiée et diffusée à tous les utilisateurs.');
    }
  };

  const handleMapClick = useCallback((lat: number, lng: number) => {
    if (!zoneMode) return;
    setDraftZonePoints((prev) => [...prev, { lat, lng }]);
  }, [zoneMode]);

  const handleStartZone = () => {
    setZoneMode(true);
    setDraftZonePoints([]);
    setNewZoneName('');
    setNewZoneDesc('');
    setNewZoneSeverity('high');
  };

  const handleCancelZone = () => {
    setZoneMode(false);
    setDraftZonePoints([]);
  };

  const handleSaveZone = async () => {
    if (draftZonePoints.length < 3) {
      alert('Dessinez au moins 3 points pour définir une zone.');
      return;
    }
    if (!newZoneName.trim()) {
      alert('Donnez un nom à la zone.');
      return;
    }
    setSavingZone(true);
    const response = await api.saveMinistryZone({
      name: newZoneName,
      description: newZoneDesc,
      severity: newZoneSeverity,
      points: draftZonePoints,
    });
    setSavingZone(false);
    if (response.success) {
      setZones((prev) => [response.data, ...prev]);
      setZoneMode(false);
      setDraftZonePoints([]);
      setNewZoneName('');
      setNewZoneDesc('');
      alert('Zone enregistrée avec succès.');
    } else {
      alert('Erreur lors de l’enregistrement de la zone.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onToggle={onToggleSidebar} />

      <div className={`transition-all ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <TopBar
          title="Dashboard Ministère"
          onMenuClick={onToggleSidebar}
          user={{ name: 'Ministère des Transports', role: 'Administrateur' }}
        />

        <div className="p-6">
          {/* Breadcrumb */}
          <Breadcrumb items={[{ label: 'Accueil' }, { label: 'Dashboard' }]} />

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            <KPICard
              title="Incidents actifs"
              value={kpis?.incidentsReported || 156}
              icon={<span>🚨</span>}
              trend="up"
              trendValue="12%"
              color="error"
            />
            <KPICard
              title="Caméras en ligne"
              value={`${kpis?.camerasOnline || 23}/${kpis?.camerasTotal || 28}`}
              icon={<span>📹</span>}
              color="primary"
            />
            <KPICard
              title="Score congestion"
              value={kpis?.congestionScore || 68}
              icon={<span>🚗</span>}
              trend="down"
              trendValue="5%"
              color="warning"
            />
            <KPICard
              title="Précision IA"
              value={`${kpis?.aiAccuracy || 94.5}%`}
              icon={<span>🤖</span>}
              color="success"
            />
          </div>

          {/* Main content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
            {/* AI Predictions */}
            <div className="lg:col-span-2">
              <Card padding="none">
                <div className="p-4 border-b flex justify-between items-center">
                  <h3 className="font-semibold text-lg">🤖 Prédictions IA</h3>
                  <Badge variant="info">En direct</Badge>
                </div>
                <div className="divide-y">
                  {predictions.map(pred => (
                    <div key={pred.id} className="p-4 hover:bg-gray-50">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">📍</span>
                          <span className="font-medium">{pred.zone}</span>
                        </div>
                        <Badge variant={pred.congestionLevel > 80 ? 'error' : pred.congestionLevel > 60 ? 'warning' : 'success'}>
                          {pred.congestionLevel}%
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{pred.cause}</p>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-gray-500">⏱️ Dans {pred.predictionTime}</span>
                        <span className="text-green-600">✅ {pred.confidence}% confiance</span>
                      </div>
                      <div className="flex gap-2 mt-2">
                        {pred.alternativeRoutes.map((route, i) => (
                          <Badge key={i} variant="info">{route}</Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Recent incidents */}
            <div>
              <Card padding="none">
                <div className="p-4 border-b">
                  <h3 className="font-semibold text-lg">🚨 Alertes récentes</h3>
                </div>
                <div className="p-4 space-y-3">
                  {[
                    { title: 'Accident Avenue Pompidou', severity: 'high', time: '12 min' },
                    { title: 'Travaux Rue Liberté', severity: 'medium', time: '45 min' },
                    { title: 'Feu défaillant Médina', severity: 'low', time: '2h' },
                  ].map((incident, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className={`w-3 h-3 rounded-full ${
                        incident.severity === 'high' ? 'bg-red-500' :
                        incident.severity === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                      }`} />
                      <div className="flex-1">
                        <p className="font-medium text-sm">{incident.title}</p>
                        <p className="text-xs text-gray-500">Il y a {incident.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Quick actions */}
              <Card className="mt-4">
                <h3 className="font-semibold mb-3">⚡ Actions rapides</h3>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/ministere/travaux')}>📢 Déclarer travaux</Button>
                  <Button variant="outline" className="w-full justify-start">📊 Générer rapport</Button>
                  <Button variant="outline" className="w-full justify-start" onClick={() => setShowAlertModal(true)}>📨 Envoyer alerte</Button>
                </div>
              </Card>

              <Card className="mt-4">
                <div className="flex items-center justify-between p-4 border-b">
                  <div>
                    <h3 className="font-semibold text-lg">📌 Gestion des zones</h3>
                    <p className="text-sm text-gray-500">Dessinez les zones ministérielles directement sur la carte pour informer les itinéraires et les alertes.</p>
                  </div>
                  <Badge variant="info">{zones.length} zones</Badge>
                </div>
                <div className="p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant={zoneMode ? 'danger' : 'primary'} className="w-full" onClick={zoneMode ? handleCancelZone : handleStartZone}>
                      {zoneMode ? 'Annuler le dessin' : 'Nouveau secteur'}
                    </Button>
                    <Button variant="outline" className="w-full" onClick={handleSaveZone} disabled={!zoneMode || draftZonePoints.length < 3 || !newZoneName.trim()|| savingZone}>
                      {savingZone ? 'Enregistrement...' : 'Enregistrer zone'}
                    </Button>
                  </div>
                  {zoneMode && (
                    <div className="space-y-3">
                      <Input
                        label="Nom de la zone"
                        placeholder="Ex: Zone travaux Plateau"
                        value={newZoneName}
                        onChange={(e) => setNewZoneName(e.target.value)}
                      />
                      <Input
                        label="Description"
                        placeholder="Ex: Fermeture temporaire d’une voie"
                        value={newZoneDesc}
                        onChange={(e) => setNewZoneDesc(e.target.value)}
                      />
                      <Select
                        label="Niveau de sévérité"
                        options={[
                          { value: 'low', label: 'Faible' },
                          { value: 'medium', label: 'Moyen' },
                          { value: 'high', label: 'Élevé' },
                        ]}
                        value={newZoneSeverity}
                        onChange={(e) => setNewZoneSeverity(e.target.value)}
                      />
                      <p className="text-xs text-gray-500">Cliquez sur la carte pour placer au moins 3 points et former une zone.</p>
                    </div>
                  )}
                  <div className="h-72 rounded-3xl overflow-hidden border border-gray-200">
                    <MapLeaflet
                      incidents={incidents}
                      zones={zones}
                      draftZonePoints={draftZonePoints}
                      showCameras={false}
                      onMapClick={handleMapClick}
                      height="100%"
                    />
                  </div>
                  {zones.length > 0 && (
                    <div className="space-y-2 pt-2">
                      {zones.map((zone) => (
                        <div key={zone.id} className="rounded-xl border border-gray-200 p-3">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <p className="font-medium">{zone.name}</p>
                              <p className="text-xs text-gray-500">{zone.description}</p>
                            </div>
                            <Badge variant={zone.severity === 'high' ? 'error' : zone.severity === 'medium' ? 'warning' : 'success'}>{zone.severity}</Badge>
                          </div>
                          <p className="text-xs text-gray-500 mt-2">Points : {zone.points.length}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={showAlertModal} onClose={() => setShowAlertModal(false)} title="Publier une alerte officielle">
        <div className="space-y-3">
          <Input
            label="Titre de l'alerte"
            placeholder="Ex: Fermeture temporaire axe Plateau"
            value={alertData.title}
            onChange={(e) => setAlertData({ ...alertData, title: e.target.value })}
          />
          <Input
            label="Localisation"
            placeholder="Ex: Plateau, Avenue Pompidou"
            value={alertData.location}
            onChange={(e) => setAlertData({ ...alertData, location: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Début"
              type="date"
              value={alertData.startDate}
              onChange={(e) => setAlertData({ ...alertData, startDate: e.target.value })}
            />
            <Input
              label="Fin"
              type="date"
              value={alertData.endDate}
              onChange={(e) => setAlertData({ ...alertData, endDate: e.target.value })}
            />
          </div>
          <Select
            label="Niveau d'impact"
            options={[
              { value: 'low', label: 'Faible' },
              { value: 'medium', label: 'Moyen' },
              { value: 'high', label: 'Élevé' },
            ]}
            value={alertData.impact}
            onChange={(e) => setAlertData({ ...alertData, impact: e.target.value })}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              className="w-full border border-gray-300 rounded-lg p-3 h-24"
              value={alertData.description}
              onChange={(e) => setAlertData({ ...alertData, description: e.target.value })}
              placeholder="Décrivez l'alerte et les recommandations aux usagers."
            />
          </div>
          <div className="flex gap-2 pt-2">
            <Button className="flex-1" onClick={handlePublishAlert}>Publier à tous</Button>
            <Button variant="outline" className="flex-1" onClick={() => setShowAlertModal(false)}>Annuler</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// ===== DÉCLARATION TRAVAUX =====
export const WorkDeclaration = ({ sidebarOpen, onToggleSidebar }) => {
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    startDate: '',
    endDate: '',
    impact: 'medium',
    description: '',
    publishNow: true,
  });
  const [reports, setReports] = useState([]);

  useEffect(() => {
    api.getAnnouncements().then((res) => {
      if (res.success) setReports(res.data);
    });
  }, []);

  const handleSubmit = async () => {
    const response = await api.submitAnnouncement(formData);
    if (response.success) {
      setReports((prev) => [response.data, ...prev]);
    }
    alert(formData.publishNow ? 'Annonce publiée et visible par tous.' : 'Annonce transmise pour validation admin.');
    setFormData({ title: '', location: '', startDate: '', endDate: '', impact: 'medium', description: '', publishNow: true });
  };

  const statusMeta = (status) => {
    if (status === 'approved') return { variant: 'success', label: 'Approuvée' };
    if (status === 'rejected') return { variant: 'error', label: 'Rejetée' };
    return { variant: 'warning', label: 'En revue' };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onToggle={onToggleSidebar} />

      <div className={`transition-all ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <TopBar
          title="Déclaration de travaux"
          onMenuClick={onToggleSidebar}
          user={{ name: 'Ministère des Transports', role: 'Administrateur' }}
        />

        <div className="p-6">
          <Breadcrumb items={[{ label: 'Accueil' }, { label: 'Travaux' }, { label: 'Nouvelle déclaration' }]} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
            {/* Form */}
            <div className="lg:col-span-2">
              <Card>
                <h3 className="font-semibold text-lg mb-4">📝 Créer une nouvelle déclaration</h3>

                <div className="space-y-4">
                  <Input
                    label="Titre des travaux"
                    placeholder="Ex: Réfection route nationale 1"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                  />

                  <Input
                    label="Localisation"
                    placeholder="Ex: Pikine, Route de l'autoroute"
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    icon={<span>📍</span>}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Date de début"
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                    />
                    <Input
                      label="Date de fin prévue"
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                    />
                  </div>

                  <Select
                    label="Impact prévu"
                    options={[
                      { value: 'low', label: 'Faible - Circulation normale' },
                      { value: 'medium', label: 'Moyen - Some delays' },
                      { value: 'high', label: 'Élevé - Blocage partiel' },
                    ]}
                    value={formData.impact}
                    onChange={(e) => setFormData({...formData, impact: e.target.value})}
                  />

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description détaillée</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      placeholder="Décrivez les travaux en détail..."
                      className="w-full p-4 border border-gray-300 rounded-lg h-32"
                    />
                  </div>

                  <label className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-200">
                    <input
                      type="checkbox"
                      checked={formData.publishNow}
                      onChange={(e) => setFormData({ ...formData, publishNow: e.target.checked })}
                    />
                    <div>
                      <p className="text-sm font-medium">Publier directement pour tous les usagers</p>
                      <p className="text-xs text-gray-500">Décochez pour envoyer en validation admin.</p>
                    </div>
                  </label>

                  <div className="bg-blue-50 rounded-lg p-4 flex items-start gap-3">
                    <span className="text-2xl">🗺️</span>
                    <div>
                      <p className="font-medium">Dessiner la zone sur la carte</p>
                      <p className="text-sm text-gray-600">Cliquez pour définir les limites de la zone affectée</p>
                      <div className="mt-3 h-40 bg-gray-200 rounded-lg flex items-center justify-center">
                        Zone de travaux (carte interactive)
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button onClick={handleSubmit} className="flex-1">
                      {formData.publishNow ? 'Publier l’annonce' : 'Envoyer la déclaration'}
                    </Button>
                    <Button variant="outline">Annuler</Button>
                  </div>
                </div>
              </Card>
            </div>

            {/* Recent declarations */}
            <div>
              <Card padding="none">
                <div className="p-4 border-b flex justify-between items-center">
                  <h3 className="font-semibold">Déclarations récentes</h3>
                  <Badge variant="info">{reports.length}</Badge>
                </div>
                <div className="divide-y">
                  {reports.map(report => (
                    <div key={report.id} className="p-4 hover:bg-gray-50">
                      <div className="flex justify-between items-start mb-2 gap-2">
                        <h4 className="font-medium text-sm">{report.title}</h4>
                        <Badge variant={statusMeta(report.status).variant} size="sm">{statusMeta(report.status).label}</Badge>
                      </div>
                      <p className="text-sm text-gray-500">📍 {report.location}</p>
                      <p className="text-xs text-gray-500 mt-2 line-clamp-2">{report.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                        <span>Du {report.startDate}</span>
                        <span>Au {report.endDate}</span>
                      </div>
                      {report.reviewComment ? (
                        <p className="text-xs mt-2 text-gray-600">📝 Avis admin: {report.reviewComment}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== HISTORIQUE ALERTES IA =====
export const AIAlertsHistory = ({ sidebarOpen, onToggleSidebar }) => {
  const [predictions, setPredictions] = useState(mockAIPredictions);
  const [filter, setFilter] = useState('all');

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onToggle={onToggleSidebar} />

      <div className={`transition-all ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <TopBar
          title="Historique des alertes IA"
          onMenuClick={onToggleSidebar}
          user={{ name: 'Ministère des Transports', role: 'Administrateur' }}
        />

        <div className="p-6">
          <Breadcrumb items={[{ label: 'Accueil' }, { label: 'Alertes IA' }]} />

          {/* Filters */}
          <div className="flex items-center gap-4 mt-6 mb-4">
            <span className="text-gray-500">Filtrer par :</span>
            <div className="flex gap-2">
              {['all', 'high', 'medium', 'resolved'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    filter === f ? 'bg-primary text-white' : 'bg-white text-gray-600 border'
                  }`}
                >
                  {f === 'all' ? 'Toutes' : f === 'high' ? 'Critiques' : f === 'medium' ? 'Moyennes' : 'Résolues'}
                </button>
              ))}
            </div>
          </div>

          {/* Timeline */}
          <Card padding="none">
            <div className="p-4 border-b">
              <h3 className="font-semibold">Timeline des alertes</h3>
            </div>
            <div className="divide-y">
              {[
                { time: 'AUJOURD\'HUI - 14:32', zone: 'Carrefour Liberté', level: 85, status: 'active', cause: 'Match de football au Stade Lat Dior' },
                { time: 'AUJOURD\'HUI - 12:15', zone: 'Centre-ville', level: 72, status: 'active', cause: 'Friday prayer crowd' },
                { time: 'HIER - 08:45', zone: 'Marché Tilène', level: 90, status: 'resolved', cause: 'Marché hebdomadaire' },
                { time: '17 Avr - 17:30', zone: 'Pont Hann', level: 65, status: 'resolved', cause: 'Heure de pointe' },
              ].map((alert, i) => (
                <div key={i} className="p-4 flex items-start gap-4 hover:bg-gray-50">
                  <div className="w-3 h-3 mt-1.5 rounded-full bg-gray-300" />
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-xs text-gray-400 mb-1">{alert.time}</p>
                        <h4 className="font-medium">{alert.zone}</h4>
                      </div>
                      <div className="text-right">
                        <span className={`inline-block px-2 py-1 rounded text-sm font-bold ${
                          alert.level > 80 ? 'bg-red-100 text-red-700' :
                          alert.level > 60 ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                        }`}>
                          {alert.level}%
                        </span>
                        <Badge variant={alert.status === 'resolved' ? 'success' : 'warning'} size="sm" className="ml-2">
                          {alert.status === 'resolved' ? 'Résolu' : 'Actif'}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{alert.cause}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Stats summary */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            <Card className="text-center">
              <p className="text-3xl font-bold text-red-500">23</p>
              <p className="text-sm text-gray-500">Alertes critiques</p>
            </Card>
            <Card className="text-center">
              <p className="text-3xl font-bold text-yellow-500">45</p>
              <p className="text-sm text-gray-500">Alertes moyennes</p>
            </Card>
            <Card className="text-center">
              <p className="text-3xl font-bold text-green-500">68</p>
              <p className="text-sm text-gray-500">Résolues (7 jours)</p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== RAPPORTS & EXPORT =====
export const ReportsExport = ({ sidebarOpen, onToggleSidebar }) => {
  const [reportType, setReportType] = useState('weekly');
  const [dateRange, setDateRange] = useState({ start: '2026-04-01', end: '2026-04-18' });

  const reportTypes = [
    { id: 'weekly', label: 'Rapport hebdomadaire', icon: '📅' },
    { id: 'monthly', label: 'Rapport mensuel', icon: '📆' },
    { id: 'incident', label: 'Rapport d\'incidents', icon: '🚨' },
    { id: 'ai', label: 'Performance IA', icon: '🤖' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onToggle={onToggleSidebar} />

      <div className={`transition-all ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <TopBar
          title="Rapports & Export"
          onMenuClick={onToggleSidebar}
          user={{ name: 'Ministère des Transports', role: 'Administrateur' }}
        />

        <div className="p-6">
          <Breadcrumb items={[{ label: 'Accueil' }, { label: 'Rapports' }]} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
            {/* Report generator */}
            <div className="lg:col-span-2">
              <Card>
                <h3 className="font-semibold text-lg mb-4">📊 Générer un rapport</h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Type de rapport</label>
                    <div className="grid grid-cols-2 gap-3">
                      {reportTypes.map(type => (
                        <button
                          key={type.id}
                          onClick={() => setReportType(type.id)}
                          className={`p-4 rounded-xl border-2 text-left transition-all ${
                            reportType === type.id ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <span className="text-2xl block mb-2">{type.icon}</span>
                          <span className="font-medium">{type.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Input label="Date début" type="date" value={dateRange.start} onChange={(e) => setDateRange({...dateRange, start: e.target.value})} />
                    <Input label="Date fin" type="date" value={dateRange.end} onChange={(e) => setDateRange({...dateRange, end: e.target.value})} />
                  </div>

                  {/* Preview placeholder */}
                  <div className="bg-gray-100 rounded-xl p-6 text-center">
                    <span className="text-4xl block mb-2">📄</span>
                    <p className="text-gray-600">Aperçu du rapport</p>
                    <p className="text-sm text-gray-400">Sélectionnez les options ci-dessus</p>
                  </div>

                  <div className="flex gap-3">
                    <Button className="flex-1">📥 Télécharger PDF</Button>
                    <Button variant="outline" className="flex-1">📊 Télécharger Excel</Button>
                  </div>
                </div>
              </Card>
            </div>

            {/* Recent exports */}
            <div>
              <Card padding="none">
                <div className="p-4 border-b">
                  <h3 className="font-semibold">📁 Exports récents</h3>
                </div>
                <div className="divide-y">
                  {[
                    { name: 'Rapport hebdomadaire S15', date: '15 Avr 2026', size: '2.4 MB', format: 'PDF' },
                    { name: 'Stats incidents Mars', date: '1 Avr 2026', size: '1.8 MB', format: 'XLSX' },
                    { name: 'Performance IA Q1', date: '28 Mar 2026', size: '3.1 MB', format: 'PDF' },
                    { name: 'Bilan trafic Fév', date: '1 Mar 2026', size: '2.2 MB', format: 'XLSX' },
                  ].map((report, i) => (
                    <div key={i} className="p-4 hover:bg-gray-50 flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-lg">
                        {report.format === 'PDF' ? '📄' : '📊'}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{report.name}</p>
                        <p className="text-xs text-gray-500">{report.date} • {report.size}</p>
                      </div>
                      <button className="text-primary text-sm">↓</button>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Quick stats */}
              <Card className="mt-4">
                <h3 className="font-semibold mb-3">📈 Statistiques rapides</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Incidents ce mois</span>
                    <span className="font-bold">847</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Temps moyen résolution</span>
                    <span className="font-bold">18 min</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Taux résolution IA</span>
                    <span className="font-bold">94.5%</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};