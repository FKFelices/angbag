import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, useColorScheme, View } from 'react-native';
import { supabase } from '../services/supabase';
import { darkTheme, lightTheme } from '../theme/colors';

export default function AuthScreen() {
  const [email, setEmail] = useState(''); 
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false); 
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const scheme = useColorScheme();
  const COLORS = scheme === 'dark' ? darkTheme : lightTheme;
  const styles = getStyles(COLORS);

  async function handleAuth() {
    if (!email || !password) return Alert.alert('Required', 'Please enter email and password');
    setLoading(true); 
    
    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) Alert.alert('Login Failed', error.message);
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) Alert.alert('Signup Failed', error.message);
      else Alert.alert('Success', 'Account created! You can now sign in.');
    }
    setLoading(false);
  }

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1, backgroundColor: COLORS.lightBlue }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        contentContainerStyle={styles.container} 
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.inner}>
          <Text style={styles.logo}>Angbag</Text>
          <Text style={styles.subtitle}>{isLogin ? 'Welcome back to your ledger.' : 'Create your ledger account.'}</Text>
          
          <View style={styles.card}>
            <TextInput 
              style={styles.input} 
              placeholder="Email" 
              placeholderTextColor={COLORS.textLight} 
              value={email} 
              onChangeText={setEmail} 
              autoCapitalize="none" 
              keyboardType="email-address" 
            />
            <View style={styles.passwordContainer}>
              <TextInput 
                style={styles.passwordInput} 
                placeholder="Password" 
                placeholderTextColor={COLORS.textLight} 
                value={password} 
                onChangeText={setPassword} 
                secureTextEntry={!showPassword} 
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                <Ionicons name={showPassword ? "eye-off" : "eye"} size={20} color={COLORS.textLight} />
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity style={styles.button} onPress={handleAuth} disabled={loading}>
              <Text style={styles.buttonText}>{loading ? 'Loading...' : (isLogin ? 'Sign In' : 'Sign Up')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity onPress={() => setIsLogin(!isLogin)}>
              <Text style={styles.switchText}>{isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const getStyles = (COLORS) => StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  inner: { width: '100%', alignItems: 'center' },
  logo: { fontSize: 40, fontWeight: '900', color: COLORS.primary, marginBottom: 10, letterSpacing: -1 },
  subtitle: { fontSize: 16, color: COLORS.textMuted, marginBottom: 30 },
  card: { backgroundColor: COLORS.card, padding: 30, borderRadius: 20, width: '100%', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  input: { backgroundColor: COLORS.background, padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 16, color: COLORS.textMain },
  passwordContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderRadius: 10, marginBottom: 20 },
  passwordInput: { flex: 1, padding: 15, fontSize: 16, color: COLORS.textMain },
  eyeIcon: { padding: 15 },
  button: { backgroundColor: COLORS.primary, padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 20 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  switchText: { textAlign: 'center', color: COLORS.textMuted, fontWeight: '600' }
});