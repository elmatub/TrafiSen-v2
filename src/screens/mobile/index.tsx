// Écrans Application Mobile Citoyen - TrafiSen (VERSION CORRIGÉE)

import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, Badge, Input, Avatar } from '../../components/ui';
import { MobileHeader } from '../../components/navigation';
import { api } from '../../api/simulatedApi';
import { mockIncidents, mockRewards, mockUsers, currentUser } from '../../data/mockData';
import MapLeaflet from '../../components/MapLeaflet';
import { geocode, getCurrentPosition } from '../../lib/geocoding';

// ===== ONBOARDING =====
export const OnboardingScreen = () => {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const slides = [
    { emoji: "🚦", title: "Gérez le trafic en temps réel", description: "Visualisez les embouteillages, accidents et travaux sur une carte interactive" },
    { emoji: "🤖", title: "IA Prédictive Intelligente", description: "Anticipez les congestions 30 à 120 minutes à l'avance grâce à notre algorithme" },
    { emoji: "🎁", title: "Gagnez des récompenses", description: "Signalez des incidents pour progresser et débloquez des offres exclusives" },
  ];
  const handleNext = () => step < slides.length - 1 ? setStep(step + 1) : navigate('/mobile/connexion');
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary to-primaryDark flex flex-col">
      <div className="flex justify-end p-4">
        <button onClick={() => navigate('/mobile/connexion')} className="text-white/80 text-sm">Passer →</button>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
        <div className="w-40 h-40 bg-white/10 rounded-full flex items-center justify-center mb-8">
          <span className="text-6xl">{slides[step].emoji}</span>
        </div>
        <h2 className="text-2xl font-bold text-white mb-4">{slides[step].title}</h2>
        <p className="text-white/80 text-base">{slides[step].description}</p>
      </div>
      <div className="flex justify-center gap-2 mb-6">
        {slides.map((_, i) => (
          <div key={i} className={"h-2.5 rounded-full transition-all duration-300 " + (i === step ? "bg-white w-8" : "bg-white/40 w-2.5")} />
        ))}
      </div>
      <div className="p-6">
        <Button onClick={handleNext} className="w-full bg-white text-primary hover:bg-gray-100 py-4">
          {step === slides.length - 1 ? "Commencer" : "Suivant"}
        </Button>
      </div>
    </div>
  );
};

// ===== LOGIN =====
export const LoginScreen = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setLoading(false);
    navigate('/mobile/carte');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-primary px-6 pt-12 pb-8 rounded-b-3xl">
        <div className="flex items-center justify-center mb-6">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-lg">
            <span className="text-primary text-3xl font-bold">T</span>
          </div>
        </div>
        <h1 className="text-white text-2xl font-bold text-center">Bienvenue sur TrafiSen</h1>
        <p className="text-white/80 text-center mt-2">La mobilité intelligente pour le Sénégal</p>
      </div>
      <div className="flex-1 px-6 py-8">
        <div className="flex bg-white rounded-xl p-1 mb-6 shadow-sm">
          <button onClick={() => setIsLogin(true)} className={"flex-1 py-2.5 rounded-lg font-medium transition-all " + (isLogin ? "bg-primary text-white" : "text-gray-500")}>Connexion</button>
          <button onClick={() => setIsLogin(false)} className={"flex-1 py-2.5 rounded-lg font-medium transition-all " + (!isLogin ? "bg-primary text-white" : "text-gray-500")}>Inscription</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && <Input label="Nom complet" placeholder="Mamadou Diallo" value={name} onChange={(e) => setName(e.target.value)} icon={<span>👤</span>} />}
          <Input label="Numéro de téléphone" placeholder="+221 77 123 45 67" value={phone} onChange={(e) => setPhone(e.target.value)} icon={<span>📱</span>} />
          <Input label="Mot de passe" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} icon={<span>🔒</span>} />
          <Button type="submit" className="w-full py-3" disabled={loading}>
            {loading ? "⏳ Connexion..." : isLogin ? "Se connecter" : "Créer un compte"}
          </Button>
          <div className="relative flex items-center justify-center my-4">
            <div className="border-t border-gray-300 w-full" />
            <span className="absolute bg-gray-50 px-4 text-sm text-gray-500">ou</span>
          </div>
          <Button variant="outline" className="w-full py-3 flex items-center justify-center gap-3" onClick={() => navigate('/mobile/carte')}>
            <span>🔵</span> Continuer avec Google
          </Button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-6">
          {isLogin ? "Pas de compte ? " : "Déjà inscrit ? "}
          <button onClick={() => setIsLogin(!isLogin)} className="text-primary font-medium">
            {isLogin ? "S'inscrire" : "Se connecter"}
          </button>
        </p>
      </div>
    </div>
  );
};

// ===== MAP SCREEN - Vraie carte Leaflet =====
export const MapScreen = () => {
  const [incidents, setIncidents] = useState([]);
  const [officialAnnouncements, setOfficialAnnouncements] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [filter, setFilter] = useState('all');
  const [showCameras, setShowCameras] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.getIncidents().then(res => {
      if (res.success) setIncidents(res.data);
    });
    api.getPublicAnnouncements().then((res) => {
      if (res.success) setOfficialAnnouncements(res.data);
    });
  }, []);

  const filteredByType = filter === 'all' ? incidents : incidents.filter(i => i.type === filter);
  const normalizedSearch = searchText.toLowerCase().trim();
  const filteredIncidents = normalizedSearch
    ? filteredByType.filter((item) => `${item.title} ${item.description}`.toLowerCase().includes(normalizedSearch))
    : filteredByType;

  const getMarkerIcon = (type) => {
    const icons = { accident: "💥", travaux: "🚧", incident: "⚠️", embouteillage: "🚗", danger: "⚡" };
    return icons[type] || "📍";
  };

  const getSeverityColor = (severity) => {
    return severity === "high" ? "bg-red-500" : severity === "medium" ? "bg-yellow-500" : "bg-green-500";
  };

  const formatTimeAgo = (isoTime) => {
    const minutes = Math.round((Date.now() - new Date(isoTime).getTime()) / 60000);
    if (minutes < 60) return minutes + " min";
    return Math.floor(minutes / 60) + "h";
  };

  const filters = [
    { id: "all", label: "Tous" },
    { id: "accident", label: "💥 Accidents" },
    { id: "travaux", label: "🚧 Travaux" },
    { id: "embouteillage", label: "🚗 Bouchons" },
    { id: "incident", label: "⚠️ Incidents" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <MobileHeader
        title="TrafiSen"
        actions={
          <>
            <button onClick={() => setShowCameras(!showCameras)} className={"p-2 rounded-full shadow-md transition-colors " + (showCameras ? "bg-purple-100" : "bg-white")}>
              <span>📹</span>
            </button>
            <button onClick={() => setSearchOpen((prev) => !prev)} className={"p-2 rounded-full shadow-md " + (searchOpen ? "bg-primary text-white" : "bg-white")}>
              <span>🔍</span>
            </button>
          </>
        }
      />
      {searchOpen ? (
        <div className="bg-white px-4 py-3 border-b border-gray-200">
          <input
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Rechercher un incident (titre ou description)"
            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary outline-none"
          />
        </div>
      ) : null}

      {/* Vraie carte Leaflet */}
      <MapLeaflet incidents={filteredIncidents} showCameras={showCameras} height="58vh" className="rounded-none" />

      {/* FAB Signalement */}
      <Link to="/mobile/signalement" className="fixed bottom-24 right-4 w-14 h-14 bg-primary text-white rounded-full shadow-xl flex items-center justify-center text-2xl hover:bg-primaryDark transition-colors" style={{ zIndex: 999 }}>+</Link>

      {/* Filtres */}
      <div className="px-4 py-3 bg-white shadow-sm">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {filters.map(f => (
            <button key={f.id} onClick={() => setFilter(f.id)}
              className={"px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap flex-shrink-0 transition-all " + (filter === f.id ? "bg-primary text-white" : "bg-gray-100 text-gray-600")}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Liste incidents */}
      <div className="px-4 py-4 space-y-3">
        {officialAnnouncements.length > 0 ? (
          <Card className="bg-blue-50 border border-blue-100" padding="md">
            <h3 className="font-semibold text-sm mb-2">🏛️ Annonces officielles validées</h3>
            <div className="space-y-2">
              {officialAnnouncements.slice(0, 2).map((item) => (
                <div key={item.id} className="bg-white rounded-lg p-2.5 border border-blue-100">
                  <p className="font-medium text-sm">{item.title}</p>
                  <p className="text-xs text-gray-500">📍 {item.location} • {item.startDate} → {item.endDate}</p>
                </div>
              ))}
            </div>
          </Card>
        ) : null}
        <h3 className="font-semibold text-gray-700">Incidents récents <span className="text-sm font-normal text-gray-400">({filteredIncidents.length})</span></h3>
        {filteredIncidents.length === 0 && (
          <Card className="text-center py-8 text-gray-400"><p className="text-3xl mb-2">✅</p><p>Aucun incident</p></Card>
        )}
        {filteredIncidents.map(incident => (
          <Card key={incident.id} className={"flex items-start gap-3 cursor-pointer hover:shadow-md transition-all " + (selectedIncident?.id === incident.id ? "ring-2 ring-primary" : "")} padding="md"
            onClick={() => setSelectedIncident(selectedIncident?.id === incident.id ? null : incident)}>
            <div className={"w-1.5 min-h-[60px] rounded-full flex-shrink-0 " + getSeverityColor(incident.severity)} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">{getMarkerIcon(incident.type)}</span>
                <h4 className="font-medium truncate">{incident.title}</h4>
              </div>
              <p className="text-sm text-gray-500 line-clamp-2">{incident.description}</p>
              <div className="flex gap-4 mt-2 text-xs text-gray-400">
                <span>🕐 Il y a {formatTimeAgo(incident.time)}</span>
              </div>
              {selectedIncident?.id === incident.id && (
                <div className="mt-3 pt-3 border-t border-gray-100 flex gap-2">
                  <button className="flex-1 text-xs bg-primary/10 text-primary py-1.5 rounded-lg font-medium" onClick={() => navigate('/mobile/itineraire')}>
                    🗺️ Itinéraire alternatif
                  </button>
                  <button className="flex-1 text-xs bg-gray-100 text-gray-600 py-1.5 rounded-lg font-medium">👍 Confirmer</button>
                </div>
              )}
            </div>
            {incident.verified && <Badge variant="success">✅ IA</Badge>}
          </Card>
        ))}
      </div>
    </div>
  );
};

// ===== SIGNALEMENT =====
export const ReportIncidentScreen = () => {
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [position, setPosition] = useState({ lat: 14.6928, lng: -17.4467 });
  const navigate = useNavigate();

  useEffect(() => {
    getCurrentPosition().then(pos => setPosition({ lat: pos.lat, lng: pos.lng })).catch(() => {});
  }, []);

  const categories = [
    { id: "accident", emoji: "💥", label: "Accident", color: "bg-red-50 border-red-200" },
    { id: "travaux", emoji: "🚧", label: "Travaux", color: "bg-yellow-50 border-yellow-200" },
    { id: "embouteillage", emoji: "🚗", label: "Bouchon", color: "bg-orange-50 border-orange-200" },
    { id: "feu", emoji: "🚦", label: "Feu défaillant", color: "bg-amber-50 border-amber-200" },
    { id: "nid", emoji: "🕳️", label: "Nid de poule", color: "bg-gray-100 border-gray-200" },
    { id: "autre", emoji: "📍", label: "Autre", color: "bg-blue-50 border-blue-200" },
  ];

  const handleSubmit = async () => {
    if (!category || !description.trim()) return;
    setLoading(true);
    try {
      await api.reportIncident({ type: category, description: description.trim(), lat: position.lat, lng: position.lng });
      navigate('/mobile/carte');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <MobileHeader title="Signaler un incident" showBack onBack={() => navigate(-1)} />
      <div className="px-4 py-6 space-y-6">
        <MapLeaflet height="180px" center={[position.lat, position.lng]} zoom={15} className="rounded-2xl" />
        <div>
          <h3 className="font-semibold text-gray-700 mb-3">Type d'incident *</h3>
          <div className="grid grid-cols-3 gap-3">
            {categories.map(cat => (
              <button key={cat.id} onClick={() => setCategory(cat.id)}
                className={"p-4 rounded-xl border transition-all " + cat.color + (category === cat.id ? " ring-2 ring-primary scale-105 shadow-md" : "")}>
                <span className="text-2xl block mb-1">{cat.emoji}</span>
                <span className="text-xs font-medium leading-tight">{cat.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <h3 className="font-semibold text-gray-700 mb-3">Description *</h3>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="Décrivez l'incident en détail..."
            className="w-full p-4 border border-gray-200 rounded-xl resize-none h-32 focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-sm"
            maxLength={500} />
          <p className="text-xs text-gray-400 text-right">{description.length}/500</p>
        </div>
        <label className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-primary transition-colors cursor-pointer flex flex-col items-center">
          <span className="text-4xl mb-2">📷</span>
          <p className="text-gray-500 text-sm">Cliquez pour ajouter une photo</p>
          <input type="file" accept="image/*" className="hidden" />
        </label>
        <div className="bg-blue-50 rounded-xl p-4 flex items-center gap-3 border border-blue-100">
          <span className="text-2xl">📍</span>
          <div>
            <p className="font-medium text-sm">Position actuelle</p>
            <p className="text-xs text-gray-500">{position.lat.toFixed(5)}, {position.lng.toFixed(5)}</p>
          </div>
        </div>
        <div className="bg-green-50 rounded-xl p-4 flex items-center gap-3 border border-green-100">
          <span className="text-2xl">🎁</span>
          <div>
            <p className="font-medium text-sm text-green-700">+50 points CitoyenSen</p>
            <p className="text-xs text-green-600">Bonus +30 pts si validé par l'IA</p>
          </div>
        </div>
        <Button onClick={handleSubmit} disabled={!category || !description.trim() || loading} className="w-full py-4">
          {loading ? "⏳ Envoi..." : "Envoyer le signalement (+50 pts)"}
        </Button>
      </div>
    </div>
  );
};

// ===== PROFIL =====
export const ProfileScreen = () => {
  const user = currentUser;
  const validationRate = user.reports > 0 ? Math.round((user.validated / user.reports) * 100) : 0;
  const levelConfig = {
    bronze: { next: "Argent", max: 500 },
    silver: { next: "Or", max: 1000 },
    gold: { next: "Platine", max: 2000 },
    platinum: { next: "Max", max: 5000 },
  };
  const lc = levelConfig[user.level] || levelConfig.bronze;
  const progress = Math.min(Math.round((user.points / lc.max) * 100), 100);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <MobileHeader title="Mon Profil" />
      <div className="bg-primary px-6 pt-6 pb-16">
        <div className="flex items-center gap-4">
          <Avatar name={user.name} size="xl" />
          <div className="text-white">
            <h2 className="text-xl font-bold">{user.name}</h2>
            <p className="text-white/80 text-sm">Membre depuis Jan 2026</p>
          </div>
        </div>
      </div>
      <div className="px-4 -mt-10 space-y-4">
        <Card className="bg-gradient-to-r from-primary to-primaryDark text-white" padding="lg">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-white/80 text-sm">Points CitoyenSen</p>
              <p className="text-4xl font-bold">{user.points.toLocaleString("fr-FR")}</p>
            </div>
            <Badge variant={user.level}>{user.level.toUpperCase()}</Badge>
          </div>
          <div className="bg-white/20 rounded-full h-2 mb-2">
            <div className="bg-white rounded-full h-2" style={{ width: progress + "%" }} />
          </div>
          <p className="text-white/80 text-sm">{progress}% vers {lc.next}</p>
        </Card>
        <div className="grid grid-cols-2 gap-3">
          <Card className="text-center"><p className="text-2xl font-bold text-primary">{user.reports}</p><p className="text-sm text-gray-500">Signalements</p></Card>
          <Card className="text-center"><p className="text-2xl font-bold text-green-600">{user.validated}</p><p className="text-sm text-gray-500">Validés</p></Card>
          <Card className="text-center"><p className="text-2xl font-bold text-accent">{validationRate}%</p><p className="text-sm text-gray-500">Taux validation</p></Card>
          <Card className="text-center"><p className="text-2xl font-bold text-blue-600">5</p><p className="text-sm text-gray-500">Badges gagnés</p></Card>
        </div>
        <Card>
          <h3 className="font-semibold mb-4">🏅 Badges récents</h3>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {["🚗 Premier signalement", "🎯 10 validations", "⭐ 5 jours consécutifs"].map((badge, i) => (
              <div key={i} className="flex-shrink-0 bg-yellow-50 px-4 py-2 rounded-full border border-yellow-200">
                <span className="text-sm font-medium whitespace-nowrap">{badge}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h3 className="font-semibold mb-3">⚙️ Paramètres</h3>
          <div className="space-y-1">
            {[{label:"Modifier profil",icon:"✏️"},{label:"Notifications",icon:"🔔"},{label:"Langue (Français / Wolof)",icon:"🌐"},{label:"Aide & Support",icon:"❓"},{label:"Déconnexion",icon:"🚪"}].map((item, i) => (
              <button key={i} className="w-full flex items-center gap-3 py-3 hover:bg-gray-50 rounded-lg px-2 -mx-2 transition-colors">
                <span>{item.icon}</span><span className="flex-1 text-left">{item.label}</span><span className="text-gray-400">›</span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// ===== REWARDS =====
export const RewardsScreen = () => {
  const [activeTab, setActiveTab] = useState("leaderboard");
  const user = currentUser;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <MobileHeader title="CitoyenSen Rewards" />
      <div className="px-4 pt-4">
        <div className="flex bg-white rounded-xl p-1 shadow-sm">
          {[{id:"leaderboard",label:"🏆 Classement"},{id:"rewards",label:"🎁 Récompenses"}].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={"flex-1 py-2.5 rounded-lg font-medium transition-all text-sm " + (activeTab === tab.id ? "bg-primary text-white" : "text-gray-500")}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      <div className="px-4 py-6">
        {activeTab === "leaderboard" ? (
          <div className="space-y-4">
            <div className="flex items-end justify-center gap-4 py-4">
              <div className="text-center">
                <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto flex items-center justify-center text-2xl mb-2">🥈</div>
                <p className="font-semibold text-sm">{mockUsers[1]?.name?.split(" ")[0]}</p>
                <p className="text-xs text-gray-500">{mockUsers[1]?.points} pts</p>
              </div>
              <div className="text-center -mb-2">
                <div className="w-20 h-20 bg-yellow-100 rounded-full mx-auto flex items-center justify-center text-3xl mb-2 border-4 border-yellow-400">🥇</div>
                <p className="font-bold">{mockUsers[2]?.name?.split(" ")[0]}</p>
                <p className="text-xs text-gray-500">{mockUsers[2]?.points} pts</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-amber-100 rounded-full mx-auto flex items-center justify-center text-2xl mb-2">🥉</div>
                <p className="font-semibold text-sm">{mockUsers[0]?.name?.split(" ")[0]}</p>
                <p className="text-xs text-gray-500">{mockUsers[0]?.points} pts</p>
              </div>
            </div>
            <Card>
              <h3 className="font-semibold mb-4">Classement national</h3>
              {mockUsers.map((u, i) => (
                <div key={u.id} className={"flex items-center gap-3 py-3 " + (i < mockUsers.length - 1 ? "border-b border-gray-100" : "") + (u.id === user.id ? " bg-primary/5 -mx-4 px-4 rounded-lg" : "")}>
                  <span className={"w-8 text-center font-bold " + (i === 0 ? "text-yellow-500" : i === 1 ? "text-gray-400" : i === 2 ? "text-amber-600" : "text-gray-400")}>{i + 1}</span>
                  <Avatar name={u.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{u.name} {u.id === user.id && <span className="text-primary text-xs">(Vous)</span>}</p>
                    <Badge variant={u.level} size="sm">{u.level}</Badge>
                  </div>
                  <span className="font-bold text-primary">{u.points.toLocaleString("fr-FR")}</span>
                </div>
              ))}
            </Card>
          </div>
        ) : (
          <div className="space-y-4">
            <Card className="bg-gradient-to-r from-accent/20 to-accent/10 text-center border border-accent/20">
              <p className="text-sm text-gray-500">Votre solde</p>
              <p className="text-3xl font-bold text-accent">{user.points.toLocaleString("fr-FR")} pts</p>
            </Card>
            <h3 className="font-semibold text-gray-700">Catalogue des récompenses</h3>
            {mockRewards.map(reward => (
              <Card key={reward.id} className="flex items-center gap-4">
                <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
                  {reward.category === "transport" ? "🚌" : reward.category === "carburant" ? "⛽" : reward.category === "events" ? "🎟️" : "🎁"}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm">{reward.name}</h4>
                  <p className="text-xs text-gray-500">{reward.description}</p>
                </div>
                <Button size="sm" variant={user.points >= reward.points ? "accent" : "outline"} disabled={user.points < reward.points} className="flex-shrink-0">
                  {reward.points} pts
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ===== ITINÉRAIRE AVEC CARTE RÉELLE =====
export const RouteScreen = () => {
  const [startQuery, setStartQuery] = useState("Ma position");
  const [endQuery, setEndQuery] = useState("");
  const [startPoint, setStartPoint] = useState(null);
  const [endPoint, setEndPoint] = useState(null);
  const [routeInfo, setRouteInfo] = useState(null);
  const [routeAlternatives, setRouteAlternatives] = useState([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [showBottomSheet, setShowBottomSheet] = useState(false);

  useEffect(() => {
    getCurrentPosition().then(pos => setStartPoint({ lat: pos.lat, lng: pos.lng, label: pos.label })).catch(() => {});
  }, []);

  const handleSearch = async () => {
    if (!endQuery.trim()) { setError("Veuillez saisir une destination"); return; }
    setError("");
    setSearching(true);
    try {
      let resolvedStart = startPoint;
      if (startQuery.trim() && startQuery.trim().toLowerCase() !== 'ma position') {
        const start = await geocode(startQuery);
        if (!start) {
          setError(`Point de départ "${startQuery}" introuvable.`);
          return;
        }
        resolvedStart = { lat: start.lat, lng: start.lng, label: start.label };
        setStartPoint(resolvedStart);
      }

      const end = await geocode(endQuery);
      if (!end) { setError(`Destination "${endQuery}" introuvable. Essayez "Médina", "Almadies", "Plateau"...`); return; }
      setEndPoint({ lat: end.lat, lng: end.lng, label: end.label });
      if (!resolvedStart) {
        const current = await getCurrentPosition();
        setStartPoint({ lat: current.lat, lng: current.lng, label: current.label });
      }
      setShowBottomSheet(true);
    } catch { setError("Erreur de connexion."); }
    finally { setSearching(false); }
  };

  const handleRouteCalculated = useCallback((info) => {
    setRouteInfo(info);
    const durationMinutes = parseInt((info.duration || '0').replace(/\D/g, ''), 10) || 0;
    api.getRouteAlternatives({ durationMinutes, destination: endQuery || 'Destination' }).then((res) => {
      if (res.success) setRouteAlternatives(res.data);
    });
  }, [endQuery]);

  const popularDestinations = [
    { label: "Plateau", emoji: "🏛️" },
    { label: "Almadies", emoji: "🏖️" },
    { label: "Médina", emoji: "🕌" },
    { label: "Pikine", emoji: "🏘️" },
    { label: "Aéroport", emoji: "✈️" },
    { label: "UCAD", emoji: "🎓" },
  ];

  return (
    <div className="relative w-full h-screen bg-gray-50">
      {/* Carte plein écran */}
      <MapLeaflet 
        incidents={mockIncidents.filter(i => i.severity === "high")} 
        startPoint={startPoint} 
        endPoint={endPoint}
        onRouteCalculated={handleRouteCalculated} 
        height="100vh" 
        className="rounded-none" 
      />

      {/* Barre de recherche flottante en haut */}
      <div className="absolute top-0 left-0 right-0 z-40 p-4 bg-gradient-to-b from-black/20 to-transparent">
        <div className="bg-white rounded-3xl shadow-lg p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center gap-1 flex-shrink-0">
              <div className="w-3 h-3 bg-primary rounded-full" />
              <div className="w-0.5 h-6 bg-gray-200" />
              <div className="w-3 h-3 bg-accent rounded-full" />
            </div>
            <div className="flex-1 space-y-2">
              <input 
                value={startQuery} 
                onChange={e => setStartQuery(e.target.value)} 
                placeholder="Départ"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary outline-none" 
              />
              <input 
                value={endQuery} 
                onChange={e => { setEndQuery(e.target.value); setError(""); }} 
                placeholder="Destination (ex: Médina, Plateau...)"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary outline-none"
                onKeyDown={e => e.key === "Enter" && handleSearch()} 
              />
            </div>
            <Button 
              size="sm" 
              className="py-2 px-3 flex-shrink-0" 
              onClick={handleSearch} 
              disabled={searching}
            >
              {searching ? "⏳" : "→"}
            </Button>
          </div>
          {error && <p className="text-red-500 text-xs">{error}</p>}
          {!endPoint && endQuery === "" && (
            <div>
              <p className="text-xs text-gray-400 mb-2">Destinations populaires :</p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {popularDestinations.map(dest => (
                  <button 
                    key={dest.label} 
                    onClick={() => setEndQuery(dest.label)}
                    className="flex-shrink-0 flex items-center gap-1 bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full text-xs font-medium hover:bg-primary/10 hover:text-primary transition-colors"
                  >
                    {dest.emoji} {dest.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom sheet avec résultats */}
      {routeInfo && endPoint && showBottomSheet && (
        <div className="absolute bottom-0 left-0 right-0 z-40 bg-white rounded-t-3xl shadow-2xl max-h-[65vh] overflow-y-auto">
          <div className="flex items-center justify-between p-4 border-b sticky top-0 bg-white rounded-t-3xl">
            <h3 className="font-semibold">Itinéraire pour {endPoint.label}</h3>
            <button onClick={() => setShowBottomSheet(false)} className="text-gray-500">✕</button>
          </div>
          <div className="p-4 space-y-4">
            {/* Résumé itinéraire */}
            <Card className="bg-gradient-to-r from-primary to-primaryDark text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-xs">Trajet estimé</p>
                  <p className="text-3xl font-bold">{routeInfo.duration}</p>
                </div>
                <div className="text-right">
                  <p className="text-white/80 text-xs">Distance</p>
                  <p className="text-xl font-semibold">{routeInfo.distance}</p>
                </div>
                <div className="text-4xl">🚗</div>
              </div>
            </Card>

            {/* Conseil IA */}
            <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200">
              <div className="flex items-start gap-3">
                <span className="text-2xl">🤖</span>
                <div>
                  <h4 className="font-semibold text-sm">Conseil IA TrafiSen</h4>
                  <p className="text-sm text-gray-600 mt-1">Itinéraire optimal calculé en temps réel en évitant les obstacles détectés.</p>
                </div>
              </div>
            </Card>

            {/* Options d'itinéraire */}
            <div>
              <h4 className="font-semibold text-sm mb-2">🧭 Options d'itinéraire</h4>
              <div className="space-y-2">
                {routeAlternatives.map((option) => (
                  <div key={option.id} className="rounded-lg border border-gray-200 p-3 hover:bg-gray-50 cursor-pointer transition-colors">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-sm">{option.label}</p>
                      <Badge variant={option.id === 'fastest' ? 'success' : 'info'}>{option.eta}</Badge>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{option.note}</p>
                    <p className="text-xs text-gray-400 mt-2">Confiance: {option.confidence}%</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <Button className="flex-1 py-3" onClick={() => { setEndPoint(null); setRouteInfo(null); setEndQuery(""); setShowBottomSheet(false); }}>🔄 Nouvel itinéraire</Button>
              <Button variant="outline" className="flex-1 py-3">📤 Partager</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ===== NOTIFICATIONS =====
export const NotificationsScreen = () => {
  const [notifications, setNotifications] = useState([
    { id: "1", type: "alert", title: "Bouchon détecté", message: "Carrefour Médina, attendez 15 min de plus", time: "5 min", read: false },
    { id: "2", type: "reward", title: "+50 points gagnés !", message: "Votre signalement a été validé par l'IA", time: "1h", read: false },
    { id: "3", type: "ai", title: "Alerte prédictive", message: "Match de foot à 19h, évitez Lat Dior", time: "2h", read: true },
    { id: "4", type: "system", title: "Badge débloqué", message: "🎯 10 validations atteint", time: "1 jour", read: true },
    { id: "5", type: "alert", title: "Travaux signalés", message: "Avenue de la Liberté, durée estimée 3 jours", time: "3h", read: true },
  ]);

  const getIcon = (type) => ({ alert: "🚨", reward: "🎁", ai: "🤖", system: "⚙️" }[type] || "📬");
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <MobileHeader title={"Notifications" + (unreadCount > 0 ? " (" + unreadCount + ")" : "")}
        actions={unreadCount > 0 ? <button onClick={() => setNotifications(prev => prev.map(n => ({...n, read: true})))} className="text-xs text-primary font-medium">Tout lire</button> : undefined} />
      <div className="px-4 py-4 space-y-3">
        {notifications.map(notif => (
          <Card key={notif.id} className={"flex items-start gap-3 transition-all cursor-pointer " + (!notif.read ? "bg-blue-50 border-l-4 border-primary" : "")} padding="md"
            onClick={() => setNotifications(prev => prev.map(n => n.id === notif.id ? {...n, read: true} : n))}>
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-lg flex-shrink-0">{getIcon(notif.type)}</div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start gap-2">
                <h4 className="font-medium text-sm">{notif.title}</h4>
                {!notif.read && <span className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-1.5" />}
              </div>
              <p className="text-sm text-gray-500 mt-0.5">{notif.message}</p>
              <p className="text-xs text-gray-400 mt-1">Il y a {notif.time}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
