import { AppProvider, useApp } from './context/AppContext';
import AnimatedBackground from './components/AnimatedBackground';
import CustomCursor from './components/CustomCursor';
import Header from './components/Header';
import FocusTimer from './components/FocusTimer';
import MotivationSlider from './components/MotivationSlider';
import BackgroundSlider from './components/BackgroundSlider';
import TaskManager from './components/TaskManager';
import SoundMixer from './components/SoundMixer';
import AnalyticsPanel from './components/AnalyticsPanel';
import Footer from './components/Footer';
import AdminPanel from './components/AdminPanel';

function StudioShell() {
  const { zenMode } = useApp();

  return (
    <div className="min-h-screen flex flex-col relative">
      <AnimatedBackground />
      <CustomCursor />

      {!zenMode && <Header />}

      <main
        className={`flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 relative z-10 ${
          zenMode ? 'flex items-center justify-center py-8' : 'py-4 space-y-6'
        }`}
      >
        {zenMode ? (
          <FocusTimer />
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-5">
                <FocusTimer />
                <MotivationSlider />
                <BackgroundSlider />
              </div>

              <div className="lg:col-span-5 space-y-6">
                <TaskManager />
                <SoundMixer />
              </div>
            </div>

            <AnalyticsPanel />
          </>
        )}
      </main>

      {!zenMode && <Footer />}
      <AdminPanel />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <StudioShell />
    </AppProvider>
  );
}
