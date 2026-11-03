import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import BasicIndex from "./pages/BasicIndex";
import NotFound from "./pages/NotFound";

/**
 * Pure Frontend App for JameenX Realty
 * Self-contained property catalog, theme, and direct Phone/WhatsApp triggers
 * No backend dependencies required.
 */
const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<BasicIndex />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </BrowserRouter>
);

export default App;
