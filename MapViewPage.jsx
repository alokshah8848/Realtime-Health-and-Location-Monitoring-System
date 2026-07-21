import React, { useEffect, useState, useRef } from "react";
import { ref, onValue } from "firebase/database";
import { database } from "./firebase";
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle, Tooltip } from "react-leaflet";
import L from "leaflet";
import { Box, Paper, Typography, Divider, CircularProgress, Alert, Slide, Fade, IconButton, Stack } from "@mui/material";
import { Add, Remove, Favorite, Thermostat, Speed, Height } from "@mui/icons-material";

// Custom Marker Icons
const userIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  iconSize: [25, 41], iconAnchor: [12, 41]
});

const medicalIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/2966/2966327.png",
  iconSize: [30, 30]
});

const servicePoints = [
  { id: 1, name: "HEALTH POST", pos: [27.7123, 85.3235], color: "#ff1744" },
  { id: 2, name: "POLICE STATION", pos: [27.7100, 85.3160], color: "#2979ff" },
];

function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3; 
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)));
}

function MapController({ center }) {
  const map = useMap();
  const hasCentered = useRef(false);
  useEffect(() => {
    if (center[0] !== 27.7105 && !hasCentered.current) {
      map.flyTo(center, 18, { animate: true });
      hasCentered.current = true;
    }
  }, [center, map]);
  return null;
}

function ZoomButtons() {
  const map = useMap();
  return (
    <Paper sx={{ 
      position: 'absolute', bottom: 30, right: 30, zIndex: 1000, 
      borderRadius: '16px', bgcolor: 'rgba(255,255,255,0.9)', 
      backdropFilter: 'blur(10px)', display: 'flex', flexDirection: 'column', p: 0.5 
    }}>
      <IconButton onClick={() => map.zoomIn()} color="primary"><Add /></IconButton>
      <Divider sx={{ mx: 1 }} />
      <IconButton onClick={() => map.zoomOut()} color="primary"><Remove /></IconButton>
    </Paper>
  );
}

export default function MapViewPage() {
  const [climbers, setClimbers] = useState({});
  const [loading, setLoading] = useState(true);
  const [isAlert, setIsAlert] = useState(false);

  useEffect(() => {
    // Reference to the 'climbers' node in Realtime Database
    const climbersRef = ref(database, "climbers");
    
    // Listening for live updates
    const unsubscribe = onValue(climbersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setClimbers(data);
        const c1 = data.climber_1;
        
        // Geofence Check
        if (c1?.location && c1?.homeLocation) {
          const d = getDistance(c1.location.lat, c1.location.lng, c1.homeLocation.lat, c1.homeLocation.lng);
          setIsAlert(d > 100); // Alert if more than 100m away
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const climber1 = climbers.climber_1;
  const pos = climber1?.location ? [climber1.location.lat, climber1.location.lng] : [27.7105, 85.3488];

  const isAbnormal = (type, val) => {
    if (!val) return false;
    if (type === 'hr') return val < 60 || val > 100;
    if (type === 'temp') return val < 36.1 || val > 37.5;
    if (type === 'spo2') return val < 94;
    return false;
  };

  if (loading) return <Box sx={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center' }}><CircularProgress /></Box>;

  return (
    <Box sx={{ height: "100vh", width: "100%", position: 'relative', bgcolor: "#fdf8f2" }}>
      
      {/* 1. PORTRAIT CLIMBER PANEL */}
      <Fade in={true}>
        <Paper sx={{ 
          position: 'absolute', top: 90, left: 20, zIndex: 1000, 
          width: 155, p: 2, borderRadius: "24px", 
          background: isAlert ? "rgba(198, 40, 40, 0.96)" : "rgba(255, 255, 255, 0.85)",
          color: isAlert ? "white" : "#4a3728", backdropFilter: 'blur(10px)',
          boxShadow: "0 12px 40px rgba(0,0,0,0.12)", border: '1px solid rgba(255,255,255,0.3)'
        }}>
          <Typography variant="overline" fontWeight="900" sx={{ letterSpacing: 1, opacity: 0.8, fontSize: '0.6rem' }}>
            {isAlert ? "⚠️ BREACH" : "✓ SECURE"}
          </Typography>
          
          <Divider sx={{ my: 0.5, opacity: 0.2 }} />

          <Box mb={1.5}>
            <Typography variant="caption" fontWeight="800" sx={{ opacity: 0.6, fontSize: '0.55rem', display: 'block' }}>
              RANGES: 60-100 / 37° / 95%+
            </Typography>
          </Box>

          <Typography variant="subtitle2" fontWeight="900" sx={{ mb: 1.5, textAlign: 'center' }}>
            {climber1?.name || "PILOT"}
          </Typography>
          
          <Stack spacing={2}>
            {/* Heart Rate */}
            <Box textAlign="center">
              <Favorite fontSize="inherit" sx={{ color: isAbnormal('hr', climber1?.health?.heartRate) ? '#ff5252' : 'inherit', fontSize: '0.9rem' }}/>
              <Typography variant="h5" fontWeight="900" sx={{ 
                lineHeight: 1, 
                color: isAbnormal('hr', climber1?.health?.heartRate) ? '#ff1744' : 'inherit',
                textShadow: isAbnormal('hr', climber1?.health?.heartRate) ? '0 0 8px rgba(255,23,68,0.5)' : 'none'
              }}>
                {climber1?.health?.heartRate || "--"}
              </Typography>
              <Typography variant="caption" fontWeight="700" sx={{ fontSize: '0.55rem', opacity: 0.7 }}>BPM</Typography>
            </Box>

            {/* Temperature */}
            <Box textAlign="center">
              <Thermostat fontSize="inherit" sx={{ color: isAbnormal('temp', climber1?.health?.bodyTemp) ? '#ff5252' : 'inherit', fontSize: '0.9rem' }}/>
              <Typography variant="h5" fontWeight="900" sx={{ 
                lineHeight: 1,
                color: isAbnormal('temp', climber1?.health?.bodyTemp) ? '#ff1744' : 'inherit'
              }}>
                {climber1?.health?.bodyTemp || "--"}°
              </Typography>
              <Typography variant="caption" fontWeight="700" sx={{ fontSize: '0.55rem', opacity: 0.7 }}>TEMP</Typography>
            </Box>

            {/* SpO2 */}
            <Box textAlign="center">
              <Speed fontSize="inherit" sx={{ color: isAbnormal('spo2', climber1?.health?.SpO2) ? '#ff5252' : 'inherit', fontSize: '0.9rem' }}/>
              <Typography variant="h5" fontWeight="900" sx={{ 
                lineHeight: 1,
                color: isAbnormal('spo2', climber1?.health?.SpO2) ? '#ff1744' : 'inherit'
              }}>
                {climber1?.health?.SpO2 || "--"}%
              </Typography>
              <Typography variant="caption" fontWeight="700" sx={{ fontSize: '0.55rem', opacity: 0.7 }}>SPO2</Typography>
            </Box>

            <Divider sx={{ my: 0.5, opacity: 0.2 }} />

            {/* Altitude pulled from location node */}
            <Box textAlign="center">
              <Height fontSize="inherit" sx={{ fontSize: '0.9rem', color: isAlert ? 'white' : '#795548' }}/>
              <Typography variant="h5" fontWeight="900" sx={{ lineHeight: 1 }}>
                {climber1?.location?.altitude || climber1?.location?.alt || "0"}
              </Typography>
              <Typography variant="caption" fontWeight="700" sx={{ fontSize: '0.55rem', opacity: 0.7 }}>ALTITUDE (M)</Typography>
            </Box>
          </Stack>
        </Paper>
      </Fade>

      {/* 2. BREACH ALERT SLIDE */}
      <Slide direction="down" in={isAlert}>
        <Alert severity="error" variant="filled" sx={{ position: 'absolute', top: 85, left: '50%', transform: 'translateX(-50%)', zIndex: 2000, borderRadius: '50px', fontWeight: '900' }}>
          🚨 GEOFENCE BREACH
        </Alert>
      </Slide>

      <MapContainer center={pos} zoom={18} style={{ height: "100%", width: "100%" }} zoomControl={false}>
        <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager_labels_under/{z}/{x}/{y}{r}.png" maxZoom={20} />
        <MapController center={pos} />
        <ZoomButtons />
        
        {/* Service Markers */}
        {servicePoints.map(p => (
          <React.Fragment key={p.id}>
            <Circle center={p.pos} radius={60} pathOptions={{ color: p.color, fillColor: p.color, fillOpacity: 0.2 }} />
            <Marker position={p.pos} icon={medicalIcon}>
              <Tooltip permanent direction="top" opacity={0.9}><Typography variant="caption" fontWeight="900" sx={{color: p.color}}>{p.name}</Typography></Tooltip>
            </Marker>
          </React.Fragment>
        ))}

        {climber1?.homeLocation && (
          <Circle center={[climber1.homeLocation.lat, climber1.homeLocation.lng]} radius={100} pathOptions={{ color: '#4a3728', weight: 2, dashArray: '10, 10', fillOpacity: 0.05 }} />
        )}

        <Marker position={pos} icon={userIcon}>
          <Popup closeButton={false} offset={[0, -35]}>
            <Typography variant="subtitle2" fontWeight="900">{climber1?.name}</Typography>
          </Popup>
        </Marker>
      </MapContainer>
    </Box>
  );
}