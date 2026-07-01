import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import api from "../api/api";
import { useNavigate } from "react-router-dom";

import {
  Box,
  Toolbar,
  Typography,
  TextField,
  Button,
  Paper,
  MenuItem,
} from "@mui/material";

function AddZone() {
  const navigate = useNavigate();

  const [properties, setProperties] = useState<any[]>([]);
  const [propertyId, setPropertyId] = useState("");

  const [name, setName] = useState("");
  const [zoneType, setZoneType] = useState("WAREHOUSE");
  const [speedLimit, setSpeedLimit] = useState(10);
  const [status, setStatus] = useState("ACTIVE");

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      const res = await api.get("/properties/");
      setProperties(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const saveZone = async () => {
    try {
      await api.post("/zones/", {
        property_id: Number(propertyId),
        name,
        zone_type: zoneType,
        speed_limit: speedLimit,
        polygon: [],
        status,
      });

      alert("Zone Added Successfully");
      navigate("/zones");
    } catch (err) {
      console.error(err);
      alert("Failed to Add Zone");
    }
  };

  return (
    <Box sx={{ display: "flex" }}>
      <Sidebar />

      <Box component="main" sx={{ flexGrow: 1, p: 4 }}>
        <Toolbar />

        <Typography variant="h3" fontWeight="bold" mb={4}>
          Add Zone
        </Typography>

        <Paper
          elevation={4}
          sx={{
            p: 4,
            maxWidth: 700,
            borderRadius: 3,
          }}
        >
          <TextField
            select
            fullWidth
            label="Property"
            margin="normal"
            value={propertyId}
            onChange={(e) => setPropertyId(e.target.value)}
          >
            {properties.map((property) => (
              <MenuItem key={property.id} value={property.id}>
                {property.name}
              </MenuItem>
            ))}
          </TextField>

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
            type="number"
            label="Speed Limit"
            margin="normal"
            value={speedLimit}
            onChange={(e) => setSpeedLimit(Number(e.target.value))}
          />

          <TextField
            fullWidth
            label="Status"
            margin="normal"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          />

          <Box mt={3}>
            <Button variant="contained" onClick={saveZone}>
              Save Zone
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

export default AddZone;