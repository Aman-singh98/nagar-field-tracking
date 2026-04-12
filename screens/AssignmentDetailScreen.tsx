import React, { useCallback, useRef, useEffect } from 'react';
import {
   View,
   Text,
   FlatList,
   StyleSheet,
   TouchableOpacity,
   TouchableWithoutFeedback,
   ListRenderItem,
   Animated,
   StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import LiveMap from '../components/map/LiveMap';
import VisitBadge from '../components/assignments/VisitBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorBanner from '../components/common/ErrorBanner';
import { useAssignment } from '../hooks/useAssignment';
import { RouteCenter } from '../types/assignment';
import { formatDisplayDate, formatTime } from '../utils/dateHelpers';

const AssignmentDetailScreen: React.FC = () => {
   const { id } = useLocalSearchParams<{ id: string }>();
   const router = useRouter();
   const { assignment, isLoading, error, refetch } = useAssignment(id ?? '');

   // Entrance animation for the content below the map
   const contentSlide = useRef(new Animated.Value(30)).current;
   const contentFade = useRef(new Animated.Value(0)).current;

   useEffect(() => {
      if (assignment) {
         Animated.parallel([
            Animated.spring(contentSlide, { toValue: 0, tension: 140, friction: 16, useNativeDriver: true }),
            Animated.timing(contentFade, { toValue: 1, duration: 400, useNativeDriver: true }),
         ]).start();
      }
   }, [assignment]);

   // ─── Route stop row ─────────────────────────────────────────────────────
   const renderRouteCenter: ListRenderItem<RouteCenter> = useCallback(
      ({ item, index }) => <RouteCenterRow item={item} index={index} />,
      [],
   );

   const keyExtractor = useCallback((item: RouteCenter) => item.id, []);

   // ─── List header (map + meta) ────────────────────────────────────────────
   const ListHeader = useCallback(() => {
      if (!assignment) return null;

      const visited = assignment.routeCenters.filter((c) => c.visitStatus === 'Visited').length;
      const missed = assignment.routeCenters.filter((c) => c.visitStatus === 'Missed').length;
      const total = assignment.routeCenters.length;
      const pct = total > 0 ? Math.round((visited / total) * 100) : 0;

      const progressColor = missed > 0 ? '#dc2626' : pct === 100 ? '#16a34a' : '#4F46E5';

      return (
         <Animated.View style={{ opacity: contentFade, transform: [{ translateY: contentSlide }] }}>
            {/* Map */}
            <View style={styles.mapContainer}>
               <LiveMap routeCenters={assignment.routeCenters} />
            </View>

            {/* Meta card */}
            <View style={styles.metaCard}>
               {/* Title + status row */}
               <View style={styles.metaTitleRow}>
                  <Text style={styles.assignmentTitle} numberOfLines={2}>
                     {assignment.title}
                  </Text>
                  <StatusPill
                     status={assignment.status}
                  />
               </View>

               {/* Employee */}
               <View style={styles.infoRow}>
                  <View style={styles.infoChip}>
                     <Text style={styles.infoChipIcon}>👤</Text>
                     <Text style={styles.infoChipText}>{assignment.employeeName}</Text>
                  </View>
                  <View style={styles.infoChip}>
                     <Text style={styles.infoChipIcon}>📅</Text>
                     <Text style={styles.infoChipText}>
                        {formatDisplayDate(assignment.date + 'T00:00:00')}
                     </Text>
                  </View>
               </View>

               {/* Progress */}
               <View style={styles.progressSection}>
                  <View style={styles.progressLabelRow}>
                     <Text style={styles.progressLabel}>
                        {visited} of {total} stops visited
                     </Text>
                     <Text style={[styles.progressPct, { color: progressColor }]}>{pct}%</Text>
                  </View>
                  <View style={styles.progressTrack}>
                     <Animated.View
                        style={[
                           styles.progressFill,
                           { width: `${pct}%`, backgroundColor: progressColor },
                        ]}
                     />
                  </View>

                  {/* Mini stop summary chips */}
                  <View style={styles.stopChipRow}>
                     <MiniChip value={visited} label="Visited" color="#16a34a" bg="#dcfce7" />
                     <MiniChip
                        value={total - visited - missed}
                        label="Pending"
                        color="#d97706"
                        bg="#fef9c3"
                     />
                     <MiniChip value={missed} label="Missed" color="#dc2626" bg="#fee2e2" />
                  </View>
               </View>
            </View>

            {/* Section label */}
            <Text style={styles.sectionTitle}>Route stops ({total})</Text>
         </Animated.View>
      );
   }, [assignment, contentFade, contentSlide]);

   // ─── Loading / error states ──────────────────────────────────────────────
   if (isLoading) return <LoadingSpinner message="Loading assignment..." />;

   if (error) {
      return (
         <SafeAreaView style={styles.container}>
            <Header onBack={() => router.back()} title="Assignment" />
            <ErrorBanner message={error} onRetry={refetch} />
         </SafeAreaView>
      );
   }

   return (
      <SafeAreaView style={styles.container}>
         <StatusBar barStyle="dark-content" backgroundColor="#fff" />
         <Header onBack={() => router.back()} title={assignment?.title ?? 'Assignment Detail'} />

         <FlatList
            data={assignment?.routeCenters ?? []}
            renderItem={renderRouteCenter}
            keyExtractor={keyExtractor}
            ListHeaderComponent={ListHeader}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
         />
      </SafeAreaView>
   );
};

// ─── Header ───────────────────────────────────────────────────────────────────
const Header: React.FC<{ onBack: () => void; title: string }> = ({ onBack, title }) => {
   const scaleAnim = useRef(new Animated.Value(1)).current;

   const onPressIn = () =>
      Animated.spring(scaleAnim, { toValue: 0.9, useNativeDriver: true, tension: 300, friction: 20 }).start();
   const onPressOut = () =>
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 300, friction: 20 }).start();

   return (
      <View style={headerStyles.wrapper}>
         <TouchableWithoutFeedback onPress={onBack} onPressIn={onPressIn} onPressOut={onPressOut}>
            <Animated.View style={[headerStyles.backBtn, { transform: [{ scale: scaleAnim }] }]}>
               <Text style={headerStyles.backChevron}>‹</Text>
               <Text style={headerStyles.backLabel}>Back</Text>
            </Animated.View>
         </TouchableWithoutFeedback>

         <Text style={headerStyles.title} numberOfLines={1}>{title}</Text>

         <View style={{ width: 64 }} />
      </View>
   );
};

const headerStyles = StyleSheet.create({
   wrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 12,
      backgroundColor: '#ffffff',
      borderBottomWidth: 1,
      borderBottomColor: '#EEF0F6',
      gap: 8,
   },
   backBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      backgroundColor: '#EEF2FF',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 20,
      width: 64,
   },
   backChevron: {
      fontSize: 18,
      color: '#4F46E5',
      fontWeight: '700',
      lineHeight: 20,
      marginTop: -1,
   },
   backLabel: {
      fontSize: 13,
      color: '#4F46E5',
      fontWeight: '600',
   },
   title: {
      flex: 1,
      fontSize: 15,
      fontWeight: '700',
      color: '#0F172A',
      textAlign: 'center',
   },
});

// ─── Status pill ──────────────────────────────────────────────────────────────
const StatusPill: React.FC<{ status: string }> = ({ status }) => {
   const map: Record<string, { color: string; bg: string; border: string }> = {
      Active: { color: '#16a34a', bg: '#dcfce7', border: '#86efac' },
      Completed: { color: '#4F46E5', bg: '#EEF2FF', border: '#C7D2FE' },
      Pending: { color: '#d97706', bg: '#fef9c3', border: '#fde047' },
   };
   const s = map[status] ?? map.Pending;
   return (
      <View style={[pillStyles.pill, { backgroundColor: s.bg, borderColor: s.border }]}>
         <Text style={[pillStyles.text, { color: s.color }]}>{status}</Text>
      </View>
   );
};
const pillStyles = StyleSheet.create({
   pill: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 20,
      borderWidth: 1,
   },
   text: { fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },
});

// ─── Mini chip ────────────────────────────────────────────────────────────────
const MiniChip: React.FC<{ value: number; label: string; color: string; bg: string }> = ({
   value, label, color, bg,
}) => (
   <View style={[miniStyles.chip, { backgroundColor: bg }]}>
      <Text style={[miniStyles.value, { color }]}>{value}</Text>
      <Text style={[miniStyles.label, { color }]}>{label}</Text>
   </View>
);
const miniStyles = StyleSheet.create({
   chip: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: 10 },
   value: { fontSize: 16, fontWeight: '800' },
   label: { fontSize: 10, fontWeight: '600', marginTop: 1 },
});

// ─── Route center row ─────────────────────────────────────────────────────────
const RouteCenterRow: React.FC<{ item: RouteCenter; index: number }> = ({ item, index }) => {
   const fadeAnim = useRef(new Animated.Value(0)).current;
   const slideAnim = useRef(new Animated.Value(16)).current;

   useEffect(() => {
      Animated.parallel([
         Animated.timing(fadeAnim, { toValue: 1, duration: 280, delay: index * 50, useNativeDriver: true }),
         Animated.spring(slideAnim, { toValue: 0, tension: 130, friction: 14, delay: index * 50, useNativeDriver: true }),
      ]).start();
   }, []);

   const statusColors: Record<string, string> = {
      Visited: '#16a34a',
      Pending: '#d97706',
      Missed: '#dc2626',
   };
   const lineColor = statusColors[item.visitStatus] ?? '#94a3b8';

   return (
      <Animated.View
         style={[rowStyles.row, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
      >
         {/* Left accent line + number */}
         <View style={[rowStyles.indexCol]}>
            <View style={[rowStyles.indexBubble, { backgroundColor: lineColor + '1A', borderColor: lineColor + '44' }]}>
               <Text style={[rowStyles.indexText, { color: lineColor }]}>{index + 1}</Text>
            </View>
         </View>

         {/* Info */}
         <View style={rowStyles.info}>
            <Text style={rowStyles.name}>{item.name}</Text>
            {item.visitedAt ? (
               <View style={rowStyles.timeRow}>
                  <Text style={rowStyles.timeIcon}>🕐</Text>
                  <Text style={rowStyles.timeText}>Visited at {formatTime(item.visitedAt)}</Text>
               </View>
            ) : (
               <Text style={rowStyles.geofenceText}>
                  Radius: {item.geofenceRadius}m
               </Text>
            )}
         </View>

         <VisitBadge status={item.visitStatus} />
      </Animated.View>
   );
};

const rowStyles = StyleSheet.create({
   row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: '#ffffff',
      marginHorizontal: 16,
      marginVertical: 4,
      padding: 14,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: '#F1F5F9',
      shadowColor: '#4F46E5',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 1,
   },
   indexCol: { flexShrink: 0 },
   indexBubble: {
      width: 32,
      height: 32,
      borderRadius: 16,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
   },
   indexText: { fontSize: 13, fontWeight: '800' },
   info: { flex: 1 },
   name: { fontSize: 14, fontWeight: '600', color: '#1E293B' },
   timeRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
   timeIcon: { fontSize: 11 },
   timeText: { fontSize: 12, color: '#16a34a', fontWeight: '500' },
   geofenceText: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
});

// ─── Main styles ──────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
   container: { flex: 1, backgroundColor: '#F8FAFC' },
   mapContainer: {
      height: 260,
      backgroundColor: '#e2e8f0',
   },
   metaCard: {
      backgroundColor: '#ffffff',
      margin: 16,
      borderRadius: 18,
      padding: 18,
      shadowColor: '#4F46E5',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 4,
      borderWidth: 1,
      borderColor: '#EEF2FF',
   },
   metaTitleRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 10,
      marginBottom: 12,
   },
   assignmentTitle: {
      flex: 1,
      fontSize: 18,
      fontWeight: '800',
      color: '#0F172A',
      letterSpacing: -0.3,
      lineHeight: 24,
   },
   infoRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 16,
      flexWrap: 'wrap',
   },
   infoChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: '#F8FAFC',
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#EEF0F6',
   },
   infoChipIcon: { fontSize: 12 },
   infoChipText: { fontSize: 12, color: '#475569', fontWeight: '500' },
   progressSection: {},
   progressLabelRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 8,
   },
   progressLabel: { fontSize: 13, color: '#64748b', fontWeight: '500' },
   progressPct: { fontSize: 13, fontWeight: '800' },
   progressTrack: {
      height: 7,
      backgroundColor: '#F1F5F9',
      borderRadius: 4,
      overflow: 'hidden',
      marginBottom: 12,
   },
   progressFill: { height: '100%', borderRadius: 4 },
   stopChipRow: { flexDirection: 'row', gap: 8 },
   sectionTitle: {
      fontSize: 11,
      fontWeight: '700',
      color: '#94a3b8',
      textTransform: 'uppercase',
      letterSpacing: 1,
      paddingHorizontal: 20,
      paddingTop: 4,
      paddingBottom: 8,
   },
   listContent: { paddingBottom: 36 },
});

export default AssignmentDetailScreen;
