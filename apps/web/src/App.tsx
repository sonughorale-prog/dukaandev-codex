import { Route, Routes, useParams } from "react-router-dom";
import { BuilderPage } from "./features/builder/BuilderPage";
import { KhataPage } from "./features/khata/KhataPage";

function AppRoute() {
  const { appId } = useParams();
  return <KhataPage appId={appId ?? "demo-khata"} />;
}

export function App() {
  return <Routes><Route path="/" element={<BuilderPage />} /><Route path="/app/:appId" element={<AppRoute />} /><Route path="*" element={<BuilderPage />} /></Routes>;
}
