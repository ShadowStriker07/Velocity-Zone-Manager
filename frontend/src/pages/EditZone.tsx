import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import api from "../api/api";
import { useNavigate, useParams } from "react-router-dom";

import {
  Box,
  Toolbar,
  Typography,
  TextField,
  Button,
  Paper,
} from "@mui/material";

function EditZone() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [zoneType, setZoneType] = useState("");
  const [speedLimit, setSpeedLimit] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    fetchZone();
  }, []);

  const fetchZone = async () => {
    try {
      const response = await api.get(`/zones/${id}`);

      setName(response.data.name);
      setZoneType(response.data.zone_type);
      setSpeedLimit(response.data.speed_limit.toString());
      setStatus(response.data.status);
    } catch (error) {
      console.error(error);
    }
  };

  const updateZone = async () => {
    try {
      await api.put(`/zones/${id}`, {
        name,
        zone_type: zoneType,
        speed_limit: Number(speedLimit),
        status,
      });

      alert("Zone Updated Successfully");
      navigate("/zones");
    } catch (error) {
      console.error(error);
      alert("Failed to Update Zone");
    }
  };

  return (
    <Box sx={{ display: "flex" }}>
      <Sidebar />

      <Box component="main" sx={{ flexGrow: 1, p: 4 }}>
        <Toolbar />

        <Typography variant="h3" fontWeight="bold" mb={4}>
          Edit Zone
        </Typography>

        <Paper elevation={4} sx={{ p: 4, maxWidth: 700, borderRadius: 3 }}>

          <TextField
            fullWidth
            label="Zone Name"
            margin="normal"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <TextField
            fullWidth
            label="Zone Type"
            margin="normal"
            value={zoneType}
            onChange={(e) => setZoneType(e.target.value)}
          />

          <TextField
            fullWidth
            label="Speed Limit"
            margin="normal"
            value={speedLimit}
            onChange={(e) => setSpeedLimit(e.target.value)}
          />

          <TextField
            fullWidth
            label="Status"
            margin="normal"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          />

          <Box mt={3}>
            <Button variant="contained" onClick={updateZone}>
              Update Zone
            </Button>

            <Button
              sx={{ ml: 2 }}
              variant="outlined"
              onClick={() => navigate("/zones")}
            >
              Cancel
            </Button>
          </Box>

        </Paper>
      </Box>
    </Box>
  );
}

export default EditZone;