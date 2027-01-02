import React, { Suspense, lazy } from "react";
import { Outlet, Routes, Route } from "react-router-dom";
import { SiteLayout } from "./components/SiteLayout";
import { ListingsProvider } from "./context/ListingsContext";
import { HomePage } from "./pages/jameenx/HomePage";
import { LandingPage } from "./pages/jameenx/LandingPage";
import { BrowsePage } from "./pages/jameenx/BrowsePage";
import { NriPage } from "./pages/jameenx/NriPage";
import { InvestPage } from "./pages/jameenx/InvestPage";
import { CalculatorPage } from "./pages/jameenx/CalculatorPage";
import { ManagementPage } from "./pages/jameenx/ManagementPage";
import { EnquiryPage } from "./pages/jameenx/EnquiryPage";
import { AboutPage } from "./pages/jameenx/AboutPage";
import { PartnersPage } from "./pages/jameenx/PartnersPage";
import { GrdIndiaPage } from "./pages/jameenx/GrdIndiaPage";
import { ServerPage } from "./pages/jameenx/ServerPage";

// Loaded only when someone opens the portal, so visitors never download it.
const AdminPortal = lazy(() => import("./pages/portal/AdminPortal"));

const PublicSite: React.FC = () => (
  <ListingsProvider>
    <SiteLayout>
      <Outlet />
    </SiteLayout>
  </ListingsProvider>
);

/** The router is supplied by main.tsx (browser) or entry-server.tsx (build). */
const App: React.FC = () => (
    <Routes>
    <Route
      path="/admin/*"
      element={
        <Suspense fallback={null}>
          <AdminPortal />
        </Suspense>
      }
    />
    <Route element={<PublicSite />}>
      <Route path="/" element={<HomePage />} />
      <Route
        path="/residential"
        element={<LandingPage kind="Residential" />}
      />
      <Route
        path="/residential/buy"
        element={<BrowsePage kind="Residential" intent="buy" />}
      />
      <Route
        path="/residential/rent"
        element={<BrowsePage kind="Residential" intent="rent" />}
      />
      <Route
        path="/commercial"
        element={<LandingPage kind="Commercial" />}
      />
      <Route
        path="/commercial/offices"
        element={<BrowsePage kind="Commercial" intent="offices" />}
      />
      <Route
        path="/commercial/gcc"
        element={<BrowsePage kind="Commercial" intent="gcc" />}
      />
      <Route
        path="/commercial/retail"
        element={<BrowsePage kind="Commercial" intent="retail" />}
      />
      <Route
        path="/commercial/sale"
        element={<BrowsePage kind="Commercial" intent="sale" />}
      />
      <Route
        path="/commercial/requirement"
        element={<EnquiryPage kind="commercial" />}
      />
      <Route path="/nri" element={<NriPage />} />
      <Route path="/invest/opportunities" element={<InvestPage />} />
      <Route path="/invest/calculator" element={<CalculatorPage />} />
      <Route
        path="/invest/consult"
        element={<EnquiryPage kind="investment" />}
      />
      <Route path="/management" element={<ManagementPage />} />
      <Route
        path="/management/request"
        element={<EnquiryPage kind="care" />}
      />
      <Route path="/list-property" element={<EnquiryPage kind="listing" />} />
      <Route path="/contact" element={<EnquiryPage kind="contact" />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/partners" element={<PartnersPage />} />
      <Route path="/grd-india" element={<GrdIndiaPage />} />
      <Route
        path="/partners/request"
        element={<EnquiryPage kind="partner" />}
      />
      {/* Property, area, category and article pages come from api/site.php */}
      <Route path="*" element={<ServerPage />} />
    </Route>
  </Routes>
);

export default App;
