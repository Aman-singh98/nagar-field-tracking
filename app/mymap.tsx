// app/mymap.tsx
// F018 — Employee route map tab
// Uses WebView + Leaflet.js (same approach as LiveMap) — no react-native-maps dependency

import React, { useRef, useCallback, useEffect, useState } from 'react';
import {
   View, Text, StyleSheet, Platform, Animated, StatusBar, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import WebView, { WebViewMessageEvent } from 'react-native-webview';
import { useAssignments } from '../hooks/useAssignments';
import { useTrackingStore } from '../store/trackingStore';
import { getVisitPinColor } from '../utils/visitColors';
import { RouteCenter, VisitStatus } from '../types/assignment';

// ─── Visit status colors for the legend ──────────────────────────────────────
const PIN_COLORS: Record<string, string> = {
   Visited: '#16a34a',
   Pending: '#D97706',
   Missed: '#DC2626',
};

// ─── Build the Leaflet HTML for MyMap ────────────────────────────────────────
const buildMyMapHTML = (): string => `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body, #map { width: 100%; height: 100%; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', { zoomControl: true }).setView([28.6139, 77.2090], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    var geofenceCircles = [];
    var centerMarkers = [];
    var employeeMarker = null;

    // ── Render route center geofences + pins ──────────────────────────────
    function renderCenters(centers) {
      // Clear old
      geofenceCircles.forEach(function(c) { map.removeLayer(c); });
      geofenceCircles = [];
      centerMarkers.forEach(function(m) { map.removeLayer(m); });
      centerMarkers = [];

      if (!centers || centers.length === 0) return;

      var bounds = [];
      centers.forEach(function(center) {
        var lat = center.latitude;
        var lng = center.longitude;
        if (!lat || !lng) return;

        var color = center.pinColor || '#94A3B8';

        // Geofence circle
        var circle = L.circle([lat, lng], {
          radius: center.geofenceRadius || 100,
          color: color,
          fillColor: color,
          fillOpacity: 0.15,
          weight: 2,
        }).addTo(map);
        geofenceCircles.push(circle);

        // Center pin marker
        var marker = L.circleMarker([lat, lng], {
          radius: 8,
          fillColor: color,
          color: '#ffffff',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.9,
        }).addTo(map);
        marker.bindPopup(
          '<b>' + (center.name || 'Unknown') + '</b><br>Status: ' + (center.visitStatus || 'N/A')
        );
        centerMarkers.push(marker);

        bounds.push([lat, lng]);
      });

      if (bounds.length > 0) {
        try {
          map.fitBounds(bounds, { padding: [60, 60], maxZoom: 15 });
        } catch(e) {}
      }
    }

    // ── Update employee location dot ──────────────────────────────────────
    function updateEmployeeLocation(data) {
      if (!data || !data.latitude || !data.longitude) return;

      var latlng = [data.latitude, data.longitude];

      if (employeeMarker) {
        employeeMarker.setLatLng(latlng);
      } else {
        employeeMarker = L.circleMarker(latlng, {
          radius: 10,
          fillColor: '#2563EB',
          color: '#ffffff',
          weight: 3,
          opacity: 1,
          fillOpacity: 0.9,
        }).addTo(map);
        employeeMarker.bindPopup('<b>You are here</b>');
      }
    }

    // ── Message handler from React Native ────────────────────────────────
    window.addEventListener('message', function(event) {
      try {
        var msg = JSON.parse(event.data);
        if (msg.type === 'RENDER_CENTERS') renderCenters(msg.payload);
        if (msg.type === 'UPDATE_EMPLOYEE') updateEmployeeLocation(msg.payload);
      } catch (e) {}
    });

    // Signal ready to React Native
    setTimeout(function() {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'MAP_READY' }));
      }
    }, 300);
  </script>
</body>
</html>
`;

const MyMapScreen: React.FC = () => {
   const { assignments } = useAssignments();
   const lastLocation = useTrackingStore(s => s.lastLocation);
   const webViewRef = useRef<WebView>(null);
   const [mapReady, setMapReady] = useState(false);

   const fadeAnim = useRef(new Animated.Value(0)).current;
   const slideAnim = useRef(new Animated.Value(-40)).current;

   // Collect all centers from today's assignments
   const allCenters = assignments.flatMap(a => a.routeCenters);

   useEffect(() => {
      Animated.parallel([
         Animated.spring(slideAnim, { toValue: 0, tension: 160, friction: 18, useNativeDriver: true }),
         Animated.timing(fadeAnim, { toValue: 1, duration: 380, useNativeDriver: true }),
      ]).start();
   }, []);

   // Inject centers into map when ready or when data changes
   const injectCenters = useCallback(() => {
      if (!webViewRef.current || !mapReady) return;
      const payload = allCenters.map(c => ({
         ...c,
         pinColor: getVisitPinColor(c.visitStatus),
      }));
      const script = `window.dispatchEvent(new MessageEvent('message', {
         data: ${JSON.stringify(JSON.stringify({ type: 'RENDER_CENTERS', payload }))}
      })); true;`;
      webViewRef.current.injectJavaScript(script);
   }, [allCenters, mapReady]);

   // Inject employee location
   const injectEmployee = useCallback(() => {
      if (!webViewRef.current || !mapReady || !lastLocation) return;
      const payload = {
         latitude: lastLocation.coords.latitude,
         longitude: lastLocation.coords.longitude,
      };
      const script = `window.dispatchEvent(new MessageEvent('message', {
         data: ${JSON.stringify(JSON.stringify({ type: 'UPDATE_EMPLOYEE', payload }))}
      })); true;`;
      webViewRef.current.injectJavaScript(script);
   }, [lastLocation, mapReady]);

   useEffect(() => { injectCenters(); }, [injectCenters]);
   useEffect(() => { injectEmployee(); }, [injectEmployee]);

   const handleMessage = useCallback((event: WebViewMessageEvent) => {
      try {
         const msg = JSON.parse(event.nativeEvent.data);
         if (msg.type === 'MAP_READY') {
            setMapReady(true);
         }
      } catch { /* ignore */ }
   }, []);

   // ─── Web fallback ─────────────────────────────────────────────────────
   if (Platform.OS === 'web') {
      return (
         <SafeAreaView style={styles.center}>
            <Text style={styles.webMsg}>Map is available on Android/iOS only.</Text>
         </SafeAreaView>
      );
   }

   // ─── Empty state ──────────────────────────────────────────────────────
   if (allCenters.length === 0 && !lastLocation) {
      return (
         <SafeAreaView style={styles.center}>
            <Text style={styles.emptyIcon}>📍</Text>
            <Text style={styles.emptyTitle}>No active route</Text>
            <Text style={styles.emptySub}>Your route centers will appear here once duty starts.</Text>
         </SafeAreaView>
      );
   }

   return (
      <SafeAreaView style={styles.root} edges={['top']}>
         <StatusBar barStyle="dark-content" backgroundColor="#F5F1EB" />

         {/* Header */}
         <Animated.View style={[styles.header, { transform: [{ translateY: slideAnim }], opacity: fadeAnim }]}>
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
            <Text style={styles.headerTitle}>My Route Map</Text>
            <Text style={styles.headerSub}>{allCenters.length} centers • tap pin for details</Text>
         </Animated.View>

         {/* Map */}
         <View style={styles.mapBox}>
            <WebView
               ref={webViewRef}
               originWhitelist={['*']}
               source={{ html: buildMyMapHTML() }}
               onMessage={handleMessage}
               javaScriptEnabled
               domStorageEnabled
               startInLoadingState
               style={styles.map}
               mixedContentMode="always"
            />

            {/* Legend overlay */}
            <Animated.View style={[styles.legend, { opacity: fadeAnim }]}>
               <LegendDot color="#16a34a" label="Visited" />
               <LegendDot color="#D97706" label="Pending" />
               <LegendDot color="#DC2626" label="Missed" />
               {lastLocation && <LegendDot color="#2563EB" label="You" />}
            </Animated.View>
         </View>
      </SafeAreaView>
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
   mapBox: { flex: 1, borderRadius: 20, overflow: 'hidden', margin: 12, marginTop: 0 },
   center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 32, backgroundColor: '#F5F1EB' },

   header: {
      paddingHorizontal: 20,
      paddingVertical: 14,
      paddingBottom: 10,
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
   headerTitle: { fontSize: 24, fontWeight: '800', color: '#0F172A', letterSpacing: -0.5 },
   headerSub: { fontSize: 13, color: '#64748B', marginTop: 3 },

   webMsg: { fontSize: 15, color: '#64748B' },
   emptyIcon: { fontSize: 52 },
   emptyTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
   emptySub: { fontSize: 13, color: '#94A3B8', textAlign: 'center', lineHeight: 20 },

   legend: {
      position: 'absolute',
      bottom: 16,
      left: 14,
      backgroundColor: 'rgba(255,255,255,0.95)',
      borderRadius: 12,
      padding: 10,
      gap: 5,
      elevation: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      borderWidth: 1,
      borderColor: '#E5E7EB',
   },
   legendRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
   legendDot: { width: 10, height: 10, borderRadius: 5 },
   legendLabel: { fontSize: 12, color: '#374151', fontWeight: '500' },
});

export default MyMapScreen;
