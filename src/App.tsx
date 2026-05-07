import { useState } from 'react';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import Profile from './pages/Profile';
import Camera from './pages/Camera';
import Discover from './pages/Discover';
import BottomNav from './components/BottomNav';

type AuthPage = 'signin' | 'signup';
type AppPage = 'profile' | 'camera' | 'discover';

interface User {
  name: string;
  email: string;
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authPage, setAuthPage] = useState<AuthPage>('signin');
  const [user, setUser] = useState<User>({ name: '', email: '' });
  const [activePage, setActivePage] = useState<AppPage>('camera');

  const handleSignIn = (email: string) => {
    setUser({ name: email.split('@')[0], email });
    setIsAuthenticated(true);
    setActivePage('camera');
  };

  const handleSignUp = (name: string, email: string) => {
    setUser({ name, email });
    setIsAuthenticated(true);
    setActivePage('camera');
  };

  const handleSignOut = () => {
    setIsAuthenticated(false);
    setUser({ name: '', email: '' });
    setAuthPage('signin');
  };

  // AUTH FLOW
  if (!isAuthenticated) {
    if (authPage === 'signup') {
      return (
        <SignUp
          onSignUp={handleSignUp}
          onGoSignIn={() => setAuthPage('signin')}
        />
      );
    }
    return (
      <SignIn
        onSignIn={handleSignIn}
        onGoSignUp={() => setAuthPage('signup')}
      />
    );
  }

  // CAMERA is full-screen, no nav
  if (activePage === 'camera') {
    return (
      <Camera onBack={() => setActivePage('discover')} />
    );
  }

  // APP PAGES with bottom nav
  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a' }}>
      {activePage === 'profile' && (
        <Profile
          userName={user.name}
          userEmail={user.email}
          onSignOut={handleSignOut}
        />
      )}
      {activePage === 'discover' && <Discover />}

      <BottomNav
        activePage={activePage}
        onNavigate={(page) => setActivePage(page)}
      />
    </div>
  );
}
