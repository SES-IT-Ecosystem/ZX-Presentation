import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "@/context/AuthContext";
import { DestinationProvider } from "@/context/DestinationContext";
import { Toaster } from "@/components/ui/toaster";

import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <DestinationProvider>
          <App />
          <Toaster />
        </DestinationProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
