import { Outlet } from "react-router-dom";
import ErrorBoundary from "../ErrorBoundary/ErrorBoundary";
import { Footer } from "../Footer/Footer";
import { Navigation, SideNavigation } from "../Navigation/Navigation";
import ParticlesBackground from "../ParticleBackground/ParticleBackground";
import ScrollToTop from "../ScrollToTop/ScrollToTop";
import ThemeSwitcher from "../ThemeSwitcher/ThemeSwitcher";
import "./AppLayout.css";

const AppLayout: React.FC = () => {
  return (
    <div className="app-layout">
      <ErrorBoundary>
        <ScrollToTop />
        <ParticlesBackground />

        <div className="app-layout__theme-switcher">
          <ThemeSwitcher />
        </div>
        <SideNavigation />

        <main className="app-layout__main-content">
          <Navigation />
          <Outlet />
        </main>

        <Footer />
      </ErrorBoundary>
    </div>
  );
};

export default AppLayout;
