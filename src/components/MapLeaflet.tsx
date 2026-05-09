// MapLeaflet.tsx - Carte interactive Leaflet pour TrafiSen
// Utilise Leaflet (open-source) avec OpenStreetMap + OSRM pour les itinéraires

import React, { useEffect, useRef, useCallback } from 'react';

// Types
interface Incident {
  id: string;
  type: string;
  lat: number;
  lng: number;
  severity: string;
  title: string;
  description: string;
  time: string;
  verified: boolean;
}

interface Camera {
  id: string;
  name: string;
  lat: number;
  lng: number;
  status: string;
  congestion: number;
}

interface RoutePoint {
  lat: number;
  lng: number;
  label?: string;
}

interface Zone {
  id: string;
  name: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  active: boolean;
  points: RoutePoint[];
}

interface MapLeafletProps {
  incidents?: Incident[];
  cameras?: Camera[];
  showCameras?: boolean;
  zones?: Zone[];
  draftZonePoints?: RoutePoint[];
  height?: string;
  startPoint?: RoutePoint | null;
  endPoint?: RoutePoint | null;
  onRouteCalculated?: (routeInfo: { distance: string; duration: string; geometry: [number, number][] }) => void;
  onMapClick?: (lat: number, lng: number) => void;
  center?: [number, number];
  zoom?: number;
  className?: string;
}

// Couleurs par type d'incident
const incidentColors: Record<string, string> = {
  accident: '#EF4444',
  travaux: '#F59E0B',
  embouteillage: '#F97316',
  incident: '#3B82F6',
  danger: '#DC2626',
};

const incidentEmojis: Record<string, string> = {
  accident: '💥',
  travaux: '🚧',
  embouteillage: '🚗',
  incident: '⚠️',
  danger: '⚡',
};

const congestionColor = (level: number): string => {
  if (level < 30) return '#22C55E';
  if (level < 60) return '#F59E0B';
  if (level < 80) return '#F97316';
  return '#EF4444';
};

const zoneColor = (severity: 'low' | 'medium' | 'high') => {
  if (severity === 'high') return '#EF4444';
  if (severity === 'medium') return '#F59E0B';
  return '#22C55E';
};

// Dakar center
const DAKAR_CENTER: [number, number] = [14.6937, -17.4441];

const estimateDistanceKm = (a: RoutePoint, b: RoutePoint): number => {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const hav =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(hav));
};

const MapLeaflet: React.FC<MapLeafletProps> = ({ 
  incidents = [],
  cameras = [],
  zones = [],
  draftZonePoints = [],
  showCameras = false,
  height = '60vh',
  startPoint = null,
  endPoint = null,
  onRouteCalculated,
  onMapClick,
  center = DAKAR_CENTER,
  zoom = 13,
  className = '',
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const routeLayerRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const cameraMarkersRef = useRef<any[]>([]);
  const startMarkerRef = useRef<any>(null);
  const endMarkerRef = useRef<any>(null);
  const zoneLayerRef = useRef<any>(null);
  const draftZoneLayerRef = useRef<any>(null);

  const renderZonePolygons = useCallback((L: any, map: any, zones: Zone[]) => {
    if (!map) return;
    if (zoneLayerRef.current) {
      map.removeLayer(zoneLayerRef.current);
      zoneLayerRef.current = null;
    }

    const group = L.layerGroup();
    zones.forEach((zone) => {
      if (!zone.points?.length) return;
      const coords = zone.points.map((point) => [point.lat, point.lng]);
      const polygon = L.polygon(coords, {
        color: zoneColor(zone.severity),
        fillColor: zoneColor(zone.severity),
        fillOpacity: 0.18,
        weight: 3,
        opacity: 0.9,
        dashArray: '6,6',
      });
      polygon.bindPopup(`
        <div style="font-family: Inter, sans-serif; min-width: 220px;">
          <strong style="font-size: 14px;">${zone.name}</strong>
          <p style="margin: 6px 0 0; font-size: 13px; color: #555;">${zone.description}</p>
          <p style="margin: 6px 0 0; font-size: 12px; color: #777;">Sévérité : ${zone.severity}</p>
        </div>
      `);
      polygon.addTo(group);
    });
    group.addTo(map);
    zoneLayerRef.current = group;
  }, []);

  const renderDraftZone = useCallback((L: any, map: any, points: RoutePoint[]) => {
    if (!map) return;
    if (draftZoneLayerRef.current) {
      map.removeLayer(draftZoneLayerRef.current);
      draftZoneLayerRef.current = null;
    }
    if (points.length === 0) return;

    const group = L.layerGroup();
    const coords = points.map((point) => [point.lat, point.lng]);
    L.polyline(coords, {
      color: '#2563EB',
      weight: 4,
      dashArray: '8,6',
      opacity: 0.9,
    }).addTo(group);
    points.forEach((point) => {
      L.circleMarker([point.lat, point.lng], {
        radius: 5,
        fillColor: '#2563EB',
        color: '#fff',
        weight: 2,
        fillOpacity: 1,
      }).addTo(group);
    });
    if (points.length >= 3) {
      L.polygon(coords, {
        color: '#2563EB',
        fillColor: '#2563EB',
        fillOpacity: 0.12,
        weight: 2,
        opacity: 0.8,
      }).addTo(group);
    }
    group.addTo(map);
    draftZoneLayerRef.current = group;
  }, []);

  // Initialiser la carte
  useEffect(() => {
    if (!mapRef.current) return;
    if (mapInstanceRef.current) return; // Déjà initialisée

    // Charger Leaflet dynamiquement
    const loadLeaflet = async () => {
      // Injecter CSS Leaflet
      if (!document.querySelector('link[href*="leaflet"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      // Injecter JS Leaflet
      await new Promise<void>((resolve) => {
        if ((window as any).L) { resolve(); return; }
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.onload = () => resolve();
        document.head.appendChild(script);
      });

      const L = (window as any).L;
      if (!mapRef.current || mapInstanceRef.current) return;

      try {
        // Fix icônes Leaflet
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
          iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
          shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        });

        // Créer la carte
        const map = L.map(mapRef.current, {
          center,
          zoom,
          zoomControl: true,
          attributionControl: true,
        });

        // Tuiles OpenStreetMap (style proche Yango/Maps)
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          maxZoom: 19,
        }).addTo(map);

        // Click handler
        if (onMapClick) {
          map.on('click', (e: any) => {
            onMapClick(e.latlng.lat, e.latlng.lng);
          });
        }

        mapInstanceRef.current = map;

        // Ajouter les incidents initiaux
        addIncidentMarkers(L, map, incidents);
        if (showCameras) addCameraMarkers(L, map, cameras);
      } catch (error) {
        console.error('Erreur initialisation carte:', error);
      }
    };

    loadLeaflet();

    return () => {
      // Nettoyage optionnel - ne pas supprimer la carte pour éviter les réinitialise 
    };
  // This effect must run once to bootstrap Leaflet map instance.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fonction pour créer un marqueur incident custom
  const createIncidentIcon = (L: any, incident: Incident) => {
    const color = incidentColors[incident.type] || '#6B7280';
    const emoji = incidentEmojis[incident.type] || '📍';
    const size = incident.severity === 'high' ? 44 : incident.severity === 'medium' ? 38 : 32;

    const html = `
      <div style="
        width: ${size}px; height: ${size}px;
        background: white;
        border: 3px solid ${color};
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex; align-items: center; justify-content: center;
        box-shadow: 0 4px 12px rgba(0,0,0,0.25);
        position: relative;
      ">
        <span style="transform: rotate(45deg); font-size: ${size * 0.45}px; line-height: 1;">${emoji}</span>
        ${incident.verified ? `<div style="
          position: absolute; top: -4px; right: -4px;
          width: 12px; height: 12px;
          background: #22C55E; border-radius: 50%; border: 2px solid white;
          transform: rotate(45deg);
        "></div>` : ''}
      </div>
    `;

    return L.divIcon({
      html,
      className: '',
      iconSize: [size, size],
      iconAnchor: [size / 2, size],
      popupAnchor: [0, -size],
    });
  };

  // Ajouter marqueurs incidents
  const addIncidentMarkers = useCallback((L: any, map: any, incidentList: Incident[]) => {
    // Supprimer anciens marqueurs
    markersRef.current.forEach(m => map.removeLayer(m));
    markersRef.current = [];

    incidentList.forEach(incident => {
      const icon = createIncidentIcon(L, incident);
      const marker = L.marker([incident.lat, incident.lng], { icon });

      // Popup stylisé
      const color = incidentColors[incident.type] || '#6B7280';
      const timeAgo = Math.round((Date.now() - new Date(incident.time).getTime()) / 60000);
      marker.bindPopup(`
        <div style="min-width: 200px; font-family: Inter, sans-serif;">
          <div style="background: ${color}; color: white; padding: 8px 12px; margin: -8px -16px 8px; border-radius: 8px 8px 0 0;">
            <strong>${incident.title}</strong>
          </div>
          <p style="margin: 4px 0; font-size: 13px; color: #555;">${incident.description}</p>
          <div style="display: flex; gap: 8px; margin-top: 8px; font-size: 11px; color: #888;">
            <span>🕐 Il y a ${timeAgo} min</span>
            ${incident.verified ? '<span style="color: #22C55E;">✅ Vérifié IA</span>' : ''}
          </div>
        </div>
      `, { maxWidth: 280 });

      marker.addTo(map);
      markersRef.current.push(marker);
    });
  }, []);

  // Ajouter marqueurs caméras
  const addCameraMarkers = useCallback((L: any, map: any, cameraList: Camera[]) => {
    cameraMarkersRef.current.forEach(m => map.removeLayer(m));
    cameraMarkersRef.current = [];

    cameraList.forEach(cam => {
      const color = congestionColor(cam.congestion);
      const isActive = cam.status === 'active';

      const icon = L.divIcon({
        html: `
          <div style="
            width: 32px; height: 32px;
            background: ${isActive ? '#8B5CF6' : '#9CA3AF'};
            border-radius: 8px;
            display: flex; align-items: center; justify-content: center;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            position: relative;
          ">
            <span style="font-size: 16px;">📹</span>
            ${isActive ? `<div style="
              position: absolute; bottom: -3px; right: -3px;
              width: 10px; height: 10px; background: ${color};
              border-radius: 50%; border: 2px solid white;
            "></div>` : ''}
          </div>
        `,
        className: '',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([cam.lat, cam.lng], { icon });
      marker.bindPopup(`
        <div style="font-family: Inter, sans-serif; min-width: 180px;">
          <strong style="font-size: 13px;">${cam.name}</strong>
          <div style="margin-top: 6px; font-size: 12px; color: #666;">
            <div>Status: <span style="color: ${isActive ? '#22C55E' : '#EF4444'};">${isActive ? '🟢 Actif' : '🔴 Hors ligne'}</span></div>
            ${isActive ? `
              <div style="margin-top: 4px;">
                Congestion:
                <div style="background: #f0f0f0; border-radius: 4px; height: 6px; margin-top: 4px;">
                  <div style="background: ${color}; width: ${cam.congestion}%; height: 100%; border-radius: 4px;"></div>
                </div>
                <span style="color: ${color}; font-weight: 600;">${cam.congestion}%</span>
              </div>
            ` : ''}
          </div>
        </div>
      `, { maxWidth: 220 });

      marker.addTo(map);
      cameraMarkersRef.current.push(marker);
    });
  }, []);

  // Mettre à jour les incidents quand ils changent
  useEffect(() => {
    const L = (window as any).L;
    if (!L || !mapInstanceRef.current) return;
    addIncidentMarkers(L, mapInstanceRef.current, incidents);
  }, [incidents, addIncidentMarkers]);

  // Mettre à jour les caméras
  useEffect(() => {
    const L = (window as any).L;
    if (!L || !mapInstanceRef.current) return;
    if (showCameras) {
      addCameraMarkers(L, mapInstanceRef.current, cameras);
    } else {
      cameraMarkersRef.current.forEach(m => mapInstanceRef.current.removeLayer(m));
      cameraMarkersRef.current = [];
    }
  }, [cameras, showCameras, addCameraMarkers]);

  // Mettre à jour les zones ministérielles
  useEffect(() => {
    const L = (window as any).L;
    if (!L || !mapInstanceRef.current) return;
    renderZonePolygons(L, mapInstanceRef.current, zones);
  }, [zones]);

  // Mettre à jour le tracé en cours de dessin
  useEffect(() => {
    const L = (window as any).L;
    if (!L || !mapInstanceRef.current) return;
    renderDraftZone(L, mapInstanceRef.current, draftZonePoints);
  }, [draftZonePoints]);

  // Calculer et afficher un itinéraire via OSRM (open-source routing)
  useEffect(() => {
    const L = (window as any).L;
    if (!L || !mapInstanceRef.current) return;
    if (!startPoint || !endPoint) {
      // Supprimer l'itinéraire si pas de points
      if (routeLayerRef.current) {
        mapInstanceRef.current.removeLayer(routeLayerRef.current);
        routeLayerRef.current = null;
      }
      return;
    }

    const drawFallbackRoute = () => {
      try {
        if (!startPoint || !endPoint) return;
        
        if (routeLayerRef.current) {
          mapInstanceRef.current.removeLayer(routeLayerRef.current);
          routeLayerRef.current = null;
        }
        
        // Créer des marqueurs au lieu de polyline
        const routeLayer = L.featureGroup();
        
        // Marqueur départ (vert)
        const startMarker = L.circleMarker([startPoint.lat, startPoint.lng], {
          radius: 8,
          fillColor: '#22C55E',
          color: '#16A34A',
          weight: 3,
          opacity: 1,
          fillOpacity: 0.9,
        }).bindPopup('Départ');
        
        // Marqueur arrivée (orange)
        const endMarker = L.circleMarker([endPoint.lat, endPoint.lng], {
          radius: 8,
          fillColor: '#F59E0B',
          color: '#D97706',
          weight: 3,
          opacity: 1,
          fillOpacity: 0.9,
        }).bindPopup('Destination');
        
        startMarker.addTo(routeLayer);
        endMarker.addTo(routeLayer);
        
        routeLayer.addTo(mapInstanceRef.current);
        routeLayerRef.current = routeLayer;
        
        // Adapter la vue
        const bounds = L.latLngBounds([
          [startPoint.lat, startPoint.lng],
          [endPoint.lat, endPoint.lng],
        ]);
        mapInstanceRef.current.fitBounds(bounds, { padding: [80, 80] });
        
        if (onRouteCalculated) {
          const distanceKm = estimateDistanceKm(startPoint, endPoint);
          const durationMin = Math.max(5, Math.round((distanceKm / 28) * 60));
          onRouteCalculated({
            distance: `${distanceKm.toFixed(1)} km`,
            duration: `${durationMin} min`,
            geometry: [[startPoint.lat, startPoint.lng], [endPoint.lat, endPoint.lng]],
          });
        }
      } catch (error) {
        console.error('Erreur drawFallbackRoute:', error);
      }
    };

    const fetchRoute = async () => {
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${startPoint.lng},${startPoint.lat};${endPoint.lng},${endPoint.lat}?overview=full&geometries=geojson&steps=false`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.code !== 'Ok' || !data.routes?.length) {
          drawFallbackRoute();
          return;
        }

        const route = data.routes[0];
        const coords: [number, number][] = route.geometry.coordinates.map(
          ([lng, lat]: [number, number]) => [lat, lng]
        );

        // Supprimer ancien itinéraire
        if (routeLayerRef.current) {
          mapInstanceRef.current.removeLayer(routeLayerRef.current);
        }

        // Tracer l'itinéraire avec des marqueurs simples au lieu de polyline
        const routeLayer = L.featureGroup();

        // Créer une simple ligne verte entre départ et arrivée sans polyline problématique
        // Utiliser des marqueurs circulaires au lieu
        const routePoints = coords.slice(Math.floor(coords.length / 4), -Math.floor(coords.length / 4));
        
        routePoints.forEach((point, index) => {
          if (index % Math.floor(routePoints.length / 3) === 0 || index === 0 || index === routePoints.length - 1) {
            L.circleMarker([point[0], point[1]], {
              radius: 3,
              fillColor: '#1A6B3A',
              color: '#1A6B3A',
              weight: 0,
              opacity: 0.6,
              fillOpacity: 0.4,
            }).addTo(routeLayer);
          }
        });

        // Marqueur départ
        if (startMarkerRef.current) mapInstanceRef.current.removeLayer(startMarkerRef.current);
        const startIcon = L.divIcon({
          html: `<div style="
            background: #1A6B3A; color: white; border-radius: 50%;
            width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;
            font-size: 18px; border: 3px solid white; box-shadow: 0 3px 10px rgba(0,0,0,0.3);
          ">📍</div>`,
          className: '',
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        });
        startMarkerRef.current = L.marker([startPoint.lat, startPoint.lng], { icon: startIcon })
          .bindPopup(`<strong>Départ</strong>${startPoint.label ? `<br>${startPoint.label}` : ''}`)
          .addTo(routeLayer);

        // Marqueur arrivée
        if (endMarkerRef.current) mapInstanceRef.current.removeLayer(endMarkerRef.current);
        const endIcon = L.divIcon({
          html: `<div style="
            background: #C49A1A; color: white; border-radius: 50%;
            width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;
            font-size: 18px; border: 3px solid white; box-shadow: 0 3px 10px rgba(0,0,0,0.3);
          ">🎯</div>`,
          className: '',
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        });
        endMarkerRef.current = L.marker([endPoint.lat, endPoint.lng], { icon: endIcon })
          .bindPopup(`<strong>Arrivée</strong>${endPoint.label ? `<br>${endPoint.label}` : ''}`)
          .addTo(routeLayer);

        routeLayer.addTo(mapInstanceRef.current);
        routeLayerRef.current = routeLayer;

        // Ajuster la vue sur l'itinéraire
        const bounds = L.latLngBounds(coords);
        mapInstanceRef.current.fitBounds(bounds, { padding: [40, 40] });

        // Callback avec infos route
        if (onRouteCalculated) {
          const distanceKm = (route.distance / 1000).toFixed(1);
          const durationMin = Math.round(route.duration / 60);
          onRouteCalculated({
            distance: `${distanceKm} km`,
            duration: `${durationMin} min`,
            geometry: coords,
          });
        }
      } catch (error) {
        console.error('Erreur calcul itinéraire:', error);
        drawFallbackRoute();
      }
    };

    fetchRoute();
  }, [startPoint, endPoint, onRouteCalculated]);

  return (
    <div className={`relative overflow-hidden rounded-2xl shadow-lg ${className}`} style={{ height }}>
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />

      {/* Attribution overlay */}
      <div className="absolute bottom-1 right-1 z-[1000] text-xs text-gray-500 bg-white/80 px-1 rounded">
        TrafiSen × OSM
      </div>
    </div>
  );
};

export default MapLeaflet;
