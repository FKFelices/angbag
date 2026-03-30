import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import AuthScreen from './src/screens/AuthScreen';
import MainApp from './src/screens/MainApp';
import { supabase } from './src/services/supabase';

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#005bb5" />
      </View>
    );
  }

  return session && session.user ? <MainApp session={session} /> : <AuthScreen />;
}