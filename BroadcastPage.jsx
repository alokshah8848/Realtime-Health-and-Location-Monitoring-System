import React, { useState, useRef } from "react";
import { ref, set } from "firebase/database";
import { signInAnonymously } from "firebase/auth";
import { database, auth } from "./firebase";
import { 
  Button, TextField, Box, Typography, Card, CardContent, 
  Switch, FormControlLabel, Fade, InputAdornment, Stack
} from "@mui/material";
import { Favorite, Thermostat, Speed, Person, Sensors, InfoOutlined } from "@mui/icons-material";
import { MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export default function BroadcastPage() {
  const [userName, setUserName] = useState("SAGAR");
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [simulateMovement, setSimulateMovement] = useState(true);
  const [coords, setCoords] = useState({ lat: 27.7105, lng: 85.3488 });

  const simulationIntervalRef = useRef(null);

  const syncToRTDB = async (data, name) => {
    const climberRef = ref(database, `climbers/climber_1`);
    try {
      await set(climberRef, {
        name: name.toUpperCase(),
        location: { lat: data.lat, lng: data.lng, altitude: 1350 },
        health: { 
          heartRate: Math.round(70 + Math.random() * 15), 
          SpO2: 98, 
          bodyTemp: (36.4 + Math.random() * 0.5).toFixed(1)
        },
        status: { fall: false, geofenceActive: true },
        homeLocation: { lat: 27.7105, lng: 85.3488 },
        lastUpdated: Date.now()
      });
    } catch (err) { console.error(err); }
  };

  const toggleBroadcast = async () => {
    if (isBroadcasting) {
      clearInterval(simulationIntervalRef.current);
      setIsBroadcasting(false);
      return;
    }

    try {
      await signInAnonymously(auth);
      const currentName = userName;
      if (simulateMovement) {
        simulationIntervalRef.current = setInterval(() => {
          setCoords(prev => {
            const next = { 
              lat: prev.lat + (Math.random() - 0.5) * 0.0006, 
              lng: prev.lng + (Math.random() - 0.5) * 0.0006,
            };
            syncToRTDB(next, currentName);
            return next;
          });
        }, 3000);
      }
      setIsBroadcasting(true);
    } catch (err) { console.error(err); }
  };

  return (
    <Box sx={{ position: "relative", height: "100vh", bgcolor: "#f0f4f8", overflow: "hidden" }}>
      {/* Background Map - Voyager light style */}
      <Box sx={{ position: "absolute", inset: 0, zIndex: 0 }}>
        <MapContainer center={[coords.lat, coords.lng]} zoom={15} style={{ height: "100%" }} zoomControl={false}>
          <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager_nolabels/{z}/{x}/{y}{r}.png" />
        </MapContainer>
      </Box>
      
      {/* Light Blue Overlay */}
      <Box sx={{ position: "absolute", inset: 0, zIndex: 1, background: "rgba(240, 244, 248, 0.5)", backdropFilter: "blur(4px)" }} />

      <Fade in={true} timeout={800}>
        <Box sx={{ position: "relative", zIndex: 2, height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Card sx={{ 
            maxWidth: 420, width: "90%", borderRadius: "32px", 
            boxShadow: "0 40px 80px rgba(30, 58, 138, 0.15)", border: "1px solid rgba(255,255,255,0.8)",
            background: "rgba(255, 255, 255, 0.9)", backdropFilter: "blur(20px)"
          }}>
            <CardContent sx={{ p: 4 }}>
              <Box textAlign="center" mb={3}>
                <Box sx={{ display: 'inline-flex', p: 1.5, borderRadius: '50%', bgcolor: '#1e3a8a', color: 'white', mb: 2 }}>
                  <Sensors fontSize="large" />
                </Box>
                <Typography variant="h5" fontWeight="900" color="#1e3a8a" letterSpacing={1}>USER REGISTRATION</Typography>
                <Typography variant="caption" color="text.secondary" fontWeight="700">NODE ID: UPLINK-ALPHA</Typography>
              </Box>
              
              <TextField 
                label="Hiker Identification" fullWidth variant="outlined"
                value={userName} onChange={(e) => setUserName(e.target.value)}
                InputProps={{
                    startAdornment: (
                      <InputAdornment position="start"><Person sx={{color: "#2563eb"}}/></InputAdornment>
                    ),
                  }}
                sx={{ 
                  mb: 3, 
                  '& .MuiOutlinedInput-root': { 
                    borderRadius: '16px',
                    '&.Mui-focused fieldset': { borderColor: '#2563eb' }
                  },
                  '& .MuiInputLabel-root.Mui-focused': { color: '#1e3a8a' }
                }}
              />

              {/* MEDICAL REFERENCE BOX - Blue Shades */}
              <Box sx={{ p: 2, borderRadius: "20px", bgcolor: "rgba(37, 99, 235, 0.05)", border: "1px dashed rgba(37, 99, 235, 0.3)", mb: 3 }}>
                <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
                  <InfoOutlined sx={{ fontSize: 16, color: "#1e3a8a" }} />
                  <Typography variant="caption" fontWeight="900" color="#1e3a8a">NORMAL HEALTH THRESHOLDS</Typography>
                </Stack>
                
                <Stack spacing={1.5}>
                   <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Favorite sx={{ fontSize: 16, color: "#ef5350" }} />
                        <Typography variant="body2" fontWeight="700" color="#334155">Heart Rate</Typography>
                      </Stack>
                      <Typography variant="body2" fontWeight="900" color="#1e3a8a">60 - 100 BPM</Typography>
                   </Box>
                   <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Thermostat sx={{ fontSize: 16, color: "#3b82f6" }} />
                        <Typography variant="body2" fontWeight="700" color="#334155">Body Temp</Typography>
                      </Stack>
                      <Typography variant="body2" fontWeight="900" color="#1e3a8a">36.1 - 37.2 °C</Typography>
                   </Box>
                   <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Speed sx={{ fontSize: 16, color: "#10b981" }} />
                        <Typography variant="body2" fontWeight="700" color="#334155">SpO2 Level</Typography>
                      </Stack>
                      <Typography variant="body2" fontWeight="900" color="#1e3a8a">95% - 100%</Typography>
                   </Box>
                </Stack>
              </Box>

              <FormControlLabel 
                control={
                    <Switch 
                        checked={simulateMovement} 
                        onChange={(e) => setSimulateMovement(e.target.checked)}
                        sx={{ 
                          '& .MuiSwitch-switchBase.Mui-checked': { color: "#2563eb" }, 
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: "#2563eb" } 
                        }}
                    />
                } 
                label={<Typography variant="body2" fontWeight="700" color="#475569">Simulate Real-Time Data</Typography>} 
                sx={{ mb: 3, display: 'flex', justifyContent: 'center' }}
              />

              <Button 
                fullWidth variant="contained" 
                onClick={toggleBroadcast}
                sx={{ 
                  height: 60, borderRadius: "18px", fontSize: "1rem", fontWeight: "900",
                  bgcolor: isBroadcasting ? "#dc2626" : "#2563eb", color: "white",
                  boxShadow: "0 8px 20px rgba(37, 99, 235, 0.25)",
                  transition: "all 0.3s ease", 
                  "&:hover": { 
                    transform: "translateY(-2px)", 
                    bgcolor: isBroadcasting ? "#b91c1c" : "#1e40af" 
                  }
                }}
              >
                {isBroadcasting ? "STOP BROADCASTING" : `START BROADCASTING`}
              </Button>
            </CardContent>
          </Card>
        </Box>
      </Fade>
    </Box>
  );
}