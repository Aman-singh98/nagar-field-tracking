import React, { useCallback, useRef, useEffect } from 'react';
import {
   View, StyleSheet, Text, Platform,
   Animated, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LiveMap from '../components/map/LiveMap';
import PollIndicator from '../components/common/PollIndicator';
import ErrorBanner from '../components/common/ErrorBanner';
import { useEmployeeLocations } from '../hooks/useEmployeeLocations';
import { useMapStore } from '../store/mapStore';

const LiveMapScreen: React.FC = () => {
   const { isLoading, error, lastUpdatedAt, refetch } = useEmployeeLocations();
   const locations = useMapStore(s => s.locations);

   const slideAnim = useRef(new Animated.Value(-50)).current;
   const fadeAnim = useRef(new Animated.Value(0)).current;
   const pulseAnim = useRef(new Animated.Value(1)).current;

   useEffect(() => {
      Animated.parallel([
         Animated.spring(slideAnim, { toValue: 0, tension: 160, friction: 18, useNativeDriver: true }),
         Animated.timing(fadeAnim, { toValue: 1, duration: 380, useNativeDriver: true }),
      ]).start();
      const pulse = Animated.loop(
         Animated.sequence([
            Animated.timing(pulseAnim, { toValue: 1.7, duration: 900, useNativeDriver: true }),
            Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
         ]),
      );
      pulse.start();
      return () => pulse.stop();
   }, []);

   const handleMapReady = useCallback(() => { }, []);

   return (
      <SafeAreaView style={styles.root} edges={['top']}>
         <StatusBar barStyle="dark-content" backgroundColor="#F5F1EB" />

         {/* ── Header ─────────────────────────────────────────────────── */}
         <Animated.View style={[styles.header, { transform: [{ translateY: slideAnim }], opacity: fadeAnim }]}>
            <View style={styles.headerLeft}>
               <View style={styles.titleRow}>
                  {/* Live dot with pulse */}
                  <View style={styles.dotWrap}>
                     <Animated.View style={[styles.dotPulse, { transform: [{ scale: pulseAnim }], opacity: pulseAnim.interpolate({ inputRange: [1, 1.7], outputRange: [0.35, 0] }) }]} />
                     <View style={styles.dot} />
                  </View>
                  <Text style={styles.title}>Live Map</Text>
               </View>
               <Text style={styles.subtitle}>
                  {locations.length} field employee{locations.length !== 1 ? 's' : ''} active
               </Text>
            </View>
            <PollIndicator lastUpdatedAt={lastUpdatedAt} isLoading={isLoading} />
         </Animated.View>

         {error && <ErrorBanner message={error} onRetry={refetch} />}

         {/* ── Map ──────────────────────────────────────────────────────── */}
         <View style={styles.mapBox}>
            {Platform.OS === 'web' ? <WebFallback /> : <LiveMap locations={locations} onMapReady={handleMapReady} />}

            {/* Floating chip on map */}
            {Platform.OS !== 'web' && (
               <Animated.View style={[styles.chip, { opacity: fadeAnim }]}>
                  <View style={styles.chipDot} />
                  <Text style={styles.chipText}>{locations.length} tracked</Text>
               </Animated.View>
            )}
         </View>
      </SafeAreaView>
   );
};

const WebFallback: React.FC = () => (
   <View style={wf.wrap}>
      <Text style={wf.icon}>🗺️</Text>
      <Text style={wf.title}>Mobile only</Text>
      <Text style={wf.sub}>Open on iOS or Android to see the live map.</Text>
   </View>
);
const wf = StyleSheet.create({
   wrap: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F1EB' },
   icon: { fontSize: 54, marginBottom: 16 },
   title: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
   sub: { fontSize: 13, color: '#94a3b8', textAlign: 'center', paddingHorizontal: 40, marginTop: 6, lineHeight: 20 },
});

const styles = StyleSheet.create({
   root: { flex: 1, backgroundColor: '#F5F1EB' },
   header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 14,
      backgroundColor: '#F5F1EB',
   },
   headerLeft: { flex: 1 },
   titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
   dotWrap: { width: 14, height: 14, alignItems: 'center', justifyContent: 'center' },
   dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#16a34a', position: 'absolute' },
   dotPulse: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#16a34a', position: 'absolute' },
   title: { fontSize: 24, fontWeight: '800', color: '#0F172A', letterSpacing: -0.5 },
   subtitle: { fontSize: 13, color: '#64748B', marginTop: 3, marginLeft: 24 },
   mapBox: { flex: 1, borderRadius: 20, overflow: 'hidden', margin: 12, marginTop: 0 },
   chip: {
      position: 'absolute', top: 12, left: 12,
      flexDirection: 'row', alignItems: 'center', gap: 6,
      backgroundColor: 'rgba(255,255,255,0.95)',
      paddingHorizontal: 12, paddingVertical: 7,
      borderRadius: 20, borderWidth: 1, borderColor: '#BFDBFE',
      shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1, shadowRadius: 6, elevation: 4,
   },
   chipDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#3B82F6' },
   chipText: { fontSize: 12, fontWeight: '600', color: '#1D4ED8' },
});

export default LiveMapScreen;
