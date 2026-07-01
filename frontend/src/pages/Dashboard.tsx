import Sidebar from "../components/Sidebar";
import StatCard from "../components/StatCard";

import { useEffect, useState } from "react";
import api from "../api/api";

import {
  Box,
  Grid,
  Typography,
  Paper,
  Toolbar,
} from "@mui/material";

interface Property {
  id: number;
  name: string;
  address: string;
  status: string;
}

function Dashboard() {
  const [properties, setProperties] = useState<Property[]>([]);

  useEffect(() => {
    api
      .get("/properties/")
      .then((response) => {
        setProperties(response.data);
      })
      .catch((error) => {
        console.error(error);
      });
  }, []);

  return (
    <Box sx={{ display: "flex" }}>
      <Sidebar />

      <Box component="main" sx={{ flexGrow: 1, p: 4 }}>
        <Toolbar />

        <Typography variant="h3" fontWeight="bold" mb={4}>
          Dashboard
        </Typography>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 3 }}>
            <StatCard
              title="Properties"
              value={properties.length}
              color="#1976d2"
            />
          </Grid>

          <Grid size={{ xs: 12, md: 3 }}>
            <StatCard
              title="Zones"
              value={1}
              color="#2e7d32"
            />
          </Grid>

          <Grid size={{ xs: 12, md: 3 }}>
            <StatCard
              title="Vehicles"
              value={0}
              color="#ed6c02"
            />
          </Grid>

          <Grid size={{ xs: 12, md: 3 }}>
            <StatCard
              title="Alerts"
              value={0}
              color="#d32f2f"
            />
          </Grid>
        </Grid>

        <Typography variant="h4" mt={5} mb={3}>
          Recent Properties
        </Typography>

        {properties.map((property) => (
          <Paper
            key={property.id}
            elevation={3}
            sx={{
              p: 3,
              mb: 2,
              borderRadius: 3,
            }}
          >
            <Typography variant="h6">
              {property.name}
            </Typography>

            <Typography sx={{ mt: 1 }}>
              📍 {property.address}
            </Typography>

            <Typography
              sx={{
                mt: 1,
                color: "green",
                fontWeight: "bold",
              }}
            >
              {property.status}
            </Typography>
          </Paper>
        ))}
      </Box>
    </Box>
  );
}

export default Dashboard;