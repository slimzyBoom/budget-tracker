import { useState, useEffect } from 'react';
import { LandingPage } from './components/LandingPage';
import { LoginPage } from './components/LoginPage';
import { SignupPage } from './components/SignupPage';
import { Dashboard } from './components/Dashboard';
import { getSupabaseClient } from './utils/supabase/client';
import { projectId, publicAnonKey } from './utils/supabase/info';
import { toast } from 'sonner';
import { Toaster } from './components/ui/sonner';

type View = 'landing' | 'login' | 'signup' | 'dashboard';

function App() {
  const [view, setView] = useState<View>('landing');
  const [user, setUser] = useState<any>(null);
  const [accessToken, setAccessToken] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const supabase = getSupabaseClient();
  const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-6dbe7269`;

  // Check for existing session on mount
  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (session && session.user) {
        setUser(session.user);
        setAccessToken(session.access_token);
        setView('dashboard');
      } else {
        setView('landing');
      }
    } catch (error) {
      console.error('Error checking session:', error);
      setView('landing');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (name: string, email: string, password: string) => {
    try {
      console.log('Attempting to create account for:', email);
      console.log('Server URL:', serverUrl);
      
      // First check if server is available
      try {
        const healthCheck = await fetch(`${serverUrl}/health`, {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        });
        const healthData = await healthCheck.json();
        console.log('Server health check status:', healthCheck.status);
        console.log('Server health data:', healthData);
        
        if (healthData.supabaseUrl !== 'configured' || healthData.serviceRoleKey !== 'configured') {
          console.error('Server environment variables not properly configured:', healthData);
          throw new Error('Server is not properly configured. Please contact support.');
        }
      } catch (e) {
        console.error('Server health check failed:', e);
        throw new Error('Cannot connect to server. Please check your connection.');
      }
      
      // Call server to create user
      console.log('Sending signup request to:', `${serverUrl}/signup`);
      console.log('Request body:', { name, email, password: '[REDACTED]' });
      
      const res = await fetch(`${serverUrl}/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({ name, email, password }),
      });
      
      console.log('Signup response received. Status:', res.status, 'Status text:', res.statusText);

      let responseData;
      const responseText = await res.text();
      try {
        responseData = JSON.parse(responseText);
      } catch (e) {
        console.error('Failed to parse server response:', e);
        console.error('Response status:', res.status);
        console.error('Response text:', responseText);
        throw new Error('Server returned invalid response');
      }
      
      console.log('Signup response status:', res.status);
      console.log('Signup response data:', responseData);

      if (!res.ok) {
        const errorMsg = responseData.error || 'Failed to create account';
        console.error('Server returned error:', errorMsg);
        console.error('Full response:', responseData);
        throw new Error(errorMsg);
      }

      // Now sign in the user
      console.log('Account created, now logging in...');
      await handleLogin(email, password);
      toast.success('Account created successfully!');
    } catch (error: any) {
      console.error('Signup error details:', error);
      throw error;
    }
  };

  const handleLogin = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data.session && data.user) {
        setUser(data.user);
        setAccessToken(data.session.access_token);
        setView('dashboard');
        toast.success('Welcome back!');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setAccessToken('');
      setView('landing');
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Failed to log out');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-slate-600">Loading...</div>
      </div>
    );
  }

  return (
    <>
      {view === 'landing' && (
        <LandingPage
          onLogin={() => setView('login')}
          onSignup={() => setView('signup')}
        />
      )}

      {view === 'login' && (
        <LoginPage
          onLogin={handleLogin}
          onBack={() => setView('landing')}
          onSignupClick={() => setView('signup')}
        />
      )}

      {view === 'signup' && (
        <SignupPage
          onSignup={handleSignup}
          onBack={() => setView('landing')}
          onLoginClick={() => setView('login')}
        />
      )}

      {view === 'dashboard' && user && (
        <Dashboard
          user={user}
          accessToken={accessToken}
          onLogout={handleLogout}
        />
      )}

      <Toaster />
    </>
  );
}

export default App;
