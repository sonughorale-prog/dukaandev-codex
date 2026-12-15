import { Navigate, Route, Routes, useParams } from "react-router-dom";
import { KhataPage } from "./features/khata/KhataPage";

function AppRoute() {
  const { appId } = useParams();
  return <KhataPage appId={appId ?? "demo-khata"} />;
}

export function App() {
  return <Routes><Route path="/" element={<Navigate to="/app/demo-khata" replace />} /><Route path="/app/:appId" element={<AppRoute />} /><Route path="*" element={<Navigate to="/app/demo-khata" replace />} /></Routes>;
}
