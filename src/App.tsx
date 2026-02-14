import { useState, useEffect } from 'react';
import './index.css';
import { Onboarding } from './views/Onboarding/OnboardingView';
import { Dashboard } from './views/Dashboard/DashboardView';
import { getUser } from './services/storageService';

function App() {
  const [isOnboarded, setIsOnboarded] = useState<boolean | null>(null);

  useEffect(() => {
    const user = getUser();
    setIsOnboarded(user?.onboardingComplete ?? false);
  }, []);

  const handleOnboardingComplete = () => {
    setIsOnboarded(true);
  };

  if (isOnboarded === null) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div className="font-mono text-neon" style={{ fontSize: '1.2rem', letterSpacing: '0.2em' }}>
          INITIALIZING...
        </div>
      </div>
    );
  }

  if (!isOnboarded) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return <Dashboard />;
}

export default App;
