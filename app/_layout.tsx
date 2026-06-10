import '../tasks/backgroundLocation';
import { useEffect, useRef } from 'react';
import { Tabs, router, useSegments } from 'expo-router';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import useAuthStore from '../store/authStore';
import { useConsentStore } from '../store/consentStore';
import { initLocationQueueDb } from '../services/locationQueueDb';
import { startConnectivityListener, syncPendingPoints } from '../services/locationSyncService';
import { useFCM } from '../hooks/useFCM';

import * as TaskManager from 'expo-task-manager';


// ─── Auth + Consent Guard ─────────────────────────────────────────────────────
function AuthGuard() {
   const { isAuthenticated, isLoading: authLoading, restoreSession } = useAuthStore();
   const { hasConsented, isLoading: consentLoading, checkConsent } = useConsentStore();
   const segments = useSegments();

   useEffect(() => { restoreSession(); checkConsent(); }, []);

   useEffect(() => {
      if (authLoading || consentLoading) return;
      const inLogin = segments[0] === 'login';
      const inConsent = segments[0] === 'consent';
      const inPrivacy = segments[0] === 'privacy';
      if (inPrivacy) return;
      if (!isAuthenticated) { if (!inLogin) router.replace('/login'); return; }
      if (!hasConsented && !inConsent) { router.replace('/consent'); return; }
      if (hasConsented && (inLogin || inConsent)) router.replace('/assignments');
   }, [isAuthenticated, authLoading, hasConsented, consentLoading, segments]);

   return null;
}

// ─── Animated Tab Icon ────────────────────────────────────────────────────────
interface TabIconProps {
   focused: boolean;
   icon: string;
   label: string;
   accentColor: string;
}

function TabIcon({ focused, icon, label, accentColor }: TabIconProps) {
   const scaleAnim = useRef(new Animated.Value(1)).current;
   const dotAnim = useRef(new Animated.Value(focused ? 1 : 0)).current;
   const bgAnim = useRef(new Animated.Value(focused ? 1 : 0)).current;

   useEffect(() => {
      Animated.parallel([
         Animated.spring(scaleAnim, { toValue: focused ? 1.15 : 1, useNativeDriver: true, tension: 260, friction: 16 }),
         Animated.spring(dotAnim, { toValue: focused ? 1 : 0, useNativeDriver: true, tension: 200, friction: 18 }),
      ]).start();
      Animated.timing(bgAnim, { toValue: focused ? 1 : 0, duration: 200, useNativeDriver: false }).start();
   }, [focused]);

   const bgColor = bgAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['rgba(79,70,229,0)', 'rgba(79,70,229,0.09)'],
   });

   return (
      <View style={T.wrap}>
         <Animated.View style={[T.pill, { backgroundColor: bgColor }]}>
            <Animated.Text style={[T.emoji, { transform: [{ scale: scaleAnim }] }]}>
               {icon}
            </Animated.Text>
         </Animated.View>
         <Text style={[T.label, { color: focused ? accentColor : '#94A3B8', fontWeight: focused ? '700' : '500' }]}>
            {label}
         </Text>
         <Animated.View style={[T.dot, {
            backgroundColor: accentColor,
            opacity: dotAnim,
            transform: [{ scaleX: dotAnim }],
         }]} />
      </View>
   );
}

const T = StyleSheet.create({
   wrap: { alignItems: 'center', width: 72, paddingTop: 5 }, // ← narrowed from 90 to fit 5 tabs
   pill: { width: 50, height: 34, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 3 },
   emoji: { fontSize: 22 },
   label: { fontSize: 10, letterSpacing: 0.1 },               // ← 10.5→10 for 5 tab labels
   dot: { width: 18, height: 3, borderRadius: 2, marginTop: 4 },
});

// ─── Root Layout ──────────────────────────────────────────────────────────────
export default function RootLayout() {
   const insets = useSafeAreaInsets();
   const TAB_CONTENT = 60;

   useFCM();

   // ─── DB init + connectivity listener ─────────────────────────────────────
   useEffect(() => {
      if (Platform.OS === 'web') return;
      initLocationQueueDb();
      syncPendingPoints();
      const unsubscribeConnectivity = startConnectivityListener();
      return () => { unsubscribeConnectivity(); };
   }, []);

   useEffect(() => {
      const check = async () => {
         if (Platform.OS === 'web') return;
         await new Promise(resolve => setTimeout(resolve, 2000));
         // const tasks = await TaskManager.getRegisteredTasksAsync();
         // console.log('[Day71] Registered tasks:', JSON.stringify(tasks, null, 2));
      };
      check();
   }, []);

   return (
      <SafeAreaProvider>
         <AuthGuard />
         <Tabs
            screenOptions={{
               headerShown: false,
               tabBarShowLabel: false,
               tabBarStyle: {
                  backgroundColor: '#FFFFFF',
                  borderTopWidth: 1,
                  borderTopColor: '#EEF0F6',
                  height: TAB_CONTENT + insets.bottom,
                  paddingBottom: insets.bottom,
                  paddingTop: 4,
                  elevation: 18,
                  shadowColor: '#4F46E5',
                  shadowOffset: { width: 0, height: -3 },
                  shadowOpacity: 0.07,
                  shadowRadius: 14,
               },
            }}
         >
            {/* ── Hidden routes (no tab icon) ── */}
            <Tabs.Screen name="login" options={{ href: null }} />
            <Tabs.Screen name="index" options={{ href: null }} />
            <Tabs.Screen name="assignments/[id]" options={{ href: null }} />
            <Tabs.Screen name="consent" options={{ href: null }} />
            <Tabs.Screen name="privacy" options={{ href: null }} />

            {/* ── Tab 1: Live Map (admin — existing) ── */}
            <Tabs.Screen
               name="livemap"
               options={{
                  tabBarIcon: ({ focused }) => (
                     <TabIcon focused={focused} icon="🗺️" label="Live Map" accentColor="#0EA5E9" />
                  ),
               }}
            />

            {/* ── Tab 2: Assignments ── */}
            <Tabs.Screen
               name="assignments/index"
               options={{
                  tabBarIcon: ({ focused }) => (
                     <TabIcon focused={focused} icon="📋" label="Routes" accentColor="#4F46E5" />
                  ),
               }}
            />

            {/* ── Tab 3: My Map — F018 (NEW) ── */}
            <Tabs.Screen
               name="mymap"
               options={{
                  tabBarIcon: ({ focused }) => (
                     <TabIcon focused={focused} icon="📍" label="My Map" accentColor="#059669" />
                  ),
               }}
            />

            {/* ── Tab 4: History — F022 (NEW) ── */}
            <Tabs.Screen
               name="history"
               options={{
                  tabBarIcon: ({ focused }) => (
                     <TabIcon focused={focused} icon="🕐" label="History" accentColor="#D97706" />
                  ),
               }}
            />

            {/* ── Tab 5: Profile ── */}
            <Tabs.Screen
               name="profile"
               options={{
                  tabBarIcon: ({ focused }) => (
                     <TabIcon focused={focused} icon="👤" label="Profile" accentColor="#D97706" />
                  ),
               }}
            />
         </Tabs>
      </SafeAreaProvider>
   );
}
