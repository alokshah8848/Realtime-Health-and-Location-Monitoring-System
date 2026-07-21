import { Link, useLocation } from "react-router-dom";
import { AppBar, Toolbar, Button, Box, Typography } from "@mui/material";
import { Sensors, Map, Visibility, SignalCellularAlt } from "@mui/icons-material";

export default function NavBar() {
  const location = useLocation();

  const navItems = [
    { label: "Broadcast", path: "/", icon: <Sensors /> },
    { label: "Map View", path: "/map", icon: <Map /> },
    { label: "Helpline", path: "/listener", icon: <Visibility /> },
  ];

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        // Light Blue Glassmorphism to match BroadcastPage background
        background: "rgba(240, 244, 248, 0.8)", 
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(30, 58, 138, 0.1)", 
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar sx={{ minHeight: 75, px: { xs: 2, md: 4 } }}>
        {/* LOGO SECTION */}
        <Box
          display="flex"
          alignItems="center"
          flexGrow={1}
          sx={{ color: "#1e3a8a" }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 42,
              height: 42,
              borderRadius: "14px",
              background: "linear-gradient(135deg, #2563eb 0%, #1e3a8a 100%)",
              color: "white",
              mr: 2,
              boxShadow: "0 4px 12px rgba(37, 99, 235, 0.2)",
            }}
          >
            <SignalCellularAlt fontSize="small" />
          </Box>
          <Typography
            variant="h6"
            fontWeight="900"
            sx={{
              letterSpacing: 0.5,
              fontSize: "0.95rem",
              display: { xs: "none", md: "block" },
              color: "#1e3a8a",
              textTransform: "uppercase"
            }}
          >
            Hikers Health & Location Monitoring System
          </Typography>
        </Box>

        {/* NAVIGATION LINKS */}
        <Box
          display="flex"
          gap={1}
          sx={{
            bgcolor: "rgba(30, 58, 138, 0.05)",
            p: 0.6,
            borderRadius: "20px",
            border: "1px solid rgba(30, 58, 138, 0.08)",
          }}
        >
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Button
                key={item.path}
                component={Link}
                to={item.path}
                startIcon={item.icon}
                disableRipple
                sx={{
                  borderRadius: "14px",
                  px: 2.5,
                  py: 1,
                  textTransform: "none",
                  fontSize: "0.85rem",
                  fontWeight: isActive ? "800" : "600",
                  color: isActive ? "white" : "#475569",
                  bgcolor: isActive ? "#2563eb" : "transparent",
                  boxShadow: isActive ? "0 4px 15px rgba(37, 99, 235, 0.25)" : "none",
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  "&:hover": {
                    bgcolor: isActive ? "#1e40af" : "rgba(30, 58, 138, 0.08)",
                    color: isActive ? "white" : "#1e3a8a",
                    transform: isActive ? "none" : "translateY(-1px)",
                  },
                }}
              >
                {item.label}
              </Button>
            );
          })}
        </Box>
      </Toolbar>
    </AppBar>
  );
}