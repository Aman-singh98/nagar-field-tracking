import React, { useRef, useEffect, useState } from 'react';
import {
   View,
   Text,
   StyleSheet,
   TouchableOpacity,
   TouchableWithoutFeedback,
   Animated,
   Alert,
   ScrollView,
   StatusBar,
   Modal,
   Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import useAuthStore from '../store/authStore';
import { useTrackingStore } from '../store/trackingStore';
import { socketService } from '../services/socketService';
import { format, parseISO } from 'date-fns';

// Role display config
const ROLE_CONFIG: Record<string, { label: string; color: string; bg: string; icon: string }> = {
   admin: { label: 'Admin', color: '#7C3AED', bg: '#F5F3FF', icon: '👑' },
   manager: { label: 'Manager', color: '#0369A1', bg: '#F0F9FF', icon: '🧑‍💼' },
   employee: { label: 'Employee', color: '#166534', bg: '#F0FDF4', icon: '👷' },
};

const ProfileScreen: React.FC = () => {
   const { user, logout } = useAuthStore();
   const [loggingOut, setLoggingOut] = useState(false);
   const [showConfirm, setShowConfirm] = useState(false);

   // Entrance animations
   const avatarScale = useRef(new Animated.Value(0.7)).current;
   const avatarOpacity = useRef(new Animated.Value(0)).current;
   const cardSlide = useRef(new Animated.Value(30)).current;
   const cardOpacity = useRef(new Animated.Value(0)).current;

   useEffect(() => {
      Animated.sequence([
         Animated.parallel([
            Animated.spring(avatarScale, { toValue: 1, tension: 160, friction: 12, useNativeDriver: true }),
            Animated.timing(avatarOpacity, { toValue: 1, duration: 350, useNativeDriver: true }),
         ]),
         Animated.parallel([
            Animated.spring(cardSlide, { toValue: 0, tension: 140, friction: 16, useNativeDriver: true }),
            Animated.timing(cardOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
         ]),
      ]).start();
   }, []);

   // Logout button press animation
   const btnScale = useRef(new Animated.Value(1)).current;
   const onBtnIn = () => Animated.spring(btnScale, { toValue: 0.97, useNativeDriver: true, tension: 300, friction: 20 }).start();
   const onBtnOut = () => Animated.spring(btnScale, { toValue: 1, useNativeDriver: true, tension: 300, friction: 20 }).start();

   if (!user) return null;



   const role = ROLE_CONFIG[user.role] ?? ROLE_CONFIG.employee;
   const initials = user.name
      .split(' ')
      .map(w => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

   const lastLogin = (() => {
      try { return format(parseISO(user.lastLoginAt), 'MMM d, yyyy · h:mm a'); }
      catch { return 'Unknown'; }
   })();

   const handleLogout = async () => {
      setShowConfirm(false);
      setLoggingOut(true);
      try {
         // Stop location tracking and socket if active
         await useTrackingStore.getState().stopTracking();
         socketService.disconnect();

         await logout();
      } finally {
         setLoggingOut(false);
      }
   };





   return (
      <SafeAreaView style={styles.root} edges={['top']}>
         <StatusBar barStyle="dark-content" backgroundColor="#F5F1EB" />

         {/* ── Header ──────────────────────────────────────────────────── */}
         <View style={styles.header}>
            <View style={styles.headerBrand}>
               <View style={styles.logoRing}>
                  <Image
                     source={require('../assets/icon-1024.png')}
                     style={styles.logoImage}
                     resizeMode="contain"
                  />
               </View>
               <View>
                  <Text style={styles.brandName}>CoCoTrack</Text>
                  <Text style={styles.brandTagline}>Field Management System</Text>
               </View>
            </View>
            <Text style={styles.headerTitle}>My Profile</Text>
         </View>

         <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

            {/* ── Avatar + name hero ───────────────────────────────────── */}
            <Animated.View style={[styles.hero, { opacity: avatarOpacity, transform: [{ scale: avatarScale }] }]}>
               {/* Large avatar circle */}
               <View style={styles.avatarRing}>
                  <View style={styles.avatar}>
                     <Text style={styles.avatarText}>{initials}</Text>
                  </View>
               </View>
               {/* Active indicator */}
               <View style={styles.activeDot} />

               <Text style={styles.heroName}>{user.name}</Text>
               <Text style={styles.heroEmail}>{user.email}</Text>

               {/* Role badge */}
               <View style={[styles.roleBadge, { backgroundColor: role.bg, borderColor: role.color + '33' }]}>
                  <Text style={styles.roleIcon}>{role.icon}</Text>
                  <Text style={[styles.roleText, { color: role.color }]}>{role.label}</Text>
               </View>
            </Animated.View>

            {/* ── Info cards ───────────────────────────────────────────── */}
            <Animated.View style={[styles.section, { opacity: cardOpacity, transform: [{ translateY: cardSlide }] }]}>
               <Text style={styles.sectionLabel}>Account Details</Text>

               <View style={styles.infoCard}>
                  <InfoRow icon="👤" label="Full Name" value={user.name} />
                  <InfoRow icon="✉️" label="Email" value={user.email} divider />
                  <InfoRow icon="🏢" label="Role" value={role.label} divider />
                  <InfoRow icon="🕐" label="Last Login" value={lastLogin} divider />
                  <InfoRow
                     icon="🔵"
                     label="Account Status"
                     value={user.isActive ? 'Active' : 'Inactive'}
                     valueColor={user.isActive ? '#16a34a' : '#dc2626'}
                     divider
                  />
               </View>
            </Animated.View>

            {/* ── App info ─────────────────────────────────────────────── */}
            <Animated.View style={[styles.section, { opacity: cardOpacity, transform: [{ translateY: cardSlide }] }]}>
               <Text style={styles.sectionLabel}>App</Text>
               <View style={styles.infoCard}>
                  <InfoRow icon="📱" label="App Version" value="1.0.0" />
                  <InfoRow icon="🔒" label="Privacy Policy" value="View →" onPress={() => router.push('/privacy')} divider pressable />
               </View>
            </Animated.View>

            {/* ── Logout button ─────────────────────────────────────────── */}
            <Animated.View style={[styles.section, { opacity: cardOpacity, transform: [{ translateY: cardSlide }] }]}>
               <TouchableWithoutFeedback
                  onPress={() => setShowConfirm(true)}
                  onPressIn={onBtnIn}
                  onPressOut={onBtnOut}
                  disabled={loggingOut}
               >
                  <Animated.View style={[styles.logoutBtn, { transform: [{ scale: btnScale }] }]}>
                     {loggingOut ? (
                        <Text style={styles.logoutBtnText}>Signing out…</Text>
                     ) : (
                        <>
                           <Text style={styles.logoutBtnIcon}>🚪</Text>
                           <Text style={styles.logoutBtnText}>Sign Out</Text>
                        </>
                     )}
                  </Animated.View>
               </TouchableWithoutFeedback>
               <Text style={styles.logoutNote}>
                  You'll need to sign in again to access your assignments.
               </Text>
            </Animated.View>

         </ScrollView>

         {/* ── Logout confirmation modal ─────────────────────────────── */}
         <LogoutModal
            visible={showConfirm}
            userName={user.name.split(' ')[0]}
            onConfirm={handleLogout}
            onCancel={() => setShowConfirm(false)}
         />
      </SafeAreaView>
   );
};

// ─── Info row ─────────────────────────────────────────────────────────────────
interface InfoRowProps {
   icon: string;
   label: string;
   value: string;
   valueColor?: string;
   divider?: boolean;
   pressable?: boolean;
   onPress?: () => void;
}

const InfoRow: React.FC<InfoRowProps> = ({ icon, label, value, valueColor, divider, pressable, onPress }) => {
   const inner = (
      <View style={[infoStyles.row, divider && infoStyles.divider]}>
         <View style={infoStyles.iconWrap}>
            <Text style={infoStyles.icon}>{icon}</Text>
         </View>
         <Text style={infoStyles.label}>{label}</Text>
         <Text style={[infoStyles.value, valueColor ? { color: valueColor, fontWeight: '700' } : {}]} numberOfLines={1}>
            {value}
         </Text>
      </View>
   );
   if (pressable && onPress) {
      return <TouchableOpacity onPress={onPress} activeOpacity={0.7}>{inner}</TouchableOpacity>;
   }
   return inner;
};

const infoStyles = StyleSheet.create({
   row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 13,
      paddingHorizontal: 16,
      gap: 12,
   },
   divider: { borderTopWidth: 1, borderTopColor: '#F1F5F9' },
   iconWrap: {
      width: 32, height: 32, borderRadius: 10,
      backgroundColor: '#F8FAFC',
      alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
   },
   icon: { fontSize: 15 },
   label: { flex: 1, fontSize: 14, color: '#475569', fontWeight: '500' },
   value: { fontSize: 13, color: '#0F172A', fontWeight: '600', maxWidth: '45%', textAlign: 'right' },
});

// ─── Logout confirmation modal ─────────────────────────────────────────────────
const LogoutModal: React.FC<{
   visible: boolean;
   userName: string;
   onConfirm: () => void;
   onCancel: () => void;
}> = ({ visible, userName, onConfirm, onCancel }) => {
   const slideAnim = useRef(new Animated.Value(100)).current;
   const bgAnim = useRef(new Animated.Value(0)).current;

   useEffect(() => {
      if (visible) {
         Animated.parallel([
            Animated.spring(slideAnim, { toValue: 0, tension: 160, friction: 16, useNativeDriver: true }),
            Animated.timing(bgAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
         ]).start();
      } else {
         Animated.parallel([
            Animated.timing(slideAnim, { toValue: 100, duration: 200, useNativeDriver: true }),
            Animated.timing(bgAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
         ]).start();
      }
   }, [visible]);

   if (!visible) return null;

   return (
      <Modal transparent animationType="none" onRequestClose={onCancel}>
         <Animated.View style={[modalS.overlay, { opacity: bgAnim }]}>
            <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onCancel} />
            <Animated.View style={[modalS.sheet, { transform: [{ translateY: slideAnim }] }]}>
               {/* Handle bar */}
               <View style={modalS.handle} />

               <Text style={modalS.icon}>👋</Text>
               <Text style={modalS.title}>Sign out, {userName}?</Text>
               <Text style={modalS.body}>
                  You'll be logged out of CoCoTrack. Your assignments and data are safe — just sign back in when you're ready.
               </Text>

               {/* Confirm */}
               <TouchableOpacity style={modalS.confirmBtn} onPress={onConfirm} activeOpacity={0.85}>
                  <Text style={modalS.confirmText}>Yes, Sign Out</Text>
               </TouchableOpacity>

               {/* Cancel */}
               <TouchableOpacity style={modalS.cancelBtn} onPress={onCancel} activeOpacity={0.7}>
                  <Text style={modalS.cancelText}>Cancel</Text>
               </TouchableOpacity>
            </Animated.View>
         </Animated.View>
      </Modal>
   );
};

const modalS = StyleSheet.create({
   overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.45)',
      justifyContent: 'flex-end',
   },
   sheet: {
      backgroundColor: '#fff',
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      paddingHorizontal: 24,
      paddingBottom: 40,
      paddingTop: 16,
      alignItems: 'center',
   },
   handle: {
      width: 40, height: 4, borderRadius: 2,
      backgroundColor: '#E2E8F0',
      marginBottom: 24,
   },
   icon: { fontSize: 44, marginBottom: 12 },
   title: { fontSize: 22, fontWeight: '800', color: '#0F172A', marginBottom: 10, letterSpacing: -0.3 },
   body: { fontSize: 14, color: '#64748B', textAlign: 'center', lineHeight: 22, marginBottom: 28, paddingHorizontal: 8 },
   confirmBtn: {
      width: '100%', height: 54, backgroundColor: '#DC2626',
      borderRadius: 16, alignItems: 'center', justifyContent: 'center',
      marginBottom: 10,
      shadowColor: '#DC2626', shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.28, shadowRadius: 10, elevation: 5,
   },
   confirmText: { fontSize: 16, fontWeight: '700', color: '#fff' },
   cancelBtn: { width: '100%', height: 50, alignItems: 'center', justifyContent: 'center' },
   cancelText: { fontSize: 15, color: '#64748B', fontWeight: '600' },
});

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
   root: { flex: 1, backgroundColor: '#F5F1EB' },
   header: {
      paddingHorizontal: 20,
      paddingTop: 10,
      paddingBottom: 6,
      backgroundColor: '#F5F1EB',
   },
   headerBrand: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 10,
   },
   logoRing: {
      width: 40,
      height: 40,
      borderRadius: 11,
      backgroundColor: 'rgba(79,70,229,0.06)',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#4F46E5',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.12,
      shadowRadius: 6,
      elevation: 3,
   },
   logoImage: { width: 30, height: 30, borderRadius: 8 },
   brandName: { fontSize: 15, fontWeight: '800', color: '#1E1B4B', letterSpacing: -0.3 },
   brandTagline: { fontSize: 11, color: '#6366F1', fontWeight: '500' },
   headerTitle: { fontSize: 26, fontWeight: '800', color: '#0F172A', letterSpacing: -0.5 },

   scroll: { paddingBottom: 48 },

   // Hero section
   hero: {
      alignItems: 'center',
      paddingVertical: 28,
      paddingHorizontal: 24,
   },
   avatarRing: {
      width: 96, height: 96,
      borderRadius: 32,
      backgroundColor: 'rgba(79,70,229,0.12)',
      alignItems: 'center', justifyContent: 'center',
      marginBottom: 14,
   },
   avatar: {
      width: 78, height: 78, borderRadius: 26,
      backgroundColor: '#4F46E5',
      alignItems: 'center', justifyContent: 'center',
      shadowColor: '#4F46E5', shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.35, shadowRadius: 12, elevation: 8,
   },
   avatarText: { fontSize: 28, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
   activeDot: {
      width: 14, height: 14, borderRadius: 7,
      backgroundColor: '#16a34a',
      borderWidth: 2, borderColor: '#F5F1EB',
      position: 'absolute', top: 78, right: '32%',
   },
   heroName: { fontSize: 22, fontWeight: '800', color: '#0F172A', letterSpacing: -0.3, marginBottom: 4 },
   heroEmail: { fontSize: 14, color: '#64748B', marginBottom: 14, fontWeight: '400' },
   roleBadge: {
      flexDirection: 'row', alignItems: 'center', gap: 6,
      paddingHorizontal: 14, paddingVertical: 6,
      borderRadius: 20, borderWidth: 1,
   },
   roleIcon: { fontSize: 14 },
   roleText: { fontSize: 13, fontWeight: '700', letterSpacing: 0.2 },

   // Sections
   section: { paddingHorizontal: 16, marginBottom: 10 },
   sectionLabel: { fontSize: 11, fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, marginLeft: 4 },

   infoCard: {
      backgroundColor: '#fff',
      borderRadius: 18,
      overflow: 'hidden',
      shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
      borderWidth: 1, borderColor: '#F0EBE1',
   },

   // Logout button
   logoutBtn: {
      height: 56,
      backgroundColor: '#FEF2F2',
      borderRadius: 18,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      borderWidth: 1.5,
      borderColor: '#FCA5A5',
      shadowColor: '#DC2626', shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.1, shadowRadius: 8, elevation: 2,
   },
   logoutBtnIcon: { fontSize: 20 },
   logoutBtnText: { fontSize: 16, fontWeight: '700', color: '#DC2626', letterSpacing: 0.2 },
   logoutNote: { fontSize: 12, color: '#94A3B8', textAlign: 'center', marginTop: 10 },
});

export default ProfileScreen;
