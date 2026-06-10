import React, { useCallback, useRef, useEffect } from 'react';
import {
   View,
   Text,
   StyleSheet,
   RefreshControl,
   ListRenderItem,
   Animated,
   StatusBar,
   Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import AssignmentCard from '../components/assignments/AssignmentCard';
import DateFilter from '../components/assignments/DateFilter';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorBanner from '../components/common/ErrorBanner';
import TrackingStatusBadge from '../components/common/TrackingStatusBadge';
import { useAssignments } from '../hooks/useAssignments';
import { useFilterStore } from '../store/filterStore';
import { useLocationPermission } from '../hooks/useLocationPermission';
import { Assignment } from '../types/assignment';
import LocationPermissionScreen from './LocationPermissionScreen';
import useAuthStore from '../store/authStore';

// ─── Warm brand palette ───────────────────────────────────────────────────────
const C = {
   bg: '#F5F1EB',   // warm cream — Zepto's exact feel
   card: '#FFFFFF',
   indigo: '#4F46E5',
   green: '#16a34a',
   amber: '#D97706',
   red: '#DC2626',
   text: '#0F172A',
   muted: '#64748B',
   faint: '#94A3B8',
   border: '#E8E3DA',
};

const AssignmentListScreen: React.FC = () => {
   const router = useRouter();
   const { user } = useAuthStore();
   const { selectedDate, setSelectedDate } = useFilterStore();
   const { assignments, isLoading, error, refetch } = useAssignments(selectedDate);
   const { status: permStatus, requestPermission, recheckPermission } = useLocationPermission();

   const scrollY = useRef(new Animated.Value(0)).current;
   const listOpacity = useRef(new Animated.Value(0)).current;
   const listTranslate = useRef(new Animated.Value(16)).current;

   useFocusEffect(
      useCallback(() => {
         refetch(); // screen pe focus aane pe fresh data lo
      }, [refetch])
   );

   useEffect(() => {
      if (!isLoading) {
         Animated.parallel([
            Animated.timing(listOpacity, { toValue: 1, duration: 320, useNativeDriver: true }),
            Animated.spring(listTranslate, { toValue: 0, tension: 160, friction: 18, useNativeDriver: true }),
         ]).start();
      }
   }, [isLoading]);

   const handleCardPress = useCallback(
      (id: string) => router.push(`/assignments/${id}`), [router],
   );

   const renderItem: ListRenderItem<Assignment> = useCallback(
      ({ item, index }) => (
         <AnimatedCard index={index}>
            <AssignmentCard assignment={item} onPress={handleCardPress} />
         </AnimatedCard>
      ),
      [handleCardPress],
   );

   const keyExtractor = useCallback((item: Assignment) => item.id, []);

   const totalStops = assignments.reduce((a, x) => a + x.routeCenters.length, 0);
   const visitedCount = assignments.reduce((a, x) => a + x.routeCenters.filter(c => c.visitStatus === 'visited').length, 0);
   const missedCount = assignments.reduce((a, x) => a + x.routeCenters.filter(c => c.visitStatus === 'skipped').length, 0);
   const pct = totalStops > 0 ? Math.round((visitedCount / totalStops) * 100) : 0;

   // Header shrinks on scroll
   const headerOpacity = scrollY.interpolate({ inputRange: [0, 40], outputRange: [1, 0], extrapolate: 'clamp' });

   if (permStatus !== 'checking' && permStatus !== 'granted') {
      return (
         <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
            <LocationPermissionScreen onGranted={recheckPermission} />
         </SafeAreaView>
      );
   }

   if (isLoading && assignments.length === 0) {
      return <LoadingSpinner message="Loading assignments..." />;
   }

   const firstName = user?.name?.split(' ')[0] ?? 'there';

   return (
      <SafeAreaView style={styles.root} edges={['top']}>
         <StatusBar barStyle="dark-content" backgroundColor={C.bg} />

         {/* ── Top brand bar ────────────────────────────────────────────── */}
         <View style={styles.topBar}>
            <View style={styles.topBarLeft}>
               <View style={styles.logoChip}>
                  <Image
                     source={require('../assets/icon-1024.png')}
                     style={styles.logoChipImage}
                     resizeMode="contain"
                  />
               </View>
               <View>
                  <Text style={styles.greetText}>Hey, {firstName} 👋</Text>
                  <View style={styles.trackingRow}>
                     <TrackingStatusBadge permissionStatus={permStatus} onPress={requestPermission} />
                  </View>
               </View>
            </View>
            <View style={styles.countBubble}>
               <Text style={styles.countBubbleNum}>{assignments.length}</Text>
               <Text style={styles.countBubbleLabel}>routes</Text>
            </View>
         </View>

         <Animated.FlatList
            data={assignments}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            showsVerticalScrollIndicator={false}
            onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
            scrollEventThrottle={16}
            refreshControl={
               <RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={C.indigo} colors={[C.indigo]} />
            }
            ListHeaderComponent={
               <>
                  {/* ── Date filter ─────────────────────────────────────── */}
                  <DateFilter selectedDate={selectedDate} onChange={setSelectedDate} />

                  {/* ── Error ───────────────────────────────────────────── */}
                  {error && <ErrorBanner message={error} onRetry={refetch} />}

                  {/* ── Today's summary hero card ────────────────────────── */}
                  {assignments.length > 0 && (
                     <Animated.View style={[styles.heroCard, { opacity: headerOpacity }]}>
                        <View style={styles.heroLeft}>
                           <Text style={styles.heroTitle}>Today's Progress</Text>
                           <Text style={styles.heroPct}>{pct}%</Text>
                           <Text style={styles.heroSub}>{visitedCount} of {totalStops} stops done</Text>
                           {/* Progress bar */}
                           <View style={styles.heroTrack}>
                              <View style={[styles.heroFill, {
                                 width: `${pct}%`,
                                 backgroundColor: pct === 100 ? C.green : C.indigo,
                              }]} />
                           </View>
                        </View>
                        <View style={styles.heroRight}>
                           <StatBubble value={assignments.length} label="Routes" color="#EEF2FF" text={C.indigo} />
                           <StatBubble value={visitedCount} label="Done" color="#DCFCE7" text={C.green} />
                           <StatBubble value={missedCount} label="Missed" color="#FEE2E2" text={C.red} />
                        </View>
                     </Animated.View>
                  )}

                  {/* ── Section header ───────────────────────────────────── */}
                  {assignments.length > 0 && (
                     <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Your Routes</Text>
                        <Text style={styles.sectionCount}>{assignments.length} assignments</Text>
                     </View>
                  )}
               </>
            }
            ListEmptyComponent={<EmptyState />}
            contentContainerStyle={assignments.length === 0 ? styles.emptyOuter : styles.listContent}
         />
      </SafeAreaView>
   );
};

// ─── Stat bubble (inside hero card) ──────────────────────────────────────────
const StatBubble: React.FC<{ value: number; label: string; color: string; text: string }> = ({ value, label, color, text }) => (
   <View style={[statStyles.bubble, { backgroundColor: color }]}>
      <Text style={[statStyles.value, { color: text }]}>{value}</Text>
      <Text style={[statStyles.label, { color: text }]}>{label}</Text>
   </View>
);
const statStyles = StyleSheet.create({
   bubble: { borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12, alignItems: 'center', marginBottom: 6, minWidth: 60 },
   value: { fontSize: 20, fontWeight: '800' },
   label: { fontSize: 10, fontWeight: '600', marginTop: 1 },
});

// ─── Staggered card animation ─────────────────────────────────────────────────
const AnimatedCard: React.FC<{ index: number; children: React.ReactNode }> = ({ index, children }) => {
   const opacity = useRef(new Animated.Value(0)).current;
   const translateY = useRef(new Animated.Value(20)).current;
   useEffect(() => {
      Animated.parallel([
         Animated.timing(opacity, { toValue: 1, duration: 280, delay: index * 55, useNativeDriver: true }),
         Animated.spring(translateY, { toValue: 0, tension: 120, friction: 14, delay: index * 55, useNativeDriver: true }),
      ]).start();
   }, []);
   return <Animated.View style={{ opacity, transform: [{ translateY }] }}>{children}</Animated.View>;
};

// ─── Empty state ──────────────────────────────────────────────────────────────
const EmptyState: React.FC = () => {
   const bounce = useRef(new Animated.Value(0)).current;
   const fade = useRef(new Animated.Value(0)).current;
   useEffect(() => {
      Animated.timing(fade, { toValue: 1, duration: 400, useNativeDriver: true }).start();
      Animated.loop(
         Animated.sequence([
            Animated.timing(bounce, { toValue: -12, duration: 650, useNativeDriver: true }),
            Animated.timing(bounce, { toValue: 0, duration: 650, useNativeDriver: true }),
         ]),
      ).start();
   }, []);
   return (
      <Animated.View style={[emptyS.wrap, { opacity: fade }]}>
         <Animated.Text style={[emptyS.icon, { transform: [{ translateY: bounce }] }]}>🗺️</Animated.Text>
         <Text style={emptyS.title}>No route assigned</Text>
         <Text style={emptyS.sub}>You have no assignments for this date.{'\n'}Contact your manager if you expected a route.</Text>
         <View style={emptyS.tip}>
            <Text style={emptyS.tipIcon}>💡</Text>
            <Text style={emptyS.tipText}>Try a different date using the filter above.</Text>
         </View>
      </Animated.View>
   );
};
const emptyS = StyleSheet.create({
   wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 48, paddingHorizontal: 32 },
   icon: { fontSize: 60, marginBottom: 20 },
   title: { fontSize: 22, fontWeight: '800', color: C.text, marginBottom: 10, letterSpacing: -0.3 },
   sub: { fontSize: 14, color: C.faint, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
   tip: { flexDirection: 'row', gap: 8, backgroundColor: '#EEF2FF', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#C7D2FE' },
   tipIcon: { fontSize: 16 },
   tipText: { flex: 1, fontSize: 13, color: '#4338CA', lineHeight: 19 },
});

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
   root: { flex: 1, backgroundColor: C.bg },

   // Top bar
   topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 18,
      paddingTop: 10,
      paddingBottom: 12,
      backgroundColor: C.bg,
   },
   topBarLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
   logoChip: {
      width: 44, height: 44, borderRadius: 14,
      backgroundColor: 'rgba(79,70,229,0.06)',
      alignItems: 'center', justifyContent: 'center',
      shadowColor: C.indigo, shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.18, shadowRadius: 8, elevation: 5,
      borderWidth: 1, borderColor: 'rgba(79,70,229,0.1)',
   },
   logoChipImage: { width: 32, height: 32, borderRadius: 9 },
   greetText: { fontSize: 16, fontWeight: '700', color: C.text, letterSpacing: -0.2 },
   trackingRow: { marginTop: 3 },

   // Count bubble (top right)
   countBubble: {
      backgroundColor: C.card,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 8,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 3,
      borderWidth: 1,
      borderColor: C.border,
   },
   countBubbleNum: { fontSize: 20, fontWeight: '800', color: C.indigo },
   countBubbleLabel: { fontSize: 10, fontWeight: '600', color: C.muted, marginTop: -1 },

   // Hero summary card
   heroCard: {
      marginHorizontal: 16,
      marginTop: 14,
      marginBottom: 6,
      borderRadius: 20,
      backgroundColor: C.indigo,
      padding: 20,
      flexDirection: 'row',
      alignItems: 'flex-start',
      shadowColor: C.indigo,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.28,
      shadowRadius: 16,
      elevation: 8,
   },
   heroLeft: { flex: 1 },
   heroTitle: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.7)', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6 },
   heroPct: { fontSize: 44, fontWeight: '900', color: '#fff', lineHeight: 48, letterSpacing: -2 },
   heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2, marginBottom: 14 },
   heroTrack: { height: 5, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 3, overflow: 'hidden', width: '85%' },
   heroFill: { height: '100%', borderRadius: 3 },
   heroRight: { gap: 0, marginLeft: 12, alignItems: 'flex-end' },

   // Section header
   sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 18,
      paddingTop: 18,
      paddingBottom: 8,
   },
   sectionTitle: { fontSize: 18, fontWeight: '800', color: C.text, letterSpacing: -0.3 },
   sectionCount: { fontSize: 12, color: C.faint, fontWeight: '500' },

   listContent: { paddingBottom: 32 },
   emptyOuter: { flex: 1 },
});

export default AssignmentListScreen;
