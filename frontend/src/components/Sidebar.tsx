import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Box,
} from "@mui/material";

import DashboardIcon from "@mui/icons-material/Dashboard";
import BusinessIcon from "@mui/icons-material/Business";
import MapIcon from "@mui/icons-material/Map";
import PlaceIcon from "@mui/icons-material/Place";
import LogoutIcon from "@mui/icons-material/Logout";

import { useNavigate } from "react-router-dom";

const drawerWidth = 240;

function Sidebar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: drawerWidth,
          bgcolor: "#0f172a",
          color: "white",
        },
      }}
    >
      <Toolbar>
        <Typography variant="h6" fontWeight="bold">
          🚀 Velocity Zone
        </Typography>
      </Toolbar>

      <Box sx={{ overflow: "auto" }}>
        <List>

          <ListItemButton onClick={() => navigate("/dashboard")}>
            <ListItemIcon sx={{ color: "white" }}>
              <DashboardIcon />
            </ListItemIcon>
            <ListItemText primary="Dashboard" />
          </ListItemButton>

          <ListItemButton onClick={() => navigate("/properties")}>
            <ListItemIcon sx={{ color: "white" }}>
              <BusinessIcon />
            </ListItemIcon>
            <ListItemText primary="Properties" />
          </ListItemButton>

          <ListItemButton onClick={() => navigate("/zones")}>
            <ListItemIcon sx={{ color: "white" }}>
              <PlaceIcon />
            </ListItemIcon>
            <ListItemText primary="Zones" />
          </ListItemButton>

          <ListItemButton onClick={() => navigate("/map")}>
            <ListItemIcon sx={{ color: "white" }}>
              <MapIcon />
            </ListItemIcon>
            <ListItemText primary="Map" />
          </ListItemButton>

          <ListItemButton onClick={logout}>
            <ListItemIcon sx={{ color: "white" }}>
              <LogoutIcon />
            </ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItemButton>

        </List>
      </Box>
    </Drawer>
  );
}

export default Sidebar;