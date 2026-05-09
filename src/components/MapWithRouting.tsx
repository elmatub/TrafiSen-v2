// MapWithRouting.tsx - Carte interactive avec itinéraire en temps réel
import React, { useEffect, useRef, useCallback, useState } from 'react';

interface RoutePoint {
  lat: number;
  lng: number;
  label?: string;
}

interface Obstacle {
  id: string;
  type: 'accident' | 'travaux' | 'embouteillage' | 'danger';
  lat: number;
  lng: number;
  severity: 'low' | 'medium' | 'high';
  radius?: number; // Rayon d'influence en mètres
}

interface MapWithRoutingProps {
  height?: string;
  onRouteCalculated?: (routeInfo: {
    distance: string;
    duration: string;
    alternativeRoutes: any[];
    obstaclesAvoided: Obstacle[];
  }) => void;
  className?: string;
  enableObstacleAvoidance?: boolean;
  showTraffic?: boolean;
}

const DAKAR_CENTER: [number, number] = [14.6937, -17.4441];

// Simulation d'obstacles pour Dakar (normalement viendrait d'une API)
const MOCK_OBSTACLES: Obstacle[] = [
  {
    id: 'obs1',
    type: 'embouteillage',
    lat: 14.7167,
    lng: -17.4571,
    severity: 'high',
    radius: 800,
  },
  {
    id: 'obs2',
    type: 'travaux',
    lat: 14.6823,
    lng: -17.4689,
    severity: 'medium',
    radius: 500,
  },
  {
    id: 'obs3',
    type: 'accident',
    lat: 14.6704,
    lng: -17.4372,
    severity: 'high',
    radius: 1000,
  },
];

const MapWithRouting: React.FC<MapWithRoutingProps> = ({
  height = '70vh',
  onRouteCalculated,
  className = '',
  enableObstacleAvoidance = true,
  showTraffic = false,
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const userLocationMarkerRef = useRef<any>(null);
  const startMarkerRef = useRef<any>(null);
  const endMarkerRef = useRef<any>(null);
  const routeLayerRef = useRef<any>(null);
  const alternativeRoutesRef = useRef<any[]>([]);
  const obstacleMarkersRef = useRef<any[]>([]);

  const [userLocation, setUserLocation] = useState<RoutePoint | null>(null);
  const [destination, setDestination] = useState<RoutePoint | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState<number>(0);
  const [obstacles, setObstacles] = useState<Obstacle[]>(MOCK_OBSTACLES);

  // Obtenir la position actuelle de l'utilisateur
  const getUserLocation = useCallback(() => {
    if (!navigator.geolocation) {
      console.error('Geolocation not supported');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          label: 'Ma position',
        };
        setUserLocation(location);
        updateUserMarker(location);
      },
      (error) => {
        console.error('Error getting location:', error);
        // Position par défaut - Dakar
        setUserLocation({ lat: DAKAR_CENTER[0], lng: DAKAR_CENTER[1], label: 'Position approximative' });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  // Suivre en continu la position
  useEffect(() => {
    getUserLocation();
    
    const watchId = navigator.geolocation?.watchPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          label: 'Ma position',
        };
        setUserLocation(location);
        updateUserMarker(location);
        
        // Si on a une destination, recalculer l'itinéraire
        if (destination) {
          calculateRoute(location, destination);
        }
      },
      (error) => console.error('Watch error:', error),
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
    
    return () => {
      if (watchId) navigator.geolocation?.clearWatch(watchId);
    };
  }, [destination]);

  // Mettre à jour le marqueur de position
  const updateUserMarker = (location: RoutePoint) => {
    const L = (window as any).L;
    if (!L || !mapInstanceRef.current) return;

    if (userLocationMarkerRef.current) {
      mapInstanceRef.current.removeLayer(userLocationMarkerRef.current);
    }

    // Icône personnalisée pour la position actuelle
    const currentLocationIcon = L.divIcon({
      html: `
        <div style="position: relative;">
          <div style="
            width: 24px; height: 24px;
            background: #3B82F6;
            border-radius: 50%;
            border: 3px solid white;
            box-shadow: 0 0 0 4px rgba(59,130,246,0.3);
            animation: pulse 1.5s infinite;
          "></div>
          <div style="
            position: absolute; top: 50%; left: 50%;
            transform: translate(-50%, -50%);
            width: 8px; height: 8px;
            background: white;
            border-radius: 50%;
          "></div>
        </div>
      `,
      className: '',
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    userLocationMarkerRef.current = L.marker([location.lat, location.lng], { 
      icon: currentLocationIcon,
      zIndexOffset: 1000,
    }).bindPopup('<strong>Votre position</strong>').addTo(mapInstanceRef.current);

    // Centrer la carte sur la position
    mapInstanceRef.current.setView([location.lat, location.lng], 15);
  };

  // Ajouter des marqueurs d'obstacles
  const addObstacleMarkers = useCallback((L: any, map: any, obstacleList: Obstacle[]) => {
    obstacleMarkersRef.current.forEach(m => map.removeLayer(m));
    obstacleMarkersRef.current = [];

    const typeColors = {
      accident: '#EF4444',
      travaux: '#F59E0B',
      embouteillage: '#F97316',
      danger: '#DC2626',
    };

    const typeIcons = {
      accident: '💥',
      travaux: '🚧',
      embouteillage: '🚗',
      danger: '⚠️',
    };

    obstacleList.forEach(obstacle => {
      // Marqueur principal
      const icon = L.divIcon({
        html: `
          <div style="
            width: 48px; height: 48px;
            background: ${typeColors[obstacle.type]};
            border-radius: 50% 50% 50% 30%;
            transform: rotate(-45deg);
            display: flex; align-items: center; justify-content: center;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            border: 2px solid white;
          ">
            <span style="transform: rotate(45deg); font-size: 24px;">${typeIcons[obstacle.type]}</span>
          </div>
        `,
        className: '',
        iconSize: [48, 48],
        iconAnchor: [24, 48],
      });

      const marker = L.marker([obstacle.lat, obstacle.lng], { icon });
      
      // Cercle d'influence
      const radiusCircle = L.circle([obstacle.lat, obstacle.lng], {
        radius: obstacle.radius || 500,
        color: typeColors[obstacle.type],
        fillColor: typeColors[obstacle.type],
        fillOpacity: 0.15,
        weight: 2,
        className: 'obstacle-radius',
      });

      marker.bindPopup(`
        <div style="font-family: Inter, sans-serif;">
          <strong style="color: ${typeColors[obstacle.type]};">⚠️ ${obstacle.type.toUpperCase()}</strong>
          <p style="margin: 6px 0;">Sévérité: ${obstacle.severity}</p>
          <p style="margin: 0;">Rayon d'influence: ${obstacle.radius || 500}m</p>
        </div>
      `);

      marker.addTo(map);
      radiusCircle.addTo(map);
      obstacleMarkersRef.current.push(marker, radiusCircle);
    });
  }, []);

  // Vérifier si un point est dans une zone d'obstacle
  const isPointInObstacle = (point: [number, number], obstacle: Obstacle): boolean => {
    const R = 6371000; // Rayon Terre en mètres
    const lat1 = point[0] * Math.PI / 180;
    const lat2 = obstacle.lat * Math.PI / 180;
    const dLat = (obstacle.lat - point[0]) * Math.PI / 180;
    const dLng = (obstacle.lng - point[1]) * Math.PI / 180;
    
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1) * Math.cos(lat2) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    
    return distance < (obstacle.radius || 500);
  };

  // Trouver un point de contournement autour d'un obstacle
  const findDetourPoint = (
    start: [number, number],
    end: [number, number],
    obstacle: Obstacle
  ): [number, number] | null => {
    const angle = Math.atan2(end[0] - start[0], end[1] - start[1]);
    const detourRadius = (obstacle.radius || 500) + 200;
    
    // Points de contournement à 45° et -45°
    const angles = [angle + Math.PI / 4, angle - Math.PI / 4];
    
    for (const detourAngle of angles) {
      const detourPoint: [number, number] = [
        obstacle.lat + (detourRadius / 111320) * Math.cos(detourAngle),
        obstacle.lng + (detourRadius / (111320 * Math.cos(obstacle.lat * Math.PI / 180))) * Math.sin(detourAngle)
      ];
      
      // Vérifier si le point de contournement est valide
      if (!isPointInObstacle(detourPoint, obstacle)) {
        return detourPoint;
      }
    }
    
    return null;
  };

  // Calculer l'itinéraire avec contournement d'obstacles
  const calculateRoute = async (start: RoutePoint, end: RoutePoint) => {
    if (!start || !end) return;
    
    setIsCalculating(true);
    const L = (window as any).L;
    if (!L || !mapInstanceRef.current) return;

    try {
      let routePoints: [number, number][] = [];
      let obstaclesAvoided: Obstacle[] = [];

      // Si l'évitement d'obstacles est activé
      if (enableObstacleAvoidance) {
        const startCoord: [number, number] = [start.lat, start.lng];
        const endCoord: [number, number] = [end.lat, end.lng];
        
        // Trouver les obstacles sur le chemin
        const obstaclesOnRoute = obstacles.filter(obstacle => {
          // Vérifier si l'obstacle est proche de la ligne directe
          const midPoint: [number, number] = [
            (start.lat + end.lat) / 2,
            (start.lng + end.lng) / 2
          ];
          return isPointInObstacle(midPoint, obstacle);
        });

        if (obstaclesOnRoute.length > 0) {
          obstaclesAvoided = obstaclesOnRoute;
          
          // Construire un chemin avec contournement
          let currentPoint = startCoord;
          routePoints = [currentPoint];
          
          for (const obstacle of obstaclesOnRoute) {
            const detour = findDetourPoint(currentPoint, endCoord, obstacle);
            if (detour) {
              routePoints.push(detour);
              currentPoint = detour;
            }
          }
          routePoints.push(endCoord);
        } else {
          // Pas d'obstacles, utiliser OSRM ou ligne directe
          routePoints = await getOSRMRoute(start, end);
        }
      } else {
        routePoints = await getOSRMRoute(start, end);
      }

      // Afficher l'itinéraire
      displayRoute(routePoints, start, end);
      
      // Calculer les informations de l'itinéraire
      const totalDistance = calculateRouteDistance(routePoints);
      const estimatedDuration = estimateDuration(totalDistance, routePoints, obstaclesAvoided);
      
      // Générer des itinéraires alternatifs
      const alternativeRoutes = await generateAlternativeRoutes(start, end, obstacles);
      
      // Callback avec les informations
      if (onRouteCalculated) {
        onRouteCalculated({
          distance: `${totalDistance.toFixed(1)} km`,
          duration: `${estimatedDuration} min`,
          alternativeRoutes,
          obstaclesAvoided,
        });
      }
      
      // Afficher les obstacles évités dans une notification
      if (obstaclesAvoided.length > 0) {
        showAvoidanceNotification(obstaclesAvoided);
      }
      
    } catch (error) {
      console.error('Erreur calcul itinéraire:', error);
      // Fallback: ligne directe
      displayRoute([[start.lat, start.lng], [end.lat, end.lng]], start, end);
    } finally {
      setIsCalculating(false);
    }
  };

  // Obtenir l'itinéraire via OSRM
  const getOSRMRoute = async (start: RoutePoint, end: RoutePoint): Promise<[number, number][]> => {
    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson&steps=false`;
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.code === 'Ok' && data.routes?.length) {
        return data.routes[0].geometry.coordinates.map(
          ([lng, lat]: [number, number]) => [lat, lng]
        );
      }
    } catch (error) {
      console.error('OSRM error:', error);
    }
    
    // Fallback: ligne directe
    return [[start.lat, start.lng], [end.lat, end.lng]];
  };

  // Afficher l'itinéraire sur la carte
  const displayRoute = (routePoints: [number, number][], start: RoutePoint, end: RoutePoint) => {
    const L = (window as any).L;
    if (!L || !mapInstanceRef.current) return;
    
    // Supprimer l'ancien itinéraire
    if (routeLayerRef.current) {
      mapInstanceRef.current.removeLayer(routeLayerRef.current);
    }
    
    // Créer le nouvel itinéraire
    const routeLayer = L.featureGroup();
    
    // Tracer la ligne de l'itinéraire
    const polyline = L.polyline(routePoints, {
      color: '#3B82F6',
      weight: 5,
      opacity: 0.8,
      lineJoin: 'round',
      lineCap: 'round',
    });
    
    // Ajouter des marqueurs de direction
    const arrowLayer = addDirectionArrows(L, routePoints);
    
    // Marqueur de départ
    const startIcon = L.divIcon({
      html: `<div style="
        background: #22C55E; color: white; border-radius: 50%;
        width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;
        font-size: 18px; border: 3px solid white; box-shadow: 0 3px 10px rgba(0,0,0,0.3);
      ">🚗</div>`,
      className: '',
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });
    
    const startMarker = L.marker([start.lat, start.lng], { icon: startIcon })
      .bindPopup('<strong>Départ</strong><br/>' + (start.label || 'Votre position'));
    
    // Marqueur d'arrivée
    const endIcon = L.divIcon({
      html: `<div style="
        background: #F59E0B; color: white; border-radius: 50%;
        width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;
        font-size: 18px; border: 3px solid white; box-shadow: 0 3px 10px rgba(0,0,0,0.3);
      ">🏁</div>`,
      className: '',
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });
    
    const endMarker = L.marker([end.lat, end.lng], { icon: endIcon })
      .bindPopup('<strong>Destination</strong><br/>' + end.label);
    
    polyline.addTo(routeLayer);
    if (arrowLayer) arrowLayer.addTo(routeLayer);
    startMarker.addTo(routeLayer);
    endMarker.addTo(routeLayer);
    
    routeLayer.addTo(mapInstanceRef.current);
    routeLayerRef.current = routeLayer;
    
    // Ajuster la vue
    const bounds = L.latLngBounds(routePoints);
    mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50] });
  };
  
  // Ajouter des flèches de direction
  const addDirectionArrows = (L: any, points: [number, number][]) => {
    const arrows = L.featureGroup();
    const arrowCount = Math.min(10, Math.floor(points.length / 5));
    
    for (let i = 1; i <= arrowCount; i++) {
      const idx = Math.floor((i / (arrowCount + 1)) * points.length);
      if (idx < points.length - 1) {
        const p1 = points[idx];
        const p2 = points[idx + 1];
        const angle = Math.atan2(p2[0] - p1[0], p2[1] - p1[1]) * 180 / Math.PI;
        
        const arrowIcon = L.divIcon({
          html: `<div style="
            transform: rotate(${angle}deg);
            font-size: 24px;
          ">👉</div>`,
          className: '',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });
        
        const arrowMarker = L.marker([p1[0], p1[1]], { icon: arrowIcon });
        arrowMarker.addTo(arrows);
      }
    }
    
    return arrows;
  };
  
  // Calculer la distance totale de l'itinéraire
  const calculateRouteDistance = (points: [number, number][]): number => {
    let totalDistance = 0;
    for (let i = 0; i < points.length - 1; i++) {
      totalDistance += calculateDistance(points[i], points[i + 1]);
    }
    return totalDistance;
  };
  
  // Calculer la distance entre deux points
  const calculateDistance = (p1: [number, number], p2: [number, number]): number => {
    const R = 6371;
    const dLat = (p2[0] - p1[0]) * Math.PI / 180;
    const dLng = (p2[1] - p1[1]) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(p1[0] * Math.PI / 180) * Math.cos(p2[0] * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };
  
  // Estimer la durée du trajet
  const estimateDuration = (distance: number, points: [number, number][], obstacles: Obstacle[]): number => {
    // Vitesse moyenne de base (km/h)
    let avgSpeed = 40;
    
    // Réduire la vitesse en fonction des obstacles
    if (obstacles.length > 0) {
      avgSpeed *= (1 - obstacles.length * 0.15);
    }
    
    // Durée en minutes
    return Math.max(5, Math.round((distance / avgSpeed) * 60));
  };
  
  // Générer des itinéraires alternatifs
  const generateAlternativeRoutes = async (
    start: RoutePoint,
    end: RoutePoint,
    obstacles: Obstacle[]
  ): Promise<any[]> => {
    const alternatives = [];
    
    // Alternative 1: Itinéraire plus long mais évite plus d'obstacles
    // Alternative 2: Itinéraire plus rapide utilisant les axes principaux
    
    // Simuler quelques alternatives
    const directRoute = await getOSRMRoute(start, end);
    const directDistance = calculateRouteDistance(directRoute);
    
    alternatives.push({
      name: 'Recommandé',
      distance: directDistance,
      duration: estimateDuration(directDistance, directRoute, obstacles),
      avoidsObstacles: obstacles.filter(o => isPointInObstacle([start.lat, start.lng], o)).length,
    });
    
    return alternatives;
  };
  
  // Afficher une notification pour les obstacles évités
  const showAvoidanceNotification = (obstacles: Obstacle[]) => {
    const event = new CustomEvent('route-notification', {
      detail: {
        type: 'success',
        message: `Itinéraire recalculé! ${obstacles.length} obstacle(s) évité(s) sur le parcours.`,
      },
    });
    window.dispatchEvent(event);
  };
  
  // Initialiser la carte
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;
    
    const initMap = async () => {
      const L = (window as any).L;
      if (!L) {
        // Charger Leaflet si pas déjà fait
        await loadLeaflet();
      }
      
      const leaflet = (window as any).L;
      if (!mapRef.current) return;
      
      // Créer la carte
      const map = leaflet.map(mapRef.current).setView(DAKAR_CENTER, 13);
      
      leaflet.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; CartoDB',
        subdomains: 'abcd',
        maxZoom: 19,
      }).addTo(map);
      
      mapInstanceRef.current = map;
      
      // Ajouter les obstacles
      addObstacleMarkers(leaflet, map, obstacles);
      
      // Ajouter des contrôles
      leaflet.control.scale({ metric: true, imperial: false }).addTo(map);
    };
    
    initMap();
    
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);
  
  // Mettre à jour les obstacles
  useEffect(() => {
    const L = (window as any).L;
    if (L && mapInstanceRef.current) {
      addObstacleMarkers(L, mapInstanceRef.current, obstacles);
    }
  }, [obstacles]);
  
  // Charger Leaflet
  const loadLeaflet = (): Promise<void> => {
    return new Promise((resolve) => {
      if ((window as any).L) {
        resolve();
        return;
      }
      
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
      
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => {
        // Fixer les icônes
        const L = (window as any).L;
        delete L.Icon.Default.prototype._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
          iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
          shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        });
        resolve();
      };
      document.head.appendChild(script);
    });
  };
  
  // CSS pour l'animation
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes pulse {
        0% { box-shadow: 0 0 0 0 rgba(59,130,246,0.4); }
        70% { box-shadow: 0 0 0 10px rgba(59,130,246,0); }
        100% { box-shadow: 0 0 0 0 rgba(59,130,246,0); }
      }
      .obstacle-radius {
        animation: pulse 2s infinite;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);
  
  return (
    <div className="relative" style={{ height }}>
      <div ref={mapRef} className={`rounded-2xl shadow-lg ${className}`} style={{ width: '100%', height: '100%' }} />
      
      {isCalculating && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-white px-4 py-2 rounded-full shadow-lg z-[1000] flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium">Calcul de l'itinéraire optimal...</span>
        </div>
      )}
      
      <button
        onClick={getUserLocation}
        className="absolute bottom-4 right-4 bg-white p-3 rounded-full shadow-lg hover:shadow-xl transition-shadow z-[1000]"
        title="Ma position"
      >
        <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>
      
      <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg p-2 z-[1000] text-xs text-gray-500">
        🚗 Évitement d'obstacles: {enableObstacleAvoidance ? 'Activé' : 'Désactivé'}
      </div>
    </div>
  );
};

export default MapWithRouting;