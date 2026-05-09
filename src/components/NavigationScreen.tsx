// NavigationScreen.tsx - Écran de navigation avec recherche d'itinéraire
import React, { useState, useEffect } from 'react';
import MapWithRouting from './MapWithRouting';
import { Button, Input, Card, Toast } from './index';

interface SearchResult {
  lat: number;
  lng: number;
  name: string;
  address: string;
}

const NavigationScreen: React.FC = () => {
  const [destination, setDestination] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [selectedDestination, setSelectedDestination] = useState<SearchResult | null>(null);
  const [routeInfo, setRouteInfo] = useState<{
    distance: string;
    duration: string;
    alternativeRoutes: any[];
    obstaclesAvoided: any[];
  } | null>(null);
  const [toast, setToast] = useState<{ message: string; type: string } | null>(null);

  // Simuler la recherche d'adresses (à remplacer par une vraie API comme Nominatim)
  const searchAddress = async (query: string) => {
    if (query.length < 3) {
      setSearchResults([]);
      return;
    }

    try {
      // Utiliser Nominatim pour la géocodification (open-source)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query + ', Dakar, Senegal')}&format=json&limit=5`
      );
      const data = await response.json();
      
      const results: SearchResult[] = data.map((item: any) => ({
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
        name: item.display_name.split(',')[0],
        address: item.display_name,
      }));
      
      setSearchResults(results);
    } catch (error) {
      console.error('Search error:', error);
      // Données simulées pour Dakar
      setSearchResults([
        { lat: 14.6937, lng: -17.4441, name: 'Place de l\'Indépendance', address: 'Dakar, Sénégal' },
        { lat: 14.7167, lng: -17.4571, name: 'Aéroport Léopold Sédar Senghor', address: 'Dakar, Sénégal' },
        { lat: 14.6823, lng: -17.4689, name: 'Université Cheikh Anta Diop', address: 'Dakar, Sénégal' },
      ]);
    }
  };

  // Gérer la sélection de destination
  const handleDestinationSelect = (result: SearchResult) => {
    setSelectedDestination(result);
    setDestination(result.name);
    setSearchResults([]);
  };

  // Démarrer la navigation
  const startNavigation = () => {
    if (!selectedDestination) {
      setToast({ message: 'Veuillez sélectionner une destination', type: 'error' });
      return;
    }
    // La carte va automatiquement calculer l'itinéraire
  };

  // Écouter les notifications de la carte
  useEffect(() => {
    const handleNotification = (event: CustomEvent) => {
      setToast({
        message: event.detail.message,
        type: event.detail.type,
      });
      setTimeout(() => setToast(null), 5000);
    };
    
    window.addEventListener('route-notification' as any, handleNotification);
    return () => window.removeEventListener('route-notification' as any, handleNotification);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Barre de recherche */}
      <div className="absolute top-4 left-4 right-4 z-[1000] space-y-2">
        <Card className="shadow-lg">
          <div className="relative">
            <Input
              placeholder="Où voulez-vous aller?"
              value={destination}
              onChange={(e) => {
                setDestination(e.target.value);
                searchAddress(e.target.value);
              }}
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              }
            />
            
            {/* Résultats de recherche */}
            {searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg max-h-64 overflow-y-auto z-10">
                {searchResults.map((result, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleDestinationSelect(result)}
                    className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b last:border-b-0 transition-colors"
                  >
                    <div className="font-medium">{result.name}</div>
                    <div className="text-sm text-gray-500 truncate">{result.address}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </Card>
        
        {/* Informations sur l'itinéraire */}
        {routeInfo && (
          <Card className="shadow-lg animate-slide-down">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-xs text-gray-500">Distance</div>
                  <div className="font-semibold text-lg">{routeInfo.distance}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">Durée estimée</div>
                  <div className="font-semibold text-lg">{routeInfo.duration}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">Obstacles évités</div>
                  <div className="font-semibold text-lg text-green-600">{routeInfo.obstaclesAvoided.length}</div>
                </div>
              </div>
              
              {routeInfo.obstaclesAvoided.length > 0 && (
                <div className="bg-green-50 rounded-lg p-2 text-sm text-green-700">
                  🎉 Itinéraire optimisé! {routeInfo.obstaclesAvoided.length} obstacle(s) contourné(s)
                </div>
              )}
              
              <Button onClick={startNavigation} className="w-full" variant="primary">
                Démarrer la navigation
              </Button>
            </div>
          </Card>
        )}
      </div>
      
      {/* Carte */}
      <MapWithRouting
        height="100%"
        enableObstacleAvoidance={true}
        showTraffic={true}
        onRouteCalculated={setRouteInfo}
      />
      
      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-20 left-4 right-4 z-[1000]">
          <Toast
            message={toast.message}
            type={toast.type as any}
            onClose={() => setToast(null)}
          />
        </div>
      )}
    </div>
  );
};

export default NavigationScreen;