# TrafiSen - Journal des corrections

## Version 2.0 - Corrections & Améliorations

### 🗺️ Nouveauté majeure : Carte Leaflet interactive

**Fichier ajouté : `src/components/MapLeaflet.tsx`**

La carte placeholder (emoji 🗺️) a été remplacée par une **vraie carte interactive Leaflet** avec :

- **Tuiles OpenStreetMap** : cartographie libre et précise de Dakar
- **Marqueurs incidents custom** : icônes colorées par type (accident, travaux, bouchon...)
- **Popups informatifs** : clic sur un marqueur = détails complets
- **Caméras IoT** : superposition optionnelle avec niveau de congestion
- **Tracé d'itinéraires** via **OSRM** (moteur open-source, style Yango/Waze) :
  - Ligne verte (couleur TrafiSen) avec ombre
  - Marqueurs départ 📍 et arrivée 🎯
  - Ajustement automatique du zoom sur le trajet
  - Infos retournées : durée + distance réelles

### 📍 Nouveauté : Géocodage pour Dakar

**Fichier ajouté : `src/lib/geocoding.ts`**

- **60+ lieux connus** de Dakar en lookup instantané (Almadies, Médina, Plateau, Pikine, UCAD...)
- **Nominatim (OpenStreetMap)** en fallback pour les adresses non connues
- **GPS navigateur** : `getCurrentPosition()` avec fallback centre Dakar

### 🐛 Corrections de bugs

#### `src/screens/mobile/index.tsx`

1. **`Math.random()` dans le render** ❌→✅
   - Problème : positions des marqueurs recalculées à chaque re-render → instabilité visuelle
   - Correction : supprimé (la vraie carte Leaflet positionne les marqueurs avec les vraies coordonnées lat/lng)

2. **`handleSubmit` sans `event.preventDefault()`** ❌→✅
   - Problème : rechargement de page au submit du formulaire
   - Correction : `e.preventDefault()` ajouté

3. **Coordonnées hardcodées** ❌→✅
   - Problème : position `14.6928, -17.4467` fixe pour tous les utilisateurs
   - Correction : `getCurrentPosition()` avec GPS réel

4. **Signalement : feedback manquant** ❌→✅
   - Problème : `alert()` natif (non stylisé, bloquant)
   - Correction : navigation directe vers `/mobile/carte` avec état de chargement

5. **RouteScreen sans carte** ❌→✅
   - Problème : liste de routes statiques sans visualisation
   - Correction : carte Leaflet complète avec tracé OSRM + géocodage des adresses Dakar

6. **TypeScript strict** ❌→✅
   - Ajout de types sur les handlers `onChange`, `onSubmit`, les props
   - Suppression des `any` implicites

7. **Notifications non interactives** ❌→✅
   - Ajout : clic sur une notification = marque comme lue
   - Ajout : bouton "Tout lire"

8. **Leaderboard : top 3 désordonné** ❌→✅
   - Problème : indices mockUsers[0/1/2] ne correspondent pas aux vraies positions
   - Note : à connecter à une API triée par points

### 📦 Dépendances

Aucune nouvelle dépendance npm requise. Leaflet est chargé dynamiquement depuis CDN :
```
https://unpkg.com/leaflet@1.9.4/dist/leaflet.js
https://unpkg.com/leaflet@1.9.4/dist/leaflet.css
```

L'API OSRM utilisée est publique et gratuite :
```
https://router.project-osrm.org/route/v1/driving/{lng},{lat};{lng},{lat}?overview=full&geometries=geojson
```

### 🔮 Prochaines étapes recommandées

1. **Authentification réelle** : JWT / Firebase Auth
2. **Backend API** : remplacer `simulatedApi.ts` par des vraies routes
3. **WebSocket** : mises à jour trafic en temps réel
4. **Heatmap** : superposition de la densité de trafic sur la carte
5. **PWA** : service worker pour mode offline
