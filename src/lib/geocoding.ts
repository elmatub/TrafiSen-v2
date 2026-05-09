// geocoding.ts - Utilitaires de géocodage pour TrafiSen (Dakar, Sénégal)

export interface GeocodingResult {
  lat: number;
  lng: number;
  label: string;
}

// Lieux connus à Dakar (fallback rapide sans API)
const DAKAR_LANDMARKS: Record<string, GeocodingResult> = {
  'aeroport': { lat: 14.6736, lng: -17.4902, label: 'Aéroport LSS (Yoff)' },
  'airport': { lat: 14.6736, lng: -17.4902, label: 'Aéroport LSS (Yoff)' },
  'centre ville': { lat: 14.6937, lng: -17.4441, label: 'Centre-ville Dakar' },
  'plateau': { lat: 14.6937, lng: -17.4441, label: 'Plateau, Dakar' },
  'medina': { lat: 14.7040, lng: -17.4540, label: 'Médina, Dakar' },
  'almadies': { lat: 14.7450, lng: -17.5230, label: 'Les Almadies' },
  'yoff': { lat: 14.7470, lng: -17.4960, label: 'Yoff' },
  'parcelles': { lat: 14.7760, lng: -17.4470, label: 'Parcelles Assainies' },
  'guediawaye': { lat: 14.7800, lng: -17.3920, label: 'Guédiawaye' },
  'pikine': { lat: 14.7490, lng: -17.3930, label: 'Pikine' },
  'keur massar': { lat: 14.7720, lng: -17.3250, label: 'Keur Massar' },
  'hlm': { lat: 14.7210, lng: -17.4590, label: 'HLM' },
  'grand yoff': { lat: 14.7470, lng: -17.4580, label: 'Grand Yoff' },
  'fann': { lat: 14.6920, lng: -17.4620, label: 'Fann' },
  'point e': { lat: 14.6990, lng: -17.4660, label: 'Point E' },
  'mermoz': { lat: 14.7210, lng: -17.4960, label: 'Mermoz' },
  'sacre coeur': { lat: 14.7230, lng: -17.4750, label: 'Sacré-Cœur' },
  'liberté': { lat: 14.7167, lng: -17.4667, label: 'Avenue de la Liberté' },
  'pompidou': { lat: 14.6928, lng: -17.4467, label: 'Avenue Pompidou' },
  'lat dior': { lat: 14.7100, lng: -17.4300, label: 'Stade Lat Dior' },
  'stade': { lat: 14.7100, lng: -17.4300, label: 'Stade Léopold Sédar Senghor' },
  'ucad': { lat: 14.6920, lng: -17.4630, label: 'UCAD (Université)' },
  'universite': { lat: 14.6920, lng: -17.4630, label: 'Université Cheikh Anta Diop' },
  'tilene': { lat: 14.6950, lng: -17.4150, label: 'Marché Tilène' },
  'marche': { lat: 14.6950, lng: -17.4150, label: 'Marché Tilène' },
  'hann': { lat: 14.7100, lng: -17.4100, label: 'Hann' },
  'thiaroye': { lat: 14.7380, lng: -17.3620, label: 'Thiaroye' },
  'rufisque': { lat: 14.7157, lng: -17.2729, label: 'Rufisque' },
  'corniche': { lat: 14.6830, lng: -17.4690, label: 'Corniche Ouest' },
  'soumbedioune': { lat: 14.6720, lng: -17.4680, label: 'Soumbédioune' },
  'gorée': { lat: 14.6683, lng: -17.3988, label: 'Île de Gorée' },
  'goree': { lat: 14.6683, lng: -17.3988, label: 'Île de Gorée' },
  'port': { lat: 14.6879, lng: -17.4347, label: 'Port de Dakar' },
  'gare': { lat: 14.6979, lng: -17.4414, label: 'Gare de Dakar' },
  'grande mosquee': { lat: 14.7000, lng: -17.4550, label: 'Grande Mosquée de Dakar' },
  'cathedrale': { lat: 14.6937, lng: -17.4441, label: 'Cathédrale de Dakar' },
  'independence': { lat: 14.6932, lng: -17.4392, label: 'Place de l\'Indépendance' },
  'biscuiterie': { lat: 14.7080, lng: -17.4480, label: 'Biscuiterie' },
  'colobane': { lat: 14.7050, lng: -17.4480, label: 'Colobane' },
  'castor': { lat: 14.7130, lng: -17.4520, label: 'Castor' },
};

/**
 * Géocodage local (lookup rapide sur les lieux connus de Dakar)
 */
export const geocodeLocal = (query: string): GeocodingResult | null => {
  const normalized = query.toLowerCase().trim();

  // Recherche exacte
  if (DAKAR_LANDMARKS[normalized]) {
    return DAKAR_LANDMARKS[normalized];
  }

  // Recherche partielle
  for (const [key, result] of Object.entries(DAKAR_LANDMARKS)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return result;
    }
  }

  return null;
};

/**
 * Géocodage via Nominatim (OpenStreetMap) - avec filtre Dakar
 */
export const geocodeNominatim = async (query: string): Promise<GeocodingResult | null> => {
  try {
    const q = encodeURIComponent(`${query}, Dakar, Sénégal`);
    const url = `https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1&countrycodes=sn&viewbox=-17.6,14.5,-17.1,15.0&bounded=1`;

    const response = await fetch(url, {
      headers: { 'Accept-Language': 'fr', 'User-Agent': 'TrafiSen/1.0' },
    });

    if (!response.ok) return null;

    const results = await response.json();
    if (!results?.length) return null;

    const best = results[0];
    return {
      lat: parseFloat(best.lat),
      lng: parseFloat(best.lon),
      label: best.display_name.split(',').slice(0, 2).join(', '),
    };
  } catch {
    return null;
  }
};

/**
 * Géocodage combiné : local d'abord, puis Nominatim
 */
export const geocode = async (query: string): Promise<GeocodingResult | null> => {
  if (!query || query.trim().length < 2) return null;

  // 1. Lookup local (instantané)
  const local = geocodeLocal(query);
  if (local) return local;

  // 2. Nominatim (API)
  return geocodeNominatim(query);
};

/**
 * Géolocalisation GPS du navigateur
 */
export const getCurrentPosition = (): Promise<GeocodingResult> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Géolocalisation non supportée'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: 'Ma position actuelle',
        });
      },
      () => {
        // Fallback : centre de Dakar
        resolve({
          lat: 14.6937,
          lng: -17.4441,
          label: 'Dakar (position approx.)',
        });
      },
      { timeout: 5000, enableHighAccuracy: true }
    );
  });
};
