// Écrans Interface Super-Administrateur - TrafiSen

import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Button, Card, Badge, Input, Select, KPICard, Tabs, ProgressBar, Modal } from '../../components/ui';
import { Sidebar, TopBar, Breadcrumb } from '../../components/navigation';
import { colors } from '../../theme/designSystem';
import { api } from '../../api/simulatedApi';
import { mockUsers, mockCameras, mockAuditLog, mockRewards, getDashboardKPIs } from '../../data/mockData';

// ===== DASHBOARD GLOBAL =====
export const AdminDashboard = ({ sidebarOpen, onToggleSidebar }) => {
  const [kpis, setKpis] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    api.getDashboardKPIs().then(res => res.success && setKpis(res.data));
  }, []);

  // Sample chart data
  const trafficData = [
    { time: '00h', congestion: 15 },
    { time: '04h', congestion: 10 },
    { time: '08h', congestion: 65 },
    { time: '12h', congestion: 85 },
    { time: '16h', congestion: 92 },
    { time: '20h', congestion: 55 },
    { time: '23h', congestion: 25 },
  ];

  const userGrowthData = [
    { month: 'Jan', users: 12000 },
    { month: 'Fév', users: 18500 },
    { month: 'Mar', users: 28000 },
    { month: 'Avr', users: 45823 },
  ];

  const cameraStatusData = [
    { name: 'Actives', value: 23, color: '#22C55E' },
    { name: 'Maintenance', value: 3, color: '#F59E0B' },
    { name: 'Hors ligne', value: 2, color: '#EF4444' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onToggle={onToggleSidebar} />

      <div className={`transition-all ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <TopBar
          title="Dashboard Super-Admin"
          onMenuClick={onToggleSidebar}
          user={{ name: 'Super Administrateur', role: 'Root Access' }}
        />

        <div className="p-6">
          <Breadcrumb items={[{ label: 'Admin' }, { label: 'Dashboard' }]} />

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            <KPICard
              title="Utilisateurs totaux"
              value={kpis?.totalUsers?.toLocaleString() || '45,823'}
              icon={<span>👥</span>}
              trend="up"
              trendValue="12.5%"
              color="primary"
            />
            <KPICard
              title="Utilisateurs actifs (24h)"
              value={kpis?.activeUsersToday?.toLocaleString() || '3,245'}
              icon={<span>🟢</span>}
              color="success"
            />
            <KPICard
              title="Incidents traités"
              value={kpis?.incidentsValidated || 142}
              icon={<span>✅</span>}
              trend="up"
              trendValue="8%"
              color="accent"
            />
            <KPICard
              title="Score IA"
              value={kpis?.aiAccuracy || 94.5}
              icon={<span>🤖</span>}
              color="info"
            />
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mt-6 mb-4">
            {['overview', 'traffic', 'users', 'system'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  activeTab === tab ? 'bg-primary text-white' : 'bg-white text-gray-600'
                }`}
              >
                {tab === 'overview' ? 'Vue globale' :
                 tab === 'traffic' ? 'Trafic' :
                 tab === 'users' ? 'Utilisateurs' : 'Système'}
              </button>
            ))}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Traffic chart */}
            <Card>
              <h3 className="font-semibold mb-4">📈 Évolution du trafic (24h)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trafficData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="congestion" stroke={colors.primary} strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* User growth */}
            <Card>
              <h3 className="font-semibold mb-4">👥 Croissance utilisateurs</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={userGrowthData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="users" fill={colors.primary} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Camera status pie */}
            <Card>
              <h3 className="font-semibold mb-4">📹 État des caméras</h3>
              <div className="h-64 flex items-center">
                <ResponsiveContainer width="50%" height="100%">
                  <PieChart>
                    <Pie
                      data={cameraStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      dataKey="value"
                    >
                      {cameraStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2">
                  {cameraStatusData.map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm">{item.name}</span>
                      <span className="font-bold ml-auto">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* System status */}
            <Card>
              <h3 className="font-semibold mb-4">⚙️ État du système</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">API Response Time</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-gray-200 rounded-full">
                      <div className="w-3/4 h-2 bg-green-500 rounded-full" />
                    </div>
                    <span className="font-medium">45ms</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Database</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-gray-200 rounded-full">
                      <div className="w-1/2 h-2 bg-green-500 rounded-full" />
                    </div>
                    <span className="font-medium">OK</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">ML Service</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-gray-200 rounded-full">
                      <div className="w-full h-2 bg-green-500 rounded-full" />
                    </div>
                    <span className="font-medium">98.2%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">MQTT Broker</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-gray-200 rounded-full">
                      <div className="w-full h-2 bg-green-500 rounded-full" />
                    </div>
                    <span className="font-medium">Connecté</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== GESTION UTILISATEURS =====
export const UserManagement = ({ sidebarOpen, onToggleSidebar }) => {
  const [users, setUsers] = useState(mockUsers);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.phone.includes(searchTerm)
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onToggle={onToggleSidebar} />

      <div className={`transition-all ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <TopBar
          title="Gestion des utilisateurs"
          onMenuClick={onToggleSidebar}
          user={{ name: 'Super Administrateur', role: 'Root' }}
        />

        <div className="p-6">
          <Breadcrumb items={[{ label: 'Admin' }, { label: 'Utilisateurs' }]} />

          {/* Actions bar */}
          <div className="flex items-center justify-between mt-6 mb-4">
            <Input
              placeholder="Rechercher un utilisateur..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              icon={<span>🔍</span>}
              className="max-w-xs"
            />
            <Button onClick={() => setShowModal(true)}>+ Ajouter utilisateur</Button>
          </div>

          {/* Users table */}
          <Card padding="none">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-4 font-semibold">Utilisateur</th>
                  <th className="text-left p-4 font-semibold">Téléphone</th>
                  <th className="text-left p-4 font-semibold">Points</th>
                  <th className="text-left p-4 font-semibold">Niveau</th>
                  <th className="text-left p-4 font-semibold">Signalements</th>
                  <th className="text-left p-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredUsers.map(user => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="p-4 flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-semibold">
                        {user.name.charAt(0)}
                      </div>
                      <span className="font-medium">{user.name}</span>
                    </td>
                    <td className="p-4 text-gray-600">{user.phone}</td>
                    <td className="p-4 font-bold text-primary">{user.points}</td>
                    <td className="p-4"><Badge variant={user.level}>{user.level}</Badge></td>
                    <td className="p-4">{user.reports} ({user.validated} validés)</td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <button className="p-2 hover:bg-gray-100 rounded-lg">✏️</button>
                        <button className="p-2 hover:bg-gray-100 rounded-lg text-red-500">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4 mt-6">
            <Card className="text-center">
              <p className="text-2xl font-bold text-primary">{users.length}</p>
              <p className="text-sm text-gray-500">Total utilisateurs</p>
            </Card>
            <Card className="text-center">
              <p className="text-2xl font-bold text-green-600">42,567</p>
              <p className="text-sm text-gray-500">Actifs (30 jours)</p>
            </Card>
            <Card className="text-center">
              <p className="text-2xl font-bold text-accent">18</p>
              <p className="text-sm text-gray-500">Nouveaux (7 jours)</p>
            </Card>
            <Card className="text-center">
              <p className="text-2xl font-bold text-red-500">3</p>
              <p className="text-sm text-gray-500">Signalés (abus)</p>
            </Card>
          </div>
        </div>
      </div>

      {/* Add/Edit modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Ajouter / Modifier utilisateur">
        <div className="space-y-4">
          <Input label="Nom complet" placeholder="Mamadou Diallo" />
          <Input label="Téléphone" placeholder="+221 77 123 45 67" />
          <Select label="Niveau" options={[{value: 'bronze', label: 'Bronze'}, {value: 'silver', label: 'Argent'}, {value: 'gold', label: 'Or'}, {value: 'platinum', label: 'Platine'}]} placeholder="Sélectionner..." />
          <Input label="Points initiaux" type="number" placeholder="0" />
          <div className="flex gap-3 pt-4">
            <Button onClick={() => setShowModal(false)} className="flex-1">Enregistrer</Button>
            <Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">Annuler</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// ===== GESTION CAMÉRAS IoT =====
export const CameraManagement = ({ sidebarOpen, onToggleSidebar }) => {
  const [cameras, setCameras] = useState(mockCameras);
  const [selectedCamera, setSelectedCamera] = useState(null);

  const getStatusColor = (status) => {
    return status === 'active' ? 'bg-green-500' : status === 'maintenance' ? 'bg-yellow-500' : 'bg-red-500';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onToggle={onToggleSidebar} />

      <div className={`transition-all ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <TopBar
          title="Gestion des caméras IoT"
          onMenuClick={onToggleSidebar}
          user={{ name: 'Super Administrateur', role: 'Root' }}
        />

        <div className="p-6">
          <Breadcrumb items={[{ label: 'Admin' }, { label: 'Caméras IoT' }]} />

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4 mt-6 mb-6">
            <Card className="text-center">
              <p className="text-3xl font-bold text-green-600">{cameras.filter(c => c.status === 'active').length}</p>
              <p className="text-sm text-gray-500">Actives</p>
            </Card>
            <Card className="text-center">
              <p className="text-3xl font-bold text-yellow-600">{cameras.filter(c => c.status === 'maintenance').length}</p>
              <p className="text-sm text-gray-500">Maintenance</p>
            </Card>
            <Card className="text-center">
              <p className="text-3xl font-bold text-gray-400">{cameras.filter(c => c.status === 'offline').length}</p>
              <p className="text-sm text-gray-500">Hors ligne</p>
            </Card>
            <Card className="text-center">
              <p className="text-3xl font-bold text-primary">{cameras.length}</p>
              <p className="text-sm text-gray-500">Total installé</p>
            </Card>
          </div>

          {/* Map + List */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Map placeholder */}
            <Card className="min-h-96 flex items-center justify-center">
              <div className="text-center">
                <span className="text-6xl">🗺️</span>
                <p className="text-gray-600 mt-2">Carte des caméras</p>
                <p className="text-sm text-gray-400">Réseau IoT Dakar</p>
              </div>
            </Card>

            {/* Camera list */}
            <Card padding="none">
              <div className="p-4 border-b">
                <h3 className="font-semibold">Liste des caméras</h3>
              </div>
              <div className="divide-y max-h-96 overflow-y-auto">
                {cameras.map(camera => (
                  <div
                    key={camera.id}
                    className="p-4 hover:bg-gray-50 cursor-pointer"
                    onClick={() => setSelectedCamera(camera)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${getStatusColor(camera.status)}`} />
                        <span className="text-2xl">📹</span>
                        <div>
                          <p className="font-medium">{camera.name}</p>
                          <p className="text-sm text-gray-500">{camera.lat.toFixed(4)}, {camera.lng.toFixed(4)}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        {camera.status === 'active' && (
                          <>
                            <p className="text-sm font-medium">{camera.vehicles} véhicules</p>
                            <p className="text-xs text-gray-500">Congestion: {camera.congestion}%</p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Selected camera details */}
          {selectedCamera && (
            <Card className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-lg">📹 {selectedCamera.name}</h3>
                <button onClick={() => setSelectedCamera(null)} className="text-gray-400 hover:text-gray-600">✕</button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-100 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold">{selectedCamera.vehicles}</p>
                  <p className="text-sm text-gray-500">Véhicules/5min</p>
                </div>
                <div className="bg-gray-100 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold">{selectedCamera.congestion}%</p>
                  <p className="text-sm text-gray-500">Congestion</p>
                </div>
                <div className="bg-gray-100 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold">{selectedCamera.status}</p>
                  <p className="text-sm text-gray-500">État</p>
                </div>
                <div className="bg-gray-100 rounded-lg p-4 text-center">
                  <p className="text-sm">Il y a {Math.floor((Date.now() - new Date(selectedCamera.lastUpdate)) / 60000)} min</p>
                  <p className="text-sm text-gray-500">Dernière MAJ</p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

// ===== CONFIGURATION IA =====
export const AIConfiguration = ({ sidebarOpen, onToggleSidebar }) => {
  const [config, setConfig] = useState({
    alertThreshold: 70,
    predictionHorizon: 60,
    sensitivity: 75,
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onToggle={onToggleSidebar} />

      <div className={`transition-all ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <TopBar
          title="Configuration IA"
          onMenuClick={onToggleSidebar}
          user={{ name: 'Super Administrateur', role: 'Root' }}
        />

        <div className="p-6">
          <Breadcrumb items={[{ label: 'Admin' }, { label: 'Configuration IA' }]} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            {/* Configuration */}
            <Card>
              <h3 className="font-semibold text-lg mb-4">⚙️ Paramètres prédictifs</h3>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <label className="font-medium">Seuil d'alerte (%)</label>
                    <span className="text-primary font-bold">{config.alertThreshold}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={config.alertThreshold}
                    onChange={(e) => setConfig({...config, alertThreshold: parseInt(e.target.value)})}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <p className="text-sm text-gray-500 mt-1">Déclenche une alerte quand la congestion dépasse ce seuil</p>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="font-medium">Horizon de prédiction (min)</label>
                    <span className="text-primary font-bold">{config.predictionHorizon} min</span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="120"
                    step="15"
                    value={config.predictionHorizon}
                    onChange={(e) => setConfig({...config, predictionHorizon: parseInt(e.target.value)})}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <p className="text-sm text-gray-500 mt-1">Durée d'anticipation des prédictions</p>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="font-medium">Sensibilité du modèle</label>
                    <span className="text-primary font-bold">{config.sensitivity}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={config.sensitivity}
                    onChange={(e) => setConfig({...config, sensitivity: parseInt(e.target.value)})}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <p className="text-sm text-gray-500 mt-1">Plus la valeur est haute, plus le modèle détecte de patterns</p>
                </div>

                <Button onClick={() => alert('Configuration sauvegardée !')} className="w-full">
                  Sauvegarder les modifications
                </Button>
              </div>
            </Card>

            {/* Model info */}
            <div className="space-y-6">
              <Card>
                <h3 className="font-semibold mb-4">🤖 Informations du modèle</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Version</span>
                    <span className="font-medium">v2.3.1</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Entraîné sur</span>
                    <span className="font-medium">2.4M événements</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Précision</span>
                    <span className="font-medium text-green-600">94.5%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Dernière mise à jour</span>
                    <span className="font-medium">12 Avr 2026</span>
                  </div>
                </div>
              </Card>

              <Card>
                <h3 className="font-semibold mb-4">📊 Performance récente</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-green-50 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-green-600">847</p>
                    <p className="text-sm text-gray-600">Prédictions (7j)</p>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-blue-600">92%</p>
                    <p className="text-sm text-gray-600">Taux de succès</p>
                  </div>
                  <div className="bg-yellow-50 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-yellow-600">18min</p>
                    <p className="text-sm text-gray-600">Délai moyen</p>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-purple-600">4</p>
                    <p className="text-sm text-gray-600">Zones surveillées</p>
                  </div>
                </div>
              </Card>

              <Card className="bg-blue-50 border border-blue-200">
                <h3 className="font-semibold mb-2">💡 Astuces d'optimisation</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Réduisez le seuil d'alerte pour plus de réactivité</li>
                  <li>• Augmentez l'horizon pour des prédictions à long terme</li>
                  <li>• Ajustez la sensibilité selon la densité urbaine</li>
                </ul>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== GESTION RÉCOMPENSES =====
export const RewardsManagement = ({ sidebarOpen, onToggleSidebar }) => {
  const [rewards, setRewards] = useState(mockRewards);
  const [partners, setPartners] = useState([
    { name: 'Dakar Dem Dikk', logo: '🚌', active: true },
    { name: 'Total Senegal', logo: '⛽', active: true },
    { name: 'Orange', logo: '📱', active: true },
    { name: 'Marina', logo: '🏪', active: true },
  ]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onToggle={onToggleSidebar} />

      <div className={`transition-all ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <TopBar
          title="Gestion des récompenses"
          onMenuClick={onToggleSidebar}
          user={{ name: 'Super Administrateur', role: 'Root' }}
        />

        <div className="p-6">
          <Breadcrumb items={[{ label: 'Admin' }, { label: 'Récompenses' }]} />

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4 mt-6 mb-6">
            <Card className="text-center">
              <p className="text-3xl font-bold text-primary">{rewards.length}</p>
              <p className="text-sm text-gray-500">Récompenses actives</p>
            </Card>
            <Card className="text-center">
              <p className="text-3xl font-bold text-green-600">1.2M</p>
              <p className="text-sm text-gray-500">Points distribués (mois)</p>
            </Card>
            <Card className="text-center">
              <p className="text-3xl font-bold text-accent">{partners.length}</p>
              <p className="text-sm text-gray-500">Partenaires</p>
            </Card>
            <Card className="text-center">
              <p className="text-3xl font-bold text-blue-600">8,456</p>
              <p className="text-sm text-gray-500">Rédemptions (mois)</p>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Rewards catalog */}
            <Card padding="none">
              <div className="p-4 border-b flex justify-between items-center">
                <h3 className="font-semibold">Catalogue des récompenses</h3>
                <Button size="sm">+ Ajouter</Button>
              </div>
              <div className="divide-y">
                {rewards.map(reward => (
                  <div key={reward.id} className="p-4 flex items-center gap-4">
                    <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center text-2xl">
                      {reward.category === 'transport' ? '🚌' : reward.category === 'carburant' ? '⛽' : reward.category === 'events' ? '🎟️' : '🎁'}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium">{reward.name}</h4>
                      <p className="text-sm text-gray-500">{reward.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">{reward.points} pts</p>
                      <Badge variant="info" size="sm">{reward.category}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Partners */}
            <Card padding="none">
              <div className="p-4 border-b flex justify-between items-center">
                <h3 className="font-semibold">Partenaires</h3>
                <Button size="sm">+ Ajouter</Button>
              </div>
              <div className="divide-y">
                {partners.map((partner, i) => (
                  <div key={i} className="p-4 flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-2xl">
                      {partner.logo}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium">{partner.name}</h4>
                    </div>
                    <div className={`w-3 h-3 rounded-full ${partner.active ? 'bg-green-500' : 'bg-gray-300'}`} />
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== JOURNAL D'AUDIT =====
export const AuditLog = ({ sidebarOpen, onToggleSidebar }) => {
  const [logs, setLogs] = useState(mockAuditLog);
  const [filter, setFilter] = useState('all');

  const getSeverityColor = (severity) => {
    return severity === 'critical' ? 'bg-red-100 text-red-700' :
           severity === 'warning' ? 'bg-yellow-100 text-yellow-700' :
           'bg-blue-100 text-blue-700';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onToggle={onToggleSidebar} />

      <div className={`transition-all ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <TopBar
          title="Journal d'audit"
          onMenuClick={onToggleSidebar}
          user={{ name: 'Super Administrateur', role: 'Root' }}
        />

        <div className="p-6">
          <Breadcrumb items={[{ label: 'Admin' }, { label: 'Audit' }]} />

          {/* Filters */}
          <div className="flex items-center justify-between mt-6 mb-4">
            <div className="flex gap-2">
              {['all', 'info', 'warning', 'critical'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    filter === f ? 'bg-primary text-white' : 'bg-white text-gray-600'
                  }`}
                >
                  {f === 'all' ? 'Toutes' : f === 'warning' ? 'Avertissements' : f === 'critical' ? 'Critiques' : 'Info'}
                </button>
              ))}
            </div>
            <Button variant="outline">📥 Exporter CSV</Button>
          </div>

          {/* Logs table */}
          <Card padding="none">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-4 font-semibold">Horodatage</th>
                  <th className="text-left p-4 font-semibold">Action</th>
                  <th className="text-left p-4 font-semibold">Utilisateur</th>
                  <th className="text-left p-4 font-semibold">Cible</th>
                  <th className="text-left p-4 font-semibold">Gravité</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {logs.map(log => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="p-4 text-sm text-gray-500">
                      {new Date(log.timestamp).toLocaleString('fr-FR')}
                    </td>
                    <td className="p-4 font-medium">{log.action}</td>
                    <td className="p-4 text-gray-600">{log.user}</td>
                    <td className="p-4 text-gray-600">{log.target}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(log.severity)}`}>
                        {log.severity}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4 mt-6">
            <Card className="text-center">
              <p className="text-2xl font-bold text-blue-600">1,247</p>
              <p className="text-sm text-gray-500">Actions (30j)</p>
            </Card>
            <Card className="text-center">
              <p className="text-2xl font-bold text-yellow-600">8</p>
              <p className="text-sm text-gray-500">Avertissements</p>
            </Card>
            <Card className="text-center">
              <p className="text-2xl font-bold text-red-600">2</p>
              <p className="text-sm text-gray-500">Incidents sécurité</p>
            </Card>
            <Card className="text-center">
              <p className="text-2xl font-bold text-primary">5</p>
              <p className="text-sm text-gray-500">Admins actifs</p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== MODERATION DES ANNONCES =====
export const AnnouncementModeration = ({ sidebarOpen, onToggleSidebar }) => {
  const [announcements, setAnnouncements] = useState([]);
  const [filter, setFilter] = useState('under_review');
  const [reviewNote, setReviewNote] = useState('');
  const [selectedId, setSelectedId] = useState('');

  const loadAnnouncements = () => {
    api.getAnnouncements().then((res) => {
      if (res.success) setAnnouncements(res.data);
    });
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const handleReview = async (announcementId, decision) => {
    const response = await api.reviewAnnouncement(announcementId, decision, reviewNote);
    if (response.success) {
      setReviewNote('');
      setSelectedId('');
      loadAnnouncements();
    }
  };

  const visibleAnnouncements = filter === 'all'
    ? announcements
    : announcements.filter((item) => item.status === filter);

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
          title="Validation des annonces"
          onMenuClick={onToggleSidebar}
          user={{ name: 'Super Administrateur', role: 'Modération' }}
        />

        <div className="p-6">
          <Breadcrumb items={[{ label: 'Admin' }, { label: 'Modération' }, { label: 'Annonces' }]} />

          <div className="flex gap-2 mt-6 mb-4">
            {['all', 'under_review', 'approved', 'rejected'].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filter === tab ? 'bg-primary text-white' : 'bg-white text-gray-600 border'
                }`}
              >
                {tab === 'all' ? 'Toutes' : tab === 'under_review' ? 'En revue' : tab === 'approved' ? 'Approuvées' : 'Rejetées'}
              </button>
            ))}
          </div>

          <Card padding="none">
            <div className="divide-y">
              {visibleAnnouncements.map((announcement) => (
                <div key={announcement.id} className="p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-semibold">{announcement.title}</h3>
                    <Badge variant={statusMeta(announcement.status).variant}>{statusMeta(announcement.status).label}</Badge>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">📍 {announcement.location} • {announcement.startDate} → {announcement.endDate}</p>
                  <p className="text-sm text-gray-700 mt-2">{announcement.description}</p>
                  <p className="text-xs text-gray-500 mt-2">Soumis par: {announcement.submittedBy}</p>
                  {announcement.reviewComment ? (
                    <p className="text-xs text-gray-600 mt-1">Avis: {announcement.reviewComment}</p>
                  ) : null}

                  {announcement.status === 'under_review' ? (
                    <div className="mt-3">
                      <Input
                        placeholder="Commentaire de validation (optionnel)"
                        value={selectedId === announcement.id ? reviewNote : ''}
                        onChange={(e) => {
                          setSelectedId(announcement.id);
                          setReviewNote(e.target.value);
                        }}
                      />
                      <div className="flex gap-2 mt-2">
                        <Button size="sm" onClick={() => handleReview(announcement.id, 'approve')}>✅ Approuver</Button>
                        <Button size="sm" variant="outline" onClick={() => handleReview(announcement.id, 'reject')}>❌ Rejeter</Button>
                      </div>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};