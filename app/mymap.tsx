// app/mymap.tsx
// F018 — Employee route map tab
// This file lives at app/mymap.tsx (same level as livemap.tsx, profile.tsx)

import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, Platform, TouchableOpacity } from 'react-native';
import { SafeAreaView as SafeAreaViewContext } from 'react-native-safe-area-context';
import MapView, { Marker, Circle, PROVIDER_GOOGLE } from 'react-native-maps';
// import { useRouter } from 'expo-router';
import { useAssignments } from '../hooks/useAssignments';
import { useTrackingStore } from '../store/trackingStore';
import { openDirections } from '../utils/mapUtils';

// ─── Visit status colors matching your existing visitColors ──────────────────
const PIN_COLORS: Record<string, string> = {
   Visited: '#16a34a',
   Pending: '#D97706',
   Missed: '#DC2626',
};

const MyMapScreen: React.FC = () => {
   const { assignments } = useAssignments();
   const lastLocation = useTrackingStore(s => s.lastLocation);

   // Collect all centers from today's assignments
   const allCenters = assignments.flatMap(a => a.routeCenters);

   const employeeLat = lastLocation?.coords.latitude;
   const employeeLng = lastLocation?.coords.longitude;

   const initialRegion = employeeLat && employeeLng
      ? { latitude: employeeLat, longitude: employeeLng, latitudeDelta: 0.02, longitudeDelta: 0.02 }
      : allCenters.length > 0
         ? { latitude: allCenters[0].lat, longitude: allCenters[0].lng, latitudeDelta: 0.02, longitudeDelta: 0.02 }
         : { latitude: 28.6139, longitude: 77.2090, latitudeDelta: 0.05, longitudeDelta: 0.05 }; // Delhi fallback

   if (Platform.OS === 'web') {
      return (
         <SafeAreaViewContext style={styles.center}>
            <Text style={styles.webMsg}>Map is available on Android/iOS only.</Text>
         </SafeAreaViewContext>
      );
   }

   if (allCenters.length === 0 && !employeeLat) {
      return (
         <SafeAreaViewContext style={styles.center}>
            <Text style={styles.emptyIcon}>📍</Text>
            <Text style={styles.emptyTitle}>No active route</Text>
            <Text style={styles.emptySub}>Your route centers will appear here once duty starts.</Text>
         </SafeAreaViewContext>
      );
   }

   return (
      <SafeAreaViewContext style={styles.root} edges={['top']}>
         {/* Header */}
         <View style={styles.header}>
            <Text style={styles.headerTitle}>My Route Map</Text>
            <Text style={styles.headerSub}>{allCenters.length} centers • tap pin for directions</Text>
         </View>

         <MapView
            style={styles.map}
            provider={PROVIDER_GOOGLE}
            initialRegion={initialRegion}
            showsCompass
            showsScale
            loadingEnabled
         >
            {/* Employee current location dot */}
            {employeeLat && employeeLng && (
               <Marker
                  coordinate={{ latitude: employeeLat, longitude: employeeLng }}
                  anchor={{ x: 0.5, y: 0.5 }}
                  title="You are here"
               >
                  <View style={styles.myDotOuter}>
                     <View style={styles.myDotInner} />
                  </View>
               </Marker>
            )}

            {/* Route center pins + geofence circles */}
            {allCenters.map(center => {
               const color = PIN_COLORS[center.visitStatus] ?? '#94A3B8';
               return (
                  <React.Fragment key={center.id}>
                     <Circle
                        center={{ latitude: center.lat, longitude: center.lng }}
                        radius={center.geofenceRadius}
                        strokeColor={color}
                        fillColor={color + '20'}
                        strokeWidth={1.5}
                     />
                     <Marker
                        coordinate={{ latitude: center.lat, longitude: center.lng }}
                        title={center.name}
                        description={`Status: ${center.visitStatus} • Tap for directions`}
                        pinColor={color}
                        onCalloutPress={() => openDirections(center.lat, center.lng, center.name)}
                     />
                  </React.Fragment>
               );
            })}
         </MapView>

         {/* Legend */}
         <View style={styles.legend}>
            <LegendDot color="#16a34a" label="Visited" />
            <LegendDot color="#D97706" label="Pending" />
            <LegendDot color="#DC2626" label="Missed" />
         </View>
      </SafeAreaViewContext>
   );
};

const LegendDot: React.FC<{ color: string; label: string }> = ({ color, label }) => (
   <View style={styles.legendRow}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendLabel}>{label}</Text>
   </View>
);

const styles = StyleSheet.create({
   root: { flex: 1, backgroundColor: '#F5F1EB' },
   map: { flex: 1 },
   center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 32, backgroundColor: '#F5F1EB' },

   header: {
      paddingHorizontal: 18,
      paddingVertical: 12,
      backgroundColor: '#F5F1EB',
   },
   headerTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A', letterSpacing: -0.3 },
   headerSub: { fontSize: 12, color: '#64748B', marginTop: 2 },

   webMsg: { fontSize: 15, color: '#64748B' },
   emptyIcon: { fontSize: 52 },
   emptyTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
   emptySub: { fontSize: 13, color: '#94A3B8', textAlign: 'center', lineHeight: 20 },

   myDotOuter: {
      width: 20, height: 20, borderRadius: 10,
      backgroundColor: 'rgba(37,99,235,0.25)',
      alignItems: 'center', justifyContent: 'center',
   },
   myDotInner: {
      width: 12, height: 12, borderRadius: 6,
      backgroundColor: '#2563EB',
      borderWidth: 2, borderColor: '#fff',
   },

   legend: {
      position: 'absolute',
      bottom: 100,
      left: 14,
      backgroundColor: 'rgba(255,255,255,0.92)',
      borderRadius: 10,
      padding: 10,
      gap: 5,
      elevation: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
   },
   legendRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
   legendDot: { width: 10, height: 10, borderRadius: 5 },
   legendLabel: { fontSize: 12, color: '#374151', fontWeight: '500' },
});

export default MyMapScreen;
