
import { useEffect, useRef, useState, useCallback } from "react";
import Sidebar from "../components/Sidebar";
import api from "../api/api";
import SummaryDashboard from "../components/SummaryDashboard";

import {
  Box,
  Toolbar,
  Typography,
  Paper,
  Button,
  Snackbar,
  Alert,
  Stack,
  Chip,
} from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import OSM from "ol/source/OSM";
import VectorSource from "ol/source/Vector";
import VectorLayer from "ol/layer/Vector";
import Feature from "ol/Feature";
import Point from "ol/geom/Point";
import { Icon, Style, Fill, Stroke } from "ol/style";
import { fromLonLat } from "ol/proj";
import Draw from "ol/interaction/Draw";
import Modify from "ol/interaction/Modify";
import Select from "ol/interaction/Select";
import { defaults as defaultInteractions } from "ol/interaction";
import GeoJSON from "ol/format/GeoJSON";
import { AxiosError } from "axios";

// ─── Interfaces ─────────────────────────────────────────────
interface Property {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  status: string;
}

interface Zone {
  id: number;
  polygon: any | null;
  understaffed: boolean;
}

// ─── Snackbar state type ────────────────────────────────────
interface SnackbarState {
  open: boolean;
  message: string;
  severity: "success" | "error" | "warning" | "info";
}

function MapPage() {
  const mapRef = useRef<HTMLDivElement | null>(null);

  const vectorSourceRef = useRef(new VectorSource());
  const polygonSourceRef = useRef(new VectorSource());

  const drawRef = useRef<Draw | null>(null);
  const modifyRef = useRef<Modify | null>(null);
  const selectRef = useRef<Select | null>(null);

  const selectedFeatureRef = useRef<Feature | null>(null);

  const [selectedFeatureId, setSelectedFeatureId] = useState<number | null>(null);
  const [selectedUnderstaffed, setSelectedUnderstaffed] = useState<boolean>(false);

  const [summaryRefreshKey, setSummaryRefreshKey] = useState<number>(0);

  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: "",
    severity: "success",
  });

  const showSnackbar = (message: string, severity: SnackbarState["severity"] = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const closeSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  // Helper to extract a readable error message from Axios errors
  const getErrorMessage = (error: unknown): string => {
    if (error instanceof AxiosError) {
      return error.response?.data?.message || error.message || "Network error";
    }
    if (error instanceof Error) return error.message;
    return "An unexpected error occurred";
  };

  // Convert an OpenLayers Feature to a full GeoJSON Feature object (EPSG:4326)
  const featureToGeoJSON = (feature: Feature): any => {
    const writer = new GeoJSON();
    return writer.writeFeatureObject(feature, {
      featureProjection: "EPSG:3857",
      dataProjection: "EPSG:4326",
    });
  };

  // Save a new zone – backend expects a plain Polygon geometry, NOT a Feature
  const saveZone = async (geojsonFeature: any) => {
    const payload = {
      property_id: 1,
      name: "Zone 1",
      zone_type: "WAREHOUSE",
      speed_limit: 10,
      status: "ACTIVE",
      mower_count: 1,
      polygon: geojsonFeature.geometry, // only the geometry object
    };
    console.log("[saveZone] payload", payload);
    const response = await api.post("/zones/", payload);
    return response.data;
  };

  // Update an existing zone – again send geometry only
  const updateZone = async (id: number, geojsonFeature: any) => {
    const payload = {
      property_id: 1,
      name: "Zone 1",
      zone_type: "WAREHOUSE",
      speed_limit: 10,
      status: "ACTIVE",
      mower_count: 1,
      polygon: geojsonFeature.geometry,
    };
    console.log("[updateZone] payload", payload);
    await api.put(`/zones/${id}`, payload);
  };

  const deleteZone = async (id: number, feature: Feature) => {
    await api.delete(`/zones/${id}`);
    polygonSourceRef.current.removeFeature(feature);
    selectedFeatureRef.current = null;
    setSelectedFeatureId(null);
    setSelectedUnderstaffed(false);
    showSnackbar("Zone deleted successfully", "success");
    setSummaryRefreshKey(prev => prev + 1);
  };

  const zoomToAllZones = useCallback(() => {
    const extent = polygonSourceRef.current.getExtent();
    if (!extent || extent[0] === Infinity) {
      showSnackbar("No zones available to zoom", "warning");
      return;
    }
    mapRef.current?.querySelector(".ol-viewport")?.dispatchEvent(new Event("resize"));
    const map = (mapRef.current as any)?.__ol_map;
    if (map) {
      map.getView().fit(extent, { padding: [50, 50, 50, 50], duration: 1000 });
      showSnackbar("Zoom completed", "success");
    }
  }, []);

  const handleDeleteSelected = useCallback(() => {
    const feature = selectedFeatureRef.current;
    if (!feature) return;
    const id = feature.get("id");
    if (id !== undefined && id !== null) {
      deleteZone(id, feature);
    }
  }, []);

  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const text = e.target?.result as string;
        const data = JSON.parse(text);

        if (data.type !== "FeatureCollection") {
          showSnackbar("Invalid GeoJSON: must be a FeatureCollection", "error");
          return;
        }

        const features = data.features;
        if (!Array.isArray(features)) {
          showSnackbar("Invalid GeoJSON: features missing", "error");
          return;
        }

        const geoJsonReader = new GeoJSON();
        let successCount = 0;
        let failCount = 0;

        for (const featureData of features) {
          if (!featureData.geometry || featureData.geometry.type !== "Polygon") {
            failCount++;
            continue;
          }

          try {
            const olFeature = geoJsonReader.readFeature(featureData, {
              dataProjection: "EPSG:4326",
              featureProjection: "EPSG:3857",
            });

            const geojsonObject = featureToGeoJSON(olFeature);
            const savedZone = await saveZone(geojsonObject);

            if (savedZone && savedZone.id) {
              olFeature.set("id", savedZone.id);
              olFeature.set("understaffed", savedZone.understaffed ?? false);
              polygonSourceRef.current.addFeature(olFeature);
              successCount++;
            } else {
              failCount++;
            }
          } catch (err) {
            failCount++;
            showSnackbar(`Import failed for a polygon: ${getErrorMessage(err)}`, "warning");
          }
        }

        showSnackbar(
          `GeoJSON import completed: ${successCount} zones saved, ${failCount} failed.`,
          successCount > 0 ? "success" : "warning"
        );
        if (successCount > 0) setSummaryRefreshKey(prev => prev + 1);
      } catch (err) {
        console.error(err);
        showSnackbar("Error parsing GeoJSON file", "error");
      }
    };
    reader.readAsText(file);
  };

  const handleExport = () => {
    const features = polygonSourceRef.current.getFeatures();
    if (features.length === 0) {
      showSnackbar("No zones to export", "warning");
      return;
    }

    const writer = new GeoJSON();
    const featureCollection = {
      type: "FeatureCollection",
      features: features.map((feat) =>
        writer.writeFeatureObject(feat, {
          featureProjection: "EPSG:3857",
          dataProjection: "EPSG:4326",
        })
      ),
    };

    const jsonStr = JSON.stringify(featureCollection, null, 2);
    const blob = new Blob([jsonStr], { type: "application/geo+json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "zones.geojson";
    a.click();
    URL.revokeObjectURL(url);
    showSnackbar("Zones exported successfully", "success");
  };

  useEffect(() => {
    if (!mapRef.current) return;

    const markerLayer = new VectorLayer({
      source: vectorSourceRef.current,
    });

    const polygonLayer = new VectorLayer({
      source: polygonSourceRef.current,
      style: (feature) => {
        const understaffed = feature.get("understaffed") ?? false;
        const highlighted = feature.get("_highlighted") ?? false;

        if (highlighted) {
          return new Style({
            stroke: new Stroke({
              color: "#FFD700",
              width: 5,
            }),
            fill: new Fill({
              color: "rgba(255, 215, 0, 0.2)",
            }),
          });
        }

        return new Style({
          stroke: new Stroke({
            color: understaffed ? "#d32f2f" : "#1976d2",
            width: 3,
          }),
          fill: new Fill({
            color: understaffed
              ? "rgba(211,47,47,0.3)"
              : "rgba(25,118,210,0.2)",
          }),
        });
      },
    });

    const map = new Map({
      target: mapRef.current,
      interactions: defaultInteractions(),
      layers: [
        new TileLayer({
          source: new OSM(),
        }),
        markerLayer,
        polygonLayer,
      ],
      view: new View({
        center: fromLonLat([80.3319, 26.4499]),
        zoom: 5,
      }),
    });

    (mapRef.current as any).__ol_map = map;

    const loadProperties = async () => {
      try {
        const response = await api.get("/properties/");
        const properties: Property[] = response.data;

        properties.forEach((property) => {
          const feature = new Feature({
            geometry: new Point(
              fromLonLat([property.longitude, property.latitude])
            ),
          });
          feature.setStyle(
            new Style({
              image: new Icon({
                src: "https://openlayers.org/en/latest/examples/data/icon.png",
                scale: 0.6,
              }),
            })
          );
          vectorSourceRef.current.addFeature(feature);
        });
      } catch (error) {
        console.error("Failed to load properties", error);
      }
    };

    const loadZones = async () => {
      try {
        const response = await api.get("/zones/");
        const zones: Zone[] = response.data;

        const geoJson = new GeoJSON();

        zones.forEach((zone: any) => {
          if (!zone.polygon) return;

          try {
            let feature: Feature | null = null;

            // Backend stores only the geometry object (type + coordinates), but
            // it could also return a full Feature depending on version.
            if (zone.polygon.type === "Feature") {
              feature = geoJson.readFeature(zone.polygon, {
                dataProjection: "EPSG:4326",
                featureProjection: "EPSG:3857",
              });
            } else if (zone.polygon.type === "Polygon" || zone.polygon.type === "MultiPolygon") {
              feature = geoJson.readFeature(
                {
                  type: "Feature",
                  geometry: zone.polygon,
                  properties: {},
                },
                {
                  dataProjection: "EPSG:4326",
                  featureProjection: "EPSG:3857",
                }
              );
            }

            if (feature) {
              feature.set("id", zone.id);
              feature.set("understaffed", zone.understaffed ?? false);
              polygonSourceRef.current.addFeature(feature);
            } else {
              console.warn("Unsupported polygon format", zone.polygon);
            }
          } catch (err) {
            console.warn("Failed to read zone polygon", zone.id, err);
          }
        });

        const extent = polygonSourceRef.current.getExtent();
        if (extent && extent[0] !== Infinity) {
          map.getView().fit(extent, { padding: [50, 50, 50, 50] });
        }
      } catch (error) {
        console.error("Failed to load zones", error);
      }
    };

    loadProperties();
    loadZones();

    const draw = new Draw({
      source: polygonSourceRef.current,
      type: "Polygon",
    });
    drawRef.current = draw;
    map.addInteraction(draw);

    draw.on("drawend", async (event) => {
      const feature = event.feature;
      const geojson = featureToGeoJSON(feature); // full Feature object

      try {
        const savedZone = await saveZone(geojson);
        feature.set("id", savedZone.id);
        feature.set("understaffed", savedZone.understaffed ?? false);
        showSnackbar("Zone created successfully", "success");
        setSummaryRefreshKey(prev => prev + 1);
      } catch (err) {
        polygonSourceRef.current.removeFeature(feature);
        const msg = getErrorMessage(err);
        showSnackbar(`Failed to create zone: ${msg}`, "error");
        console.error("Draw save error", err);
      }
    });

    const modify = new Modify({
      source: polygonSourceRef.current,
    });
    modifyRef.current = modify;
    map.addInteraction(modify);

    modify.on("modifyend", (event) => {
      const feature = event.features.item(0);
      if (!feature) return;

      const id = feature.get("id");
      if (id === undefined || id === null) return;

      const geojson = featureToGeoJSON(feature);
      updateZone(id, geojson)
        .then(() => {
          showSnackbar("Zone updated successfully", "success");
          setSummaryRefreshKey(prev => prev + 1);
        })
        .catch((err) => {
          const msg = getErrorMessage(err);
          showSnackbar(`Failed to update zone: ${msg}`, "error");
          console.error("Modify save error", err);
        });
    });

    const select = new Select({
      layers: [polygonLayer],
      style: null,
    });
    selectRef.current = select;
    map.addInteraction(select);

    select.on("select", (event) => {
      const selected = event.selected;
      const deselected = event.deselected;

      deselected.forEach((feat) => {
        feat.set("_highlighted", false);
      });

      if (selected.length > 0) {
        const feat = selected[0];
        feat.set("_highlighted", true);
        selectedFeatureRef.current = feat;
        setSelectedFeatureId(feat.get("id"));
        setSelectedUnderstaffed(feat.get("understaffed") ?? false);
      } else {
        selectedFeatureRef.current = null;
        setSelectedFeatureId(null);
        setSelectedUnderstaffed(false);
      }

      polygonSourceRef.current.changed();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Delete") {
        const selectedFeature = selectedFeatureRef.current;
        if (selectedFeature) {
          const id = selectedFeature.get("id");
          if (id !== undefined && id !== null) {
            deleteZone(id, selectedFeature);
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      map.removeInteraction(draw);
      map.removeInteraction(modify);
      map.removeInteraction(select);
      map.setTarget(undefined);
    };
  }, []);

  return (
    <Box sx={{ display: "flex" }}>
      <Sidebar />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 4,
          width: "calc(100% - 240px)",
        }}
      >
        <Toolbar />

        <Typography variant="h3" fontWeight="bold" mb={4}>
          Live Map
        </Typography>

        <SummaryDashboard key={summaryRefreshKey} />

        <Stack
          direction="row"
          spacing={2}
          sx={{
            flexWrap: "wrap",
          }}
          mb={2}
          useFlexGap
        >
          <Button variant="contained" component="label">
            Import GeoJSON
            <input
              type="file"
              hidden
              accept=".geojson,.json"
              onChange={handleFileImport}
            />
          </Button>
          <Button variant="outlined" onClick={handleExport}>
            Export GeoJSON
          </Button>
          <Button variant="outlined" onClick={zoomToAllZones}>
            Zoom To All Zones
          </Button>
          <Button
            variant="outlined"
            color="error"
            onClick={handleDeleteSelected}
            disabled={selectedFeatureId === null}
          >
            Delete Selected Zone
          </Button>
        </Stack>

        <Paper
          elevation={4}
          sx={{
            height: "80vh",
            borderRadius: 3,
            overflow: "hidden",
            position: "relative",
          }}
        >
          <div
            ref={mapRef}
            style={{
              width: "100%",
              height: "100%",
            }}
          />

          {selectedUnderstaffed && selectedFeatureId !== null && (
            <Chip
              icon={<WarningAmberIcon />}
              label="Understaffed"
              color="warning"
              variant="filled"
              sx={{
                position: "absolute",
                top: 16,
                left: 16,
                fontWeight: "bold",
                boxShadow: 3,
                zIndex: 1000,
              }}
            />
          )}
        </Paper>
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={closeSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={closeSnackbar}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default MapPage;
