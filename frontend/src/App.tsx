import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Properties from "./pages/Properties";
import Zones from "./pages/Zones";
import Map from "./pages/Map";
import AddProperty from "./pages/AddProperty";
import EditProperty from "./pages/EditProperty";
import AddZone from "./pages/AddZone";
import EditZone from "./pages/EditZone";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/properties" element={<Properties />} />
      <Route path="/zones" element={<Zones />} />
      <Route path="/map" element={<Map />} />
      <Route path="/add-property" element={<AddProperty />} />
      <Route path="/edit-property/:id" element={<EditProperty />} />
      <Route path="/add-zone" element={<AddZone />} />
      <Route path="/edit-zone/:id" element={<EditZone />} />
    </Routes>
  );
}

export default App;