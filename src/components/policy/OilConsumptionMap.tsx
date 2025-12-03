'use client';

import { MapContainer, TileLayer, GeoJSON, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';
import L from 'leaflet';

// Fix for default marker icons in Next.js
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

// Define the type for region data
interface RegionData {
  region: string;
  consumption: number;
  change: number;
}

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
          // Simplified coordinates for Maharashtra
          [[72.8, 19.0], [73.0, 20.0], [80.0, 20.0], [80.0, 16.0], [72.8, 16.0], [72.8, 19.0]]
        ]
      }
    },
    // Add more states as needed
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
const style = (feature: any, consumptionData: Record<string, RegionData>) => {
  const regionId = feature.properties.id;
  const regionData = consumptionData[regionId];
  
  return {
    fillColor: regionData ? getColor(regionData.consumption) : '#CCCCCC',
    weight: 1,
    opacity: 1,
    color: 'white',
    dashArray: '3',
    fillOpacity: 0.7
  };
};

// Event handlers
const highlightFeature = (e: any) => {
  const layer = e.target;
  layer.setStyle({
    weight: 3,
    color: '#666',
    dashArray: '',
    fillOpacity: 0.7
  });
  layer.bringToFront();};

const resetHighlight = (e: any) => {
  // Reset style logic will be handled by the style function
  e.target.setStyle({
    weight: 1,
    color: 'white',
    dashArray: '3',
    fillOpacity: 0.7
  });};

const onEachFeature = (feature: any, layer: any, consumptionData: Record<string, RegionData>) => {
  const regionId = feature.properties.id;
  const regionData = consumptionData[regionId];
  
  layer.on({
    mouseover: highlightFeature,
    mouseout: resetHighlight,
  });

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
  }
};

interface OilConsumptionMapProps {
  data: {
    regionalData: RegionData[];
  };
}

export default function OilConsumptionMap({ data }: OilConsumptionMapProps) {
  const [mounted, setMounted] = useState(false);
  
  // Convert regional data to a map for easier lookup
  const consumptionData = data.regionalData.reduce((acc: Record<string, RegionData>, region) => {
    // Map region names to state codes (this is a simplified mapping)
    const regionMap: Record<string, string> = {
      'North': 'UP',
      'South': 'TN',
      'East': 'WB',
      'West': 'MH',
      'Gujarat': 'GJ'
    };
    
    const stateCode = regionMap[region.region];
    if (stateCode) {
      acc[stateCode] = region;
    }
    return acc;
  }, {});

  // Set mounted to true after component mounts (client-side only)
  useEffect(() => {
    setMounted(true);
  }, []);

  // Don't render the map during SSR
  if (typeof window === 'undefined' || !mounted) {
    return (
      <div className="h-[600px] bg-gray-100 rounded-lg flex items-center justify-center">
        <p className="text-gray-500">Loading map...</p>
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <MapContainer 
        center={[20.5937, 78.9629]} 
        zoom={5} 
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
        scrollWheelZoom={true}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        
        <GeoJSON
          data={indiaGeoJSON as any}
          style={(feature) => style(feature, consumptionData)}
          onEachFeature={(feature, layer) => onEachFeature(feature, layer, consumptionData)}
        />
        
        {/* Legend */}
        <div className="absolute bottom-4 right-4 bg-white p-4 rounded-lg shadow-lg z-[1000]">
          <h4 className="font-bold mb-2">Consumption (Liters)</h4>
          <div className="space-y-1">
            {[
              { range: '> 350k', color: '#800026' },
              { range: '300k - 350k', color: '#BD0026' },
              { range: '250k - 300k', color: '#E31A1C' },
              { range: '200k - 250k', color: '#FC4E2A' },
              { range: '150k - 200k', color: '#FD8D3C' },
              { range: '100k - 150k', color: '#FEB24C' },
              { range: '50k - 100k', color: '#FED976' },
              { range: '< 50k', color: '#FFEDA0' },
              { range: 'No data', color: '#CCCCCC' },
            ].map((item) => (
              <div key={item.range} className="flex items-center">
                <div 
                  className="w-4 h-4 mr-2" 
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm">{item.range}</span>
              </div>
            ))}
          </div>
        </div>
      </MapContainer>
    </div>
  );
}
