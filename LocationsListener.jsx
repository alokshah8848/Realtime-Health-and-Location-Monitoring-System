import React, { useEffect, useState } from "react"; // Removed useMemo, useRef
import { ref, onValue } from "firebase/database";
import { database } from "./firebase";
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, Tooltip } from "react-leaflet"; // Removed useMap
import L from "leaflet";
import { Box, Paper, Typography, Divider, Stack } from "@mui/material";

// CSS for the "Pulse" effect
const pulseStyle = `
  @keyframes leaf-pulse {
    0% { transform: scale(0.1); opacity: 1; }
    70% { transform: scale(1); opacity: 0.2; }
    100% { transform: scale(1.2); opacity: 0; }
  }
  .pulse-icon {
    border-radius: 50%;
    box-shadow: 0 0 0 rgba(255, 255, 255, 0.4);
    animation: leaf-pulse 2s infinite;
  }
`;

const icons = {
  hiker: new L.Icon({ iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png", iconSize: [35, 35], iconAnchor: [17, 35] }),
  medical: new L.Icon({ iconUrl: "https://cdn-icons-png.flaticon.com/512/2966/2966327.png", iconSize: [32, 32] }),
  police: new L.Icon({ iconUrl: "https://cdn-icons-png.flaticon.com/512/2563/2563388.png", iconSize: [32, 32] }),
  lodging: new L.Icon({ iconUrl: "https://cdn-icons-png.flaticon.com/512/2318/2318117.png", iconSize: [32, 32] }),
  food: new L.Icon({ iconUrl: "https://cdn-icons-png.flaticon.com/512/1046/1046788.png", iconSize: [32, 32] }),
};

const servicePoints = [
  { id: 1, name: "HEALTH POST", type: "medical", pos: [27.7123, 85.3235], color: "#ff1744" },
  { id: 2, name: "POLICE STATION", type: "police", pos: [27.7100, 85.3160], color: "#2979ff" },
  { id: 3, name: "SAFE LODGE", type: "lodging", pos: [27.7145, 85.3110], color: "#00e676" },
  { id: 4, name: "FOOD & WATER", type: "food", pos: [27.7160, 85.3150], color: "#ff9100" },
];

export default function MapViewPage() {
  const [climbers, setClimbers] = useState({});
  const [paths, setPaths] = useState({});

  useEffect(() => {
    const climbersRef = ref(database, "climbers");
    // Changed to an arrow function for cleaner state updates
    return onValue(climbersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setClimbers(data);
        Object.keys(data).forEach(id => {
          const pos = [data[id].location.lat, data[id].location.lng];
          setPaths(prev => ({ 
            ...prev, 
            [id]: prev[id] ? [...prev[id], pos].slice(-50) : [pos] 
          }));
        });
      }
    });
  }, []);

  return (
    <Box sx={{ height: "100vh", width: "100%" }}>
      <style>{pulseStyle}</style>
      <MapContainer center={[27.7105, 85.3488]} zoom={15} style={{ height: "100%" }}>
        <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />

        {/* Highlighted Service Points */}
        {servicePoints.map(point => (
          <React.Fragment key={point.id}>
            <Circle 
              center={point.pos} 
              radius={80} 
              pathOptions={{ color: point.color, fillColor: point.color, fillOpacity: 0.2, weight: 1 }} 
            />
            <Circle 
              center={point.pos} 
              radius={150} 
              pathOptions={{ color: point.color, fillColor: 'transparent', weight: 1, dashArray: '5, 10' }} 
            />
            
            <Marker position={point.pos} icon={icons[point.type]}>
              <Tooltip permanent direction="top" offset={[0, -20]} opacity={0.9}>
                <Typography variant="caption" fontWeight="900" sx={{ color: point.color }}>
                  {point.name}
                </Typography>
              </Tooltip>
              <Popup>
                <Typography variant="subtitle2" fontWeight="900">{point.name}</Typography>
                <Divider />
                <Typography variant="caption">Emergency services available 24/7.</Typography>
              </Popup>
            </Marker>
          </React.Fragment>
        ))}

        {/* Hiker Markers */}
        {Object.keys(climbers).map(id => (
          <React.Fragment key={id}>
            <Polyline positions={paths[id] || []} color="#4a3728" weight={3} dashArray="5, 10" />
            <Marker position={[climbers[id].location.lat, climbers[id].location.lng]} icon={icons.hiker}>
              <Popup>
                <Typography variant="subtitle1" fontWeight="800">{climbers[id].name}</Typography>
                <Typography variant="body2">HR: {climbers[id].health?.heartRate} BPM</Typography>
              </Popup>
            </Marker>
          </React.Fragment>
        ))}
      </MapContainer>

      {/* Modern Overlay Legend */}
      <Paper sx={{ position: 'absolute', bottom: 30, left: 30, zIndex: 1000, p: 2, borderRadius: 3, background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(5px)' }}>
        <Typography variant="caption" fontWeight="900" color="#4a3728" sx={{ mb: 1, display: 'block' }}>MAP LEGEND</Typography>
        <Stack direction="row" spacing={2}>
           <Box display="flex" alignItems="center" gap={0.5}><Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#ff1744'}} /> <Typography variant="caption">Medical</Typography></Box>
           <Box display="flex" alignItems="center" gap={0.5}><Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#2979ff'}} /> <Typography variant="caption">Police</Typography></Box>
           <Box display="flex" alignItems="center" gap={0.5}><Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#00e676'}} /> <Typography variant="caption">Lodging</Typography></Box>
        </Stack>
      </Paper>
    </Box>
  );
}