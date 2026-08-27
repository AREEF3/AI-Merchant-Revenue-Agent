import { BrowserRouter, Routes, Route } from "react-router-dom";
import Shop from "./pages/Shop";
import Dashboard from "./pages/Dashboard";
import AuditLogs from "./pages/AuditLogs";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Shop />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/audit" element={<AuditLogs />} />
      </Routes>
    </BrowserRouter>
  );
}
