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

function EditProperty() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    api.get("/properties/")
      .then((response) => {
        const property = response.data.find(
          (p: any) => p.id === Number(id)
        );

        if (property) {
          setName(property.name);
          setAddress(property.address);
          setLatitude(property.latitude.toString());
          setLongitude(property.longitude.toString());
          setStatus(property.status);
        }
      });
  }, [id]);

  const updateProperty = async () => {
    try {
      await api.put(`/properties/${id}`, {
        name,
        address,
        latitude: Number(latitude),
        longitude: Number(longitude),
        status,
      });

      alert("Property Updated Successfully");
      navigate("/properties");
    } catch (error) {
      console.error(error);
      alert("Failed to Update Property");
    }
  };

  return (
    <Box sx={{ display: "flex" }}>
      <Sidebar />

      <Box component="main" sx={{ flexGrow: 1, p: 4 }}>
        <Toolbar />

        <Typography variant="h3" mb={4}>
          Edit Property
        </Typography>

        <Paper sx={{ p: 4, maxWidth: 700 }}>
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
              onClick={updateProperty}
            >
              Update Property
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

export default EditProperty;