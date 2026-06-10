// screens/ConsentScreen.tsx
// Play Store requirement — must be shown once before any location data is collected.
// Re-shown if CONSENT_VERSION bumps (policy update).

import React, { useRef, useEffect } from 'react';
import {
   View,
   Text,
   ScrollView,
   TouchableOpacity,
   StyleSheet,
   Animated,
   Platform,
   StatusBar,
   Linking,
   Image,
} from 'react-native';
import { router } from 'expo-router';
import { useConsentStore } from '../store/consentStore';

// ─── Data points we explain to the user ──────────────────────────────────────
const DATA_POINTS = [
   {
      icon: '📍',
      title: 'Location',
      detail: 'Your GPS coordinates while on duty, to verify field visits.',
   },
   {
      icon: '🗓️',
      title: 'Assignments',
      detail: 'Routes and visit records tied to your employee profile.',
   },
   {
      icon: '🕐',
      title: 'Activity Timestamps',
      detail: 'Check-in and check-out times at each route stop.',
   },
   {
      icon: '🔒',
      title: 'Secure Storage',
      detail: 'All data is encrypted in transit (HTTPS) and at rest.',
   },
];

const ConsentScreen: React.FC = () => {
   const { giveConsent } = useConsentStore();

   // Entrance animations
   const headerAnim  = useRef(new Animated.Value(0)).current;
   const cardAnim    = useRef(new Animated.Value(40)).current;
   const cardOpacity = useRef(new Animated.Value(0)).current;
   const btnScale    = useRef(new Animated.Value(0.92)).current;
   const btnOpacity  = useRef(new Animated.Value(0)).current;

   useEffect(() => {
      Animated.sequence([
         Animated.timing(headerAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
         Animated.parallel([
            Animated.spring(cardAnim, { toValue: 0, tension: 130, friction: 16, useNativeDriver: true }),
            Animated.timing(cardOpacity, { toValue: 1, duration: 350, useNativeDriver: true }),
         ]),
         Animated.parallel([
            Animated.spring(btnScale, { toValue: 1, tension: 160, friction: 14, useNativeDriver: true }),
            Animated.timing(btnOpacity, { toValue: 1, duration: 250, useNativeDriver: true }),
         ]),
      ]).start();
   }, []);

   const handleAgree = async () => {
      // Animate button press
      Animated.sequence([
         Animated.spring(btnScale, { toValue: 0.95, useNativeDriver: true, tension: 300, friction: 20 }),
         Animated.spring(btnScale, { toValue: 1,    useNativeDriver: true, tension: 300, friction: 20 }),
      ]).start();

      await giveConsent();
      router.replace('/assignments');
   };

   const openPrivacy = () => router.push('/privacy');

   return (
      <View style={styles.root}>
         <StatusBar barStyle="light-content" backgroundColor="#4F46E5" />

         {/* ── Purple header ─────────────────────────────────────────── */}
         <Animated.View style={[styles.header, { opacity: headerAnim }]}>
            <View style={styles.logoRing}>
               <Image
                  source={require('../assets/icon-1024.png')}
                  style={styles.logoImage}
                  resizeMode="contain"
               />
            </View>
            <Text style={styles.headerTitle}>Before we begin</Text>
            <Text style={styles.headerSub}>
               CoCoTrack collects the following data to enable field tracking.
               Please review how your data is used.
            </Text>
         </Animated.View>

         <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
         >
            {/* ── Data usage cards ──────────────────────────────────── */}
            <Animated.View
               style={[
                  styles.dataCard,
                  { opacity: cardOpacity, transform: [{ translateY: cardAnim }] },
               ]}
            >
               <Text style={styles.cardTitle}>What we collect</Text>
               {DATA_POINTS.map((item, i) => (
                  <DataRow key={i} icon={item.icon} title={item.title} detail={item.detail} />
               ))}
            </Animated.View>

            {/* ── Purpose statement ─────────────────────────────────── */}
            <Animated.View
               style={[
                  styles.purposeCard,
                  { opacity: cardOpacity, transform: [{ translateY: cardAnim }] },
               ]}
            >
               <Text style={styles.purposeIcon}>🎯</Text>
               <Text style={styles.purposeText}>
                  This data is used <Text style={styles.bold}>only</Text> by your employer
                  to manage field operations. It is never sold or shared with third parties.
                  You can request deletion by contacting your HR department.
               </Text>
            </Animated.View>

            {/* ── Privacy policy link ───────────────────────────────── */}
            <TouchableOpacity onPress={openPrivacy} style={styles.privacyLink}>
               <Text style={styles.privacyLinkText}>📄  Read full Privacy Policy</Text>
            </TouchableOpacity>

            {/* ── Agree button ──────────────────────────────────────── */}
            <Animated.View
               style={[
                  styles.btnWrap,
                  { opacity: btnOpacity, transform: [{ scale: btnScale }] },
               ]}
            >
               <TouchableOpacity
                  style={styles.agreeBtn}
                  onPress={handleAgree}
                  activeOpacity={0.9}
               >
                  <Text style={styles.agreeBtnText}>✓  I Understand &amp; Agree</Text>
               </TouchableOpacity>

               <Text style={styles.legalNote}>
                  By tapping "I Understand &amp; Agree" you confirm you are at least 18 years old
                  and accept the data practices described above and in the Privacy Policy.
               </Text>
            </Animated.View>
         </ScrollView>
      </View>
   );
};

// ─── Data row ─────────────────────────────────────────────────────────────────
const DataRow: React.FC<{ icon: string; title: string; detail: string }> = ({ icon, title, detail }) => (
   <View style={rowStyles.row}>
      <View style={rowStyles.iconWrap}>
         <Text style={rowStyles.icon}>{icon}</Text>
      </View>
      <View style={rowStyles.text}>
         <Text style={rowStyles.title}>{title}</Text>
         <Text style={rowStyles.detail}>{detail}</Text>
      </View>
   </View>
);

const rowStyles = StyleSheet.create({
   row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: '#F1F5F9',
   },
   iconWrap: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: '#EEF2FF',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
   },
   icon: { fontSize: 18 },
   text: { flex: 1 },
   title: { fontSize: 14, fontWeight: '700', color: '#0F172A', marginBottom: 2 },
   detail: { fontSize: 13, color: '#64748b', lineHeight: 18 },
});

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
   root: { flex: 1, backgroundColor: '#F8FAFC' },

   header: {
      backgroundColor: '#4F46E5',
      paddingTop: Platform.OS === 'ios' ? 60 : 48,
      paddingBottom: 32,
      paddingHorizontal: 24,
      alignItems: 'center',
   },
   logoRing: {
      width: 100,
      height: 100,
      borderRadius: 28,
      backgroundColor: 'rgba(255,255,255,0.2)',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.15,
      shadowRadius: 16,
      elevation: 8,
   },
   logoImage: {
      width: 80,
      height: 80,
      borderRadius: 20,
   },
   headerTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: '#fff',
      letterSpacing: -0.3,
      marginBottom: 8,
   },
   headerSub: {
      fontSize: 14,
      color: 'rgba(255,255,255,0.8)',
      textAlign: 'center',
      lineHeight: 20,
   },

   scroll: { flex: 1 },
   scrollContent: { padding: 20, paddingBottom: 48 },

   dataCard: {
      backgroundColor: '#fff',
      borderRadius: 18,
      padding: 18,
      marginBottom: 14,
      shadowColor: '#4F46E5',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.07,
      shadowRadius: 12,
      elevation: 3,
      borderWidth: 1,
      borderColor: '#EEF2FF',
   },
   cardTitle: {
      fontSize: 13,
      fontWeight: '700',
      color: '#94a3b8',
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      marginBottom: 6,
   },

   purposeCard: {
      backgroundColor: '#FFF7ED',
      borderRadius: 14,
      padding: 16,
      marginBottom: 14,
      flexDirection: 'row',
      gap: 12,
      alignItems: 'flex-start',
      borderWidth: 1,
      borderColor: '#FED7AA',
   },
   purposeIcon: { fontSize: 20, flexShrink: 0 },
   purposeText: { flex: 1, fontSize: 13, color: '#92400E', lineHeight: 20 },
   bold: { fontWeight: '700' },

   privacyLink: {
      alignItems: 'center',
      paddingVertical: 12,
      marginBottom: 8,
   },
   privacyLinkText: { fontSize: 14, color: '#4F46E5', fontWeight: '600' },

   btnWrap: { marginTop: 4 },
   agreeBtn: {
      backgroundColor: '#4F46E5',
      borderRadius: 16,
      height: 56,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#4F46E5',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.35,
      shadowRadius: 12,
      elevation: 8,
      marginBottom: 14,
   },
   agreeBtnText: { fontSize: 16, fontWeight: '800', color: '#fff', letterSpacing: 0.3 },
   legalNote: {
      fontSize: 11,
      color: '#94a3b8',
      textAlign: 'center',
      lineHeight: 16,
      paddingHorizontal: 8,
   },
});

export default ConsentScreen;
