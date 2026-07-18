import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AuroraBackground } from '@/components/background/AuroraBackground';
import { ParticleField } from '@/components/background/ParticleField';
import { MouseLight } from '@/components/background/MouseLight';
import { GridOverlay } from '@/components/background/GridOverlay';
import { Header } from '@/components/navigation/Header';
import { HomePage } from '@/pages/HomePage';
import { HumanStatePage } from '@/pages/HumanStatePage';
import { CameraPage } from '@/pages/CameraPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { AssistantPage } from '@/pages/AssistantPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { useApplyAccentTheme } from '@/hooks/useApplyAccentTheme';
import {TopScrim}  from '@/components/background/Topscrim';

/** Shared page-transition wrapper so every route fades/slides consistently. */
function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  const location = useLocation();
  useApplyAccentTheme();

  return (
    <>
      {/* Background stack — fixed, layered by z-index, never intercepts pointer events */}
      <AuroraBackground />
      <GridOverlay />
      <ParticleField />
      <MouseLight />

      <Header />

      <main className="relative z-0">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<PageTransition><HomePage /></PageTransition>} />
            <Route path="/human-state" element={<PageTransition><HumanStatePage /></PageTransition>} />
            <Route path="/camera" element={<PageTransition><CameraPage /></PageTransition>} />
            <Route path="/analytics" element={<PageTransition><AnalyticsPage /></PageTransition>} />
            <Route path="/assistant" element={<PageTransition><AssistantPage /></PageTransition>} />
            <Route path="/settings" element={<PageTransition><SettingsPage /></PageTransition>} />
          </Routes>
        </AnimatePresence>
        <TopScrim />
      </main>
    </>
  );
}
