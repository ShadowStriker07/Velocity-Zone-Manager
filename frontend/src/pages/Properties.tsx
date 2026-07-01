import Sidebar from "../components/Sidebar";
import { useEffect, useState } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";

import {
  Box,
  Toolbar,
  Typography,
  Paper,
  Button,
  Chip,
} from "@mui/material";

interface Property {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  status: string;
}

function Properties() {
  const navigate = useNavigate();

  const [properties, setProperties] = useState<Property[]>([]);

  useEffect(() => {
    api
      .get("/properties/")
      .then((response) => {
        setProperties(response.data);
      })
      .catch(console.error);
  }, []);

  const deleteProperty = async (id: number) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this property?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/properties/${id}`);

      alert("Property Deleted Successfully");

      setProperties((prev) =>
        prev.filter((property) => property.id !== id)
      );
    } catch (error) {
      console.error(error);
      alert("Failed to Delete Property");
    }
  };

  return (
    <Box sx={{ display: "flex" }}>
      <Sidebar />

      <Box component="main" sx={{ flexGrow: 1, p: 4 }}>
        <Toolbar />

        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={4}
        >
          <Typography variant="h3" fontWeight="bold">
            Properties
          </Typography>

          <Button
            variant="contained"
            onClick={() => navigate("/add-property")}
          >
            + Add Property
          </Button>
        </Box>

        {properties.map((property) => (
          <Paper
            key={property.id}
            elevation={3}
            sx={{
              p: 3,
              mb: 3,
              borderRadius: 3,
            }}
          >
            <Typography variant="h5">
              {property.name}
            </Typography>

            <Typography sx={{ mt: 1 }}>
              📍 {property.address}
            </Typography>

            <Chip
              label={property.status}
              color="success"
              sx={{ mt: 2 }}
            />

            <Box mt={3}>
              <Button variant="outlined">
                View Zones
              </Button>

              <Button
                variant="contained"
                sx={{ ml: 2 }}
                onClick={() =>
                  navigate(`/edit-property/${property.id}`)
                }
              >
                Edit
              </Button>

              <Button
                color="error"
                variant="contained"
                sx={{ ml: 2 }}
                onClick={() => deleteProperty(property.id)}
              >
                Delete
              </Button>
            </Box>
          </Paper>
        ))}
      </Box>
    </Box>
  );
}

export default Properties;