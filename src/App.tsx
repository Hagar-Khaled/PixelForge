import { useCallback, useEffect, useState } from 'react';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import Profile from './pages/Profile';
import Camera from './pages/Camera';
import BottomNav from './components/BottomNav';
import {
  getMe,
  getProfile,
  loginUser,
  logoutUser,
  refreshTokens,
  registerUser,
  updateProfile,
  type TokenPair,
} from './api/auth';
import { createImage, deleteImage, listImages, type SavedImageRead } from './api/images';

type AuthPage = 'signin' | 'signup';
type AppPage = 'profile' | 'camera';

interface User {
  name: string;
  email: string;
}

const TOKEN_STORAGE_KEY = 'snaplens.tokens';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authPage, setAuthPage] = useState<AuthPage>('signin');
  const [user, setUser] = useState<User>({ name: '', email: '' });
  const [activePage, setActivePage] = useState<AppPage>('camera');
  const [tokens, setTokens] = useState<TokenPair | null>(null);
  const [savedImages, setSavedImages] = useState<SavedImageRead[]>([]);
  const [profileBio, setProfileBio] = useState('');
  const [profileAvatar, setProfileAvatar] = useState<string | null>(null);

  const loadAccount = useCallback(async (accessToken: string) => {
    const [me, profile, images] = await Promise.all([
      getMe(accessToken),
      getProfile(accessToken),
      listImages(accessToken, true),
    ]);

    const displayName = profile.display_name || me.email.split('@')[0];
    setUser({ name: displayName, email: me.email });
    setProfileBio(profile.bio || '');
    setProfileAvatar(profile.avatar_b64 || null);
    setSavedImages(images);
  }, []);

  useEffect(() => {
    let isActive = true;

    const restoreSession = async () => {
      const raw = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!raw) {
        return;
      }

      try {
        const stored = JSON.parse(raw) as TokenPair;
        setTokens(stored);
        await loadAccount(stored.access_token);
        if (isActive) {
          setIsAuthenticated(true);
        }
      } catch (error) {
        try {
          const fallback = JSON.parse(raw) as TokenPair;
          const refreshed = await refreshTokens(fallback.refresh_token);
          localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(refreshed));
          setTokens(refreshed);
          await loadAccount(refreshed.access_token);
          if (isActive) {
            setIsAuthenticated(true);
          }
        } catch (refreshError) {
          console.error(refreshError);
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          if (isActive) {
            setIsAuthenticated(false);
          }
        }
      }
    };

    restoreSession();
    return () => {
      isActive = false;
    };
  }, [loadAccount]);

  const handleSignIn = async (email: string, password: string) => {
    const nextTokens = await loginUser(email, password);
    setTokens(nextTokens);
    localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(nextTokens));
    await loadAccount(nextTokens.access_token);
    setIsAuthenticated(true);
    setActivePage('camera');
  };

  const handleSignUp = async (name: string, email: string, password: string) => {
    await registerUser(email, password);
    const nextTokens = await loginUser(email, password);
    setTokens(nextTokens);
    localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(nextTokens));

    if (name.trim().length > 0) {
      await updateProfile(nextTokens.access_token, { display_name: name.trim() });
    }

    await loadAccount(nextTokens.access_token);
    setIsAuthenticated(true);
    setActivePage('camera');
  };

  const handleSignOut = async () => {
    try {
      await logoutUser(tokens?.refresh_token ?? null);
    } catch (error) {
      console.error(error);
    } finally {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setTokens(null);
      setSavedImages([]);
      setProfileBio('');
      setProfileAvatar(null);
      setIsAuthenticated(false);
      setUser({ name: '', email: '' });
      setAuthPage('signin');
    }
  };

  const handleProfileUpdate = async (payload: { displayName?: string; bio?: string; avatarB64?: string | null }) => {
    if (!tokens?.access_token) {
      throw new Error('Not authenticated');
    }

    const updatePayload: { display_name?: string; bio?: string; avatar_b64?: string | null } = {};
    if (payload.displayName !== undefined) {
      updatePayload.display_name = payload.displayName;
    }
    if (payload.bio !== undefined) {
      updatePayload.bio = payload.bio;
    }
    if (payload.avatarB64 !== undefined) {
      updatePayload.avatar_b64 = payload.avatarB64;
    }

    const updated = await updateProfile(tokens.access_token, updatePayload);
    setProfileBio(updated.bio || '');
    setProfileAvatar(updated.avatar_b64 || null);
    if (updated.display_name) {
      setUser((prev) => ({ ...prev, name: updated.display_name || prev.name }));
    }
  };

  const handleSaveImage = async (payload: {
    name: string;
    filterName?: string | null;
    isAscii: boolean;
    asciiText?: string | null;
    imageB64?: string | null;
  }) => {
    if (!tokens?.access_token) {
      throw new Error('Not authenticated');
    }

    const created = await createImage(tokens.access_token, {
      name: payload.name,
      filter_name: payload.filterName ?? null,
      is_ascii: payload.isAscii,
      ascii_text: payload.asciiText ?? null,
      image_b64: payload.imageB64 ?? null,
    });
    setSavedImages((prev) => [created, ...prev]);
  };

  const handleDeleteImage = async (imageId: number) => {
    if (!tokens?.access_token) {
      throw new Error('Not authenticated');
    }

    await deleteImage(tokens.access_token, imageId);
    setSavedImages((prev) => prev.filter((image) => image.id !== imageId));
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
      <Camera
        onBack={() => setActivePage('profile')}
        onSave={handleSaveImage}
      />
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
          savedImages={savedImages}
          bio={profileBio}
          avatarB64={profileAvatar}
          onUpdateProfile={handleProfileUpdate}
          onDeleteImage={handleDeleteImage}
        />
      )}
      <BottomNav
        activePage={activePage}
        onNavigate={(page) => setActivePage(page)}
      />
    </div>
  );
}
