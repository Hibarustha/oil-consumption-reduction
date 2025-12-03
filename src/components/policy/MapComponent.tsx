'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Next.js
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

interface RegionData {
  region: string;
  consumption: number;
  change: number;
}

interface MapComponentProps {
  data: {
    regionalData: RegionData[];
  };
}

export default function MapComponent({ data }: MapComponentProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const geoJsonLayer = useRef<L.GeoJSON | null>(null);

  // Mock GeoJSON data for Indian states
  const indiaGeoJSON = {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: { name: "Maharashtra", id: "MH" },
        geometry: {
          type: "Polygon",
          coordinates: [
            [[72.8, 19.0], [73.0, 20.0], [80.0, 20.0], [80.0, 16.0], [72.8, 16.0], [72.8, 19.0]]
          ]
        }
      },
      {
        type: "Feature",
        properties: { name: "Gujarat", id: "GJ" },
        geometry: {
          type: "Polygon",
          coordinates: [
            [[68.0, 24.0], [74.0, 24.0], [74.0, 20.0], [68.0, 20.0], [68.0, 24.0]]
          ]
        }
      },
      {
        type: "Feature",
        properties: { name: "Tamil Nadu", id: "TN" },
        geometry: {
          type: "Polygon",
          coordinates: [
            [[76.0, 13.0], [80.0, 13.0], [80.0, 8.0], [76.0, 8.0], [76.0, 13.0]]
          ]
        }
      },
      {
        type: "Feature",
        properties: { name: "Uttar Pradesh", id: "UP" },
        geometry: {
          type: "Polygon",
          coordinates: [
            [[77.0, 30.0], [84.0, 30.0], [84.0, 23.0], [77.0, 23.0], [77.0, 30.0]]
          ]
        }
      },
      {
        type: "Feature",
        properties: { name: "West Bengal", id: "WB" },
        geometry: {
          type: "Polygon",
          coordinates: [
            [[85.0, 27.0], [89.0, 27.0], [89.0, 21.0], [85.0, 21.0], [85.0, 27.0]]
          ]
        }
      }
    ]
  };

  // Color scale for consumption levels
  const getColor = (consumption: number) => {
    return consumption > 350000 ? '#800026' :
           consumption > 300000 ? '#BD0026' :
           consumption > 250000 ? '#E31A1C' :
           consumption > 200000 ? '#FC4E2A' :
           consumption > 150000 ? '#FD8D3C' :
           consumption > 100000 ? '#FEB24C' :
           consumption > 50000  ? '#FED976' :
                      '#FFEDA0';
  };

  // Style for GeoJSON features
  const style = (feature: any) => {
    const regionMap: Record<string, string> = {
      'North': 'UP',
      'South': 'TN',
      'East': 'WB',
      'West': 'MH',
      'Gujarat': 'GJ'
    };
    
    const regionData = data.regionalData.find(
      r => regionMap[r.region] === feature.properties.id
    );
    
    return {
      fillColor: regionData ? getColor(regionData.consumption) : '#CCCCCC',
      weight: 1,
      opacity: 1,
      color: 'white',
      dashArray: '3',
      fillOpacity: 0.7
    };
  };

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    // Create map instance
    const map = L.map(mapContainer.current, {
      center: [20.5937, 78.9629],
      zoom: 5,
      zoomControl: true
    });

    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Add GeoJSON layer
    geoJsonLayer.current = L.geoJSON(indiaGeoJSON as any, {
      style: style,
      onEachFeature: (feature, layer) => {
        const regionMap: Record<string, string> = {
          'MH': 'West',
          'GJ': 'Gujarat',
          'TN': 'South',
          'UP': 'North',
          'WB': 'East'
        };
        
        const regionName = regionMap[feature.properties.id];
        const regionData = data.regionalData.find(r => r.region === regionName);
        
        if (regionData) {
          const popupContent = `
            <div class="p-2">
              <h3 class="font-bold">${feature.properties.name}</h3>
              <p>Consumption: ${(regionData.consumption / 1000).toLocaleString()}k L</p>
              <p class="${regionData.change < 0 ? 'text-green-500' : 'text-red-500'}">
                ${regionData.change > 0 ? '↑' : '↓'} ${Math.abs(regionData.change)}% from last month
              </p>
            </div>
          `;
          
          layer.bindPopup(popupContent);
          
          layer.on({
            mouseover: (e) => {
              const layer = e.target;
              layer.setStyle({
                weight: 3,
                color: '#666',
                dashArray: '',
                fillOpacity: 0.7
              });
              layer.bringToFront();
            },
            mouseout: (e) => {
              geoJsonLayer.current?.resetStyle(e.target);
            }
          });
        }
      }
    }).addTo(map);

    // Add legend
    const legend = new (L as any).Control({ position: 'bottomright' });
    legend.onAdd = function() {
      const div = L.DomUtil.create('div', 'bg-white p-4 rounded-lg shadow-lg text-sm');
      div.innerHTML = `
        <h4 class="font-bold mb-2">Consumption (Liters)</h4>
        <div class="space-y-1">
          ${[
            { range: '> 350k', color: '#800026' },
            { range: '300k - 350k', color: '#BD0026' },
            { range: '250k - 300k', color: '#E31A1C' },
            { range: '200k - 250k', color: '#FC4E2A' },
            { range: '150k - 200k', color: '#FD8D3C' },
            { range: '100k - 150k', color: '#FEB24C' },
            { range: '50k - 100k', color: '#FED976' },
            { range: '< 50k', color: '#FFEDA0' },
            { range: 'No data', color: '#CCCCCC' },
          ].map(item => `
            <div class="flex items-center">
              <div class="w-4 h-4 mr-2" style="background-color:${item.color}"></div>
              <span>${item.range}</span>
            </div>
          `).join('')}
        </div>
      `;
      return div;
    };
    legend.addTo(map);

    mapRef.current = map;

    // Cleanup
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [data.regionalData]);

  return <div ref={mapContainer} className="w-full h-full" />;
}
