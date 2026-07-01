import { useState } from "react";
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
} from "@mui/material";

function AddProperty() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [status, setStatus] = useState("ACTIVE");

  const saveProperty = async () => {
    console.log("Sending Data:", {
      name,
      address,
      latitude,
      longitude,
      status,
    });

    try {
      const response = await api.post("/properties/", {
        name,
        address,
        latitude: Number(latitude),
        longitude: Number(longitude),
        status,
      });

      console.log("Success:", response.data);

      alert("Property Added Successfully");
      navigate("/properties");
    } catch (error: any) {
      console.error(error);

      if (error.response) {
        console.log(error.response.data);
      }

      alert("Failed to Add Property");
    }
  };

  return (
    <Box sx={{ display: "flex" }}>
      <Sidebar />

      <Box component="main" sx={{ flexGrow: 1, p: 4 }}>
        <Toolbar />

        <Typography variant="h3" fontWeight="bold" mb={4}>
          Add Property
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
            fullWidth
            label="Property Name"
            margin="normal"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <TextField
            fullWidth
            label="Address"
            margin="normal"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />

          <TextField
            fullWidth
            label="Latitude"
            margin="normal"
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
          />

          <TextField
            fullWidth
            label="Longitude"
            margin="normal"
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
          />

          <TextField
            fullWidth
            label="Status"
            margin="normal"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          />

          <Box mt={3}>
            <Button
              variant="contained"
              onClick={saveProperty}
            >
              Save Property
            </Button>

            <Button
              sx={{ ml: 2 }}
              variant="outlined"
              onClick={() => navigate("/properties")}
            >
              Cancel
            </Button>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}

export default AddProperty;