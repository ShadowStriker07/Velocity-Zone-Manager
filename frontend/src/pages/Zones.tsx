import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import api from "../api/api";
import { useNavigate } from "react-router-dom";

import {
  Box,
  Toolbar,
  Typography,
  Button,
  Card,
  CardContent,
  Chip,
} from "@mui/material";

interface Zone {
  id: number;
  name: string;
  zone_type: string;
  speed_limit: number;
  status: string;
  property_id: number;
}

function Zones() {
  const navigate = useNavigate();

  const [zones, setZones] = useState<Zone[]>([]);

  useEffect(() => {
    fetchZones();
  }, []);

  const fetchZones = async () => {
    try {
      const response = await api.get("/zones/");
      setZones(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const deleteZone = async (id: number) => {
    const confirmDelete = window.confirm(
      "Delete this Zone?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/zones/${id}`);

      alert("Zone Deleted Successfully");

      setZones((prev) =>
        prev.filter((zone) => zone.id !== id)
      );
    } catch (error) {
      console.error(error);
      alert("Failed to Delete Zone");
    }
  };

  return (
    <Box sx={{ display: "flex" }}>
      <Sidebar />

      <Box component="main" sx={{ flexGrow: 1, p: 4 }}>
        <Toolbar />

        <Typography
          variant="h2"
          textAlign="center"
          fontWeight="bold"
        >
          Zones
        </Typography>

        <Box textAlign="center" my={3}>
          <Button
            variant="contained"
            onClick={() => navigate("/add-zone")}
          >
            + ADD ZONE
          </Button>
        </Box>

        {zones.map((zone) => (
          <Card
            key={zone.id}
            sx={{
              mb: 3,
              p: 2,
              borderRadius: 3,
            }}
          >
            <CardContent>

              <Typography variant="h4">
                {zone.name}
              </Typography>

              <Typography mt={1}>
                Type : {zone.zone_type}
              </Typography>

              <Typography>
                Speed Limit : {zone.speed_limit}
              </Typography>

              <Box mt={2}>
                <Chip
                  label={zone.status}
                  color="success"
                />
              </Box>

              <Box mt={3}>
                <Button
                  variant="contained"
                  sx={{ mr: 2 }}
                  onClick={() => navigate(`/edit-zone/${zone.id}`)}
                >
                  Edit
                </Button>

                <Button
                  color="error"
                  variant="contained"
                  onClick={() =>
                    deleteZone(zone.id)
                  }
                >
                  Delete
                </Button>
              </Box>

            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
}

export default Zones;