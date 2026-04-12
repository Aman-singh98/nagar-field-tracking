// screens/LocationPermissionScreen.tsx
// Shown when location permission is denied or blocked.
// "Blocked" = user must go to device Settings. "Denied" = we can re-request.

import React, { useRef, useEffect } from 'react';
import {
   View,
   Text,
   TouchableOpacity,
   StyleSheet,
   Animated,
   Platform,
   Linking,
   StatusBar,
} from 'react-native';
import { useLocationPermission } from '../hooks/useLocationPermission';

interface Props {
   onGranted: () => void; // callback when permission is finally granted
}

const LocationPermissionScreen: React.FC<Props> = ({ onGranted }) => {
   const { status, requestPermission, recheckPermission } = useLocationPermission();

   const isBlocked = status === 'blocked';

   // When permission becomes granted, call parent
   useEffect(() => {
      if (status === 'granted') onGranted();
   }, [status]);

   // ── Animations ─────────────────────────────────────────────────────
   const iconBounce = useRef(new Animated.Value(0)).current;
   const contentFade = useRef(new Animated.Value(0)).current;
   const contentSlide = useRef(new Animated.Value(30)).current;

   useEffect(() => {
      Animated.parallel([
         Animated.timing(contentFade, { toValue: 1, duration: 400, useNativeDriver: true }),
         Animated.spring(contentSlide, { toValue: 0, tension: 130, friction: 16, useNativeDriver: true }),
      ]).start();

      const bounce = Animated.loop(
         Animated.sequence([
            Animated.timing(iconBounce, { toValue: -10, duration: 600, useNativeDriver: true }),
            Animated.timing(iconBounce, { toValue: 0, duration: 600, useNativeDriver: true }),
         ]),
      );
      bounce.start();
      return () => bounce.stop();
   }, []);

   const openSettings = () => {
      if (Platform.OS === 'ios') {
         Linking.openURL('app-settings:');
      } else {
         Linking.openSettings();
      }
   };

   const handleRetry = async () => {
      if (isBlocked) {
         openSettings();
         // After returning from Settings, recheck
         setTimeout(() => recheckPermission(), 1500);
      } else {
         await requestPermission();
      }
   };

   return (
      <View style={styles.root}>
         <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

         <Animated.View
            style={[
               styles.content,
               { opacity: contentFade, transform: [{ translateY: contentSlide }] },
            ]}
         >
            {/* Icon */}
            <Animated.Text
               style={[styles.icon, { transform: [{ translateY: iconBounce }] }]}
            >
               {isBlocked ? '🚫' : '📍'}
            </Animated.Text>

            {/* Title */}
            <Text style={styles.title}>
               {isBlocked ? 'Location Blocked' : 'Location Required'}
            </Text>

            {/* Description */}
            <Text style={styles.description}>
               {isBlocked
                  ? `Nagar needs location access to verify field visits, but it has been permanently denied.\n\nPlease go to Settings → Nagar → Location and set it to "While Using the App".`
                  : `Nagar needs access to your location to:\n\n• Verify that you've visited each route stop\n• Show your position on the manager's Live Map\n\nYour location is only tracked while the app is open.`}
            </Text>

            {/* Steps for blocked */}
            {isBlocked && (
               <View style={styles.stepsCard}>
                  <StepRow num="1" text="Open your device Settings" />
                  <StepRow num="2" text='Find "Nagar" in the app list' />
                  <StepRow num="3" text='Tap "Location"' />
                  <StepRow num="4" text='"While Using the App"' />
               </View>
            )}

            {/* CTA button */}
            <TouchableOpacity
               style={styles.ctaBtn}
               onPress={handleRetry}
               activeOpacity={0.85}
            >
               <Text style={styles.ctaBtnText}>
                  {isBlocked ? '⚙️  Open Settings' : '📍  Allow Location'}
               </Text>
            </TouchableOpacity>

            {/* Secondary — skip for now (limited functionality warning) */}
            {!isBlocked && (
               <TouchableOpacity
                  style={styles.skipBtn}
                  onPress={onGranted}
               >
                  <Text style={styles.skipText}>
                     Continue without location (reduced functionality)
                  </Text>
               </TouchableOpacity>
            )}

            <Text style={styles.privacyNote}>
               📄 Your location data is never sold or shared. Read our Privacy Policy for details.
            </Text>
         </Animated.View>
      </View>
   );
};

const StepRow: React.FC<{ num: string; text: string }> = ({ num, text }) => (
   <View style={stepStyles.row}>
      <View style={stepStyles.numBubble}>
         <Text style={stepStyles.num}>{num}</Text>
      </View>
      <Text style={stepStyles.text}>{text}</Text>
   </View>
);

const stepStyles = StyleSheet.create({
   row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
   numBubble: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: '#4F46E5',
      alignItems: 'center',
      justifyContent: 'center',
   },
   num: { fontSize: 12, fontWeight: '800', color: '#fff' },
   text: { fontSize: 13, color: '#475569', flex: 1 },
});

const styles = StyleSheet.create({
   root: {
      flex: 1,
      backgroundColor: '#F8FAFC',
      justifyContent: 'center',
   },
   content: {
      paddingHorizontal: 28,
      alignItems: 'center',
   },
   icon: {
      fontSize: 64,
      marginBottom: 20,
   },
   title: {
      fontSize: 24,
      fontWeight: '800',
      color: '#0F172A',
      marginBottom: 14,
      letterSpacing: -0.3,
      textAlign: 'center',
   },
   description: {
      fontSize: 14,
      color: '#475569',
      lineHeight: 22,
      textAlign: 'center',
      marginBottom: 20,
   },
   stepsCard: {
      width: '100%',
      backgroundColor: '#fff',
      borderRadius: 14,
      padding: 16,
      marginBottom: 20,
      borderWidth: 1,
      borderColor: '#E2E8F0',
   },
   ctaBtn: {
      width: '100%',
      height: 54,
      backgroundColor: '#4F46E5',
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#4F46E5',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
      elevation: 7,
      marginBottom: 12,
   },
   ctaBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
   skipBtn: { paddingVertical: 10, marginBottom: 16 },
   skipText: { fontSize: 13, color: '#94a3b8', textAlign: 'center' },
   privacyNote: {
      fontSize: 11,
      color: '#94a3b8',
      textAlign: 'center',
      lineHeight: 16,
      paddingHorizontal: 12,
   },
});

export default LocationPermissionScreen;
