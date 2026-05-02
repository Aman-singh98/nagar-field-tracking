import {
   View,
   Text,
   TextInput,
   TouchableOpacity,
   TouchableWithoutFeedback,
   StyleSheet,
   KeyboardAvoidingView,
   ScrollView,
   Platform,
   Alert,
   StatusBar,
   Animated,
} from 'react-native';
import React, { useState, useRef, useEffect } from 'react';
import { router } from 'expo-router';
import useAuthStore from '../store/authStore';

const QUICK_FILL = {
   email: 'Employee@gmail.com',
   password: 'Employee@1234',
};

export default function LoginScreen() {
   const { login } = useAuthStore();

   const [email, setEmail] = useState('');
   const [password, setPassword] = useState('');
   const [showPassword, setShowPassword] = useState(false);
   const [isLoading, setIsLoading] = useState(false);
   const [errors, setErrors] = useState({ email: '', password: '' });

   // ─── Mount animation ─────────────────────────────────────────────────────
   const logoScale = useRef(new Animated.Value(0.6)).current;
   const logoOpacity = useRef(new Animated.Value(0)).current;
   const cardSlide = useRef(new Animated.Value(40)).current;
   const cardOpacity = useRef(new Animated.Value(0)).current;

   useEffect(() => {
      Animated.sequence([
         Animated.parallel([
            Animated.spring(logoScale, { toValue: 1, tension: 160, friction: 12, useNativeDriver: true }),
            Animated.timing(logoOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
         ]),
         Animated.parallel([
            Animated.spring(cardSlide, { toValue: 0, tension: 140, friction: 16, useNativeDriver: true }),
            Animated.timing(cardOpacity, { toValue: 1, duration: 350, useNativeDriver: true }),
         ]),
      ]).start();
   }, []);

   // Shake animation for error feedback
   const shakeAnim = useRef(new Animated.Value(0)).current;
   const triggerShake = () => {
      shakeAnim.setValue(0);
      Animated.sequence([
         Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
         Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
         Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
         Animated.timing(shakeAnim, { toValue: -6, duration: 60, useNativeDriver: true }),
         Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
      ]).start();
   };

   // Button press scale
   const btnScale = useRef(new Animated.Value(1)).current;
   const onBtnIn = () => Animated.spring(btnScale, { toValue: 0.96, useNativeDriver: true, tension: 300, friction: 20 }).start();
   const onBtnOut = () => Animated.spring(btnScale, { toValue: 1, useNativeDriver: true, tension: 300, friction: 20 }).start();

   // ─── Validation ──────────────────────────────────────────────────────────
   const validate = (): boolean => {
      const newErrors = { email: '', password: '' };
      let valid = true;

      if (!email.trim()) {
         newErrors.email = 'Email is required';
         valid = false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
         newErrors.email = 'Enter a valid email address';
         valid = false;
      }

      if (!password.trim()) {
         newErrors.password = 'Password is required';
         valid = false;
      } else if (password.length < 6) {
         newErrors.password = 'Minimum 6 characters';
         valid = false;
      }

      setErrors(newErrors);
      if (!valid) triggerShake();
      return valid;
   };

   // ─── Quick fill (dev only) ───────────────────────────────────────────────
   const handleQuickFill = () => {
      setEmail(QUICK_FILL.email);
      setPassword(QUICK_FILL.password);
      setErrors({ email: '', password: '' });
   };

   // ─── Submit ──────────────────────────────────────────────────────────────
   const handleLogin = async () => {
      if (!validate()) return;
      setIsLoading(true);
      try {
         await login({ email: email.toLowerCase().trim(), password });
         router.replace('/assignments');
      } catch (err: any) {
         triggerShake();
         Alert.alert(
            'Login Failed',
            err?.message ?? 'Invalid email or password. Please try again.',
            [{ text: 'OK' }],
         );
      } finally {
         setIsLoading(false);
      }
   };

   return (
      <KeyboardAvoidingView
         style={styles.root}
         behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
         <StatusBar barStyle="dark-content" backgroundColor="#EEF2FF" />
         <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
         >
            {/* ── Logo / brand ─────────────────────────────────────────── */}
            <Animated.View
               style={[
                  styles.brandSection,
                  { opacity: logoOpacity, transform: [{ scale: logoScale }] },
               ]}
            >
               <View style={styles.logoRing}>
                  <View style={styles.logoCircle}>
                     <Text style={styles.logoLetter}>N</Text>
                  </View>
               </View>
               <Text style={styles.brandName}>Nagar</Text>
               <Text style={styles.brandTagline}>Field Management System</Text>
               <Text style={styles.loginHint}>Sign in with your work account</Text>
            </Animated.View>

            {/* ── Login card ───────────────────────────────────────────── */}
            <Animated.View
               style={[
                  styles.card,
                  {
                     opacity: cardOpacity,
                     transform: [
                        { translateY: cardSlide },
                        { translateX: shakeAnim },
                     ],
                  },
               ]}
            >
               <Text style={styles.cardTitle}>Welcome back</Text>
               <Text style={styles.cardSub}>Sign in to continue</Text>

               {/* Email field */}
               <Field
                  label="Email address"
                  icon="✉️"
                  error={errors.email}
               >
                  <FieldTextInput
                     placeholder="you@example.com"
                     placeholderTextColor="#BFC9D9"
                     keyboardType="email-address"
                     autoCapitalize="none"
                     autoCorrect={false}
                     value={email}
                     onChangeText={(t: string) => {
                        setEmail(t);
                        if (errors.email) setErrors((e) => ({ ...e, email: '' }));
                     }}
                  />
               </Field>

               {/* Password field */}
               <Field
                  label="Password"
                  icon="🔒"
                  error={errors.password}
                  rightAction={
                     <TouchableOpacity onPress={() => setShowPassword(!showPassword)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                        <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
                     </TouchableOpacity>
                  }
               >
                  <FieldTextInput
                     placeholder="••••••••"
                     placeholderTextColor="#BFC9D9"
                     secureTextEntry={!showPassword}
                     value={password}
                     onChangeText={(t: string) => {
                        setPassword(t);
                        if (errors.password) setErrors((e) => ({ ...e, password: '' }));
                     }}
                  />
               </Field>

               {/* Sign in button */}
               <TouchableWithoutFeedback
                  onPress={handleLogin}
                  onPressIn={onBtnIn}
                  onPressOut={onBtnOut}
                  disabled={isLoading}
               >
                  <Animated.View
                     style={[
                        styles.signInBtn,
                        isLoading && styles.signInBtnLoading,
                        { transform: [{ scale: btnScale }] },
                     ]}
                  >
                     {isLoading ? (
                        <LoadingDots />
                     ) : (
                        <Text style={styles.signInBtnText}>Sign In  →</Text>
                     )}
                  </Animated.View>
               </TouchableWithoutFeedback>

               {/* Dev shortcut — gated behind __DEV__ */}
               {__DEV__ && (
                  <TouchableOpacity style={styles.devBtn} onPress={handleQuickFill}>
                     <Text style={styles.devBtnText}>🧪  Fill test credentials</Text>
                  </TouchableOpacity>
               )}
            </Animated.View>

            <Text style={styles.footer}>Nagar © 2026 · All rights reserved</Text>
         </ScrollView>
      </KeyboardAvoidingView>
   );
}

// ─── Field input context (passes focus/blur without cloneElement) ─────────────
const FieldInputContext = React.createContext<{
   onFocus: () => void;
   onBlur: () => void;
}>({ onFocus: () => { }, onBlur: () => { } });

// ─── FieldTextInput — reads focus/blur from context ──────────────────────────
const FieldTextInput: React.FC<React.ComponentProps<typeof TextInput>> = (props) => {
   const { onFocus, onBlur } = React.useContext(FieldInputContext);
   return (
      <TextInput
         style={styles.input}
         onFocus={onFocus}
         onBlur={onBlur}
         {...props}
      />
   );
};

// ─── Field wrapper ────────────────────────────────────────────────────────────
interface FieldProps {
   label: string;
   icon: string;
   error: string;
   rightAction?: React.ReactNode;
   onFocus?: () => void;
   onBlur?: () => void;
   children: React.ReactNode;
}

const Field: React.FC<FieldProps> = ({ label, icon, error, rightAction, children }) => {
   const borderAnim = useRef(new Animated.Value(0)).current;

   const handleFocus = () =>
      Animated.timing(borderAnim, { toValue: 1, duration: 180, useNativeDriver: false }).start();
   const handleBlur = () =>
      Animated.timing(borderAnim, { toValue: 0, duration: 180, useNativeDriver: false }).start();

   const borderColor = borderAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [error ? '#EF4444' : '#E8EDF5', error ? '#EF4444' : '#4F46E5'],
   });

   // Pass focus/blur handlers down via context on the View itself
   return (
      <View style={fieldStyles.group}>
         <Text style={fieldStyles.label}>{label}</Text>
         <Animated.View
            style={[
               fieldStyles.inputRow,
               { borderColor, backgroundColor: error ? '#FEF2F2' : '#F8FAFC' },
            ]}
         >
            <Text style={fieldStyles.icon}>{icon}</Text>
            <FieldInputContext.Provider value={{ onFocus: handleFocus, onBlur: handleBlur }}>
               {children}
            </FieldInputContext.Provider>
            {rightAction}
         </Animated.View>
         {!!error && (
            <View style={fieldStyles.errorRow}>
               <Text style={fieldStyles.errorDot}>●</Text>
               <Text style={fieldStyles.errorText}>{error}</Text>
            </View>
         )}
      </View>
   );
};

const fieldStyles = StyleSheet.create({
   group: { marginBottom: 18 },
   label: {
      fontSize: 12,
      fontWeight: '700',
      color: '#374151',
      marginBottom: 7,
      letterSpacing: 0.3,
      textTransform: 'uppercase',
   },
   inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1.5,
      borderRadius: 14,
      paddingHorizontal: 14,
      height: 52,
      gap: 10,
   },
   icon: { fontSize: 15 },
   errorRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5 },
   errorDot: { fontSize: 6, color: '#EF4444' },
   errorText: { fontSize: 12, color: '#EF4444', fontWeight: '500' },
});

// ─── Loading dots (button state) ──────────────────────────────────────────────
const LoadingDots: React.FC = () => {
   const d1 = useRef(new Animated.Value(0)).current;
   const d2 = useRef(new Animated.Value(0)).current;
   const d3 = useRef(new Animated.Value(0)).current;

   useEffect(() => {
      const makePulse = (anim: Animated.Value, delay: number) =>
         Animated.loop(
            Animated.sequence([
               Animated.timing(anim, { toValue: -5, duration: 300, delay, useNativeDriver: true }),
               Animated.timing(anim, { toValue: 0, duration: 300, useNativeDriver: true }),
               Animated.delay(400),
            ]),
         );
      makePulse(d1, 0).start();
      makePulse(d2, 150).start();
      makePulse(d3, 300).start();
   }, []);

   const dotStyle = (anim: Animated.Value) => ({
      width: 8, height: 8, borderRadius: 4,
      backgroundColor: '#fff',
      transform: [{ translateY: anim }],
   });

   return (
      <View style={{ flexDirection: 'row', gap: 7, alignItems: 'center' }}>
         <Animated.View style={dotStyle(d1)} />
         <Animated.View style={dotStyle(d2)} />
         <Animated.View style={dotStyle(d3)} />
      </View>
   );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
   root: { flex: 1, backgroundColor: '#F5F1EB' },
   scroll: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingHorizontal: 24,
      paddingVertical: 48,
   },

   // Brand
   brandSection: { alignItems: 'center', marginBottom: 32 },
   logoRing: {
      width: 80,
      height: 80,
      borderRadius: 28,
      backgroundColor: 'rgba(79,70,229,0.12)',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 14,
   },
   logoCircle: {
      width: 62,
      height: 62,
      borderRadius: 20,
      backgroundColor: '#4F46E5',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#4F46E5',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.4,
      shadowRadius: 12,
      elevation: 8,
   },
   logoLetter: { fontSize: 28, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
   brandName: { fontSize: 26, fontWeight: '800', color: '#1E1B4B', letterSpacing: -0.5 },
   brandTagline: { fontSize: 13, color: '#6366F1', marginTop: 3, fontWeight: '500' },

   // Card
   card: {
      backgroundColor: '#ffffff',
      borderRadius: 24,
      padding: 28,
      shadowColor: '#4F46E5',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.12,
      shadowRadius: 28,
      elevation: 10,
      borderWidth: 1,
      borderColor: 'rgba(99,102,241,0.08)',
   },
   cardTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A', marginBottom: 4, letterSpacing: -0.3 },
   cardSub: { fontSize: 14, color: '#94a3b8', marginBottom: 26 },
   loginHint: { fontSize: 12, color: '#94a3b8', marginTop: 6, fontWeight: '400' },

   // Input
   input: { flex: 1, fontSize: 15, color: '#111827', height: '100%' },
   eyeIcon: { fontSize: 17 },

   // Sign in button
   signInBtn: {
      height: 54,
      backgroundColor: '#4F46E5',
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 8,
      shadowColor: '#4F46E5',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.35,
      shadowRadius: 12,
      elevation: 7,
   },
   signInBtnLoading: { backgroundColor: '#818CF8', shadowOpacity: 0, elevation: 0 },
   signInBtnText: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },

   // Dev button
   devBtn: {
      marginTop: 16,
      paddingVertical: 11,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#E2E8F0',
      borderStyle: 'dashed',
      alignItems: 'center',
      backgroundColor: '#FAFAFA',
   },
   devBtnText: { fontSize: 13, color: '#94a3b8' },

   footer: { textAlign: 'center', fontSize: 12, color: '#94a3b8', marginTop: 32 },
});
