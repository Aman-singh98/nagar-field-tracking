// import { EmployeeLocation } from '../types/location';
// import { RouteCenter } from '../types/assignment';
// import { getVisitPinColor } from './visitColors';

// /**
//  * Generates the full HTML string injected into the WebView.
//  * Uses Leaflet.js with free OpenStreetMap tiles — no API key needed.
//  *
//  * Communication: React Native → WebView via injectJavaScript()
//  * Communication: WebView → React Native via window.ReactNativeWebView.postMessage()
//  */
// export const buildLeafletHTML = (): string => `
// <!DOCTYPE html>
// <html>
// <head>
//   <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
//   <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
//   <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
//   <style>
//     * { margin: 0; padding: 0; box-sizing: border-box; }
//     html, body, #map { width: 100%; height: 100%; }
//   </style>
// </head>
// <body>
//   <div id="map"></div>
//   <script>
//     const map = L.map('map', { zoomControl: true }).setView([20.5937, 78.9629], 5);

//     L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
//       attribution: '© OpenStreetMap contributors',
//       maxZoom: 19,
//     }).addTo(map);

//     const employeeMarkers = {};
//     const geofenceCircles = [];

//     // ── Employee pins ─────────────────────────────────────────────────────
//     function updateEmployeePins(locations) {
//       locations.forEach(function(loc) {
//         const latlng = [loc.latitude, loc.longitude];
//         if (employeeMarkers[loc.employeeId]) {
//           employeeMarkers[loc.employeeId].setLatLng(latlng);
//         } else {
//           const marker = L.circleMarker(latlng, {
//             radius: 10,
//             fillColor: '#3b82f6',
//             color: '#1d4ed8',
//             weight: 2,
//             opacity: 1,
//             fillOpacity: 0.9,
//           }).addTo(map);
//           marker.bindPopup('<b>' + loc.employeeName + '</b><br>Updated: ' + loc.updatedAt);
//           employeeMarkers[loc.employeeId] = marker;
//         }
//       });
//     }

//     // ── Geofence circles (assignment detail view) ────────────────────────
//     function renderGeofences(centers) {
//       geofenceCircles.forEach(function(c) { map.removeLayer(c); });
//       geofenceCircles.length = 0;

//       if (!centers || centers.length === 0) return;

//       const bounds = [];
//       centers.forEach(function(center) {
//         const color = center.pinColor || '#9ca3af';
//         const circle = L.circle([center.latitude, center.longitude], {
//           radius: center.geofenceRadius,
//           color: color,
//           fillColor: color,
//           fillOpacity: 0.15,
//           weight: 2,
//         }).addTo(map);
//         circle.bindPopup('<b>' + center.name + '</b><br>Status: ' + center.visitStatus);
//         geofenceCircles.push(circle);
//         bounds.push([center.latitude, center.longitude]);
//       });

//       if (bounds.length > 0) {
//         map.fitBounds(bounds, { padding: [40, 40] });
//       }
//     }

//     // ── Message handler from React Native ────────────────────────────────
//     window.addEventListener('message', function(event) {
//       try {
//         const msg = JSON.parse(event.data);
//         if (msg.type === 'UPDATE_PINS') updateEmployeePins(msg.payload);
//         if (msg.type === 'RENDER_GEOFENCES') renderGeofences(msg.payload);
//       } catch (e) {}
//     });

//     // Signal ready to React Native
//     if (window.ReactNativeWebView) {
//       window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'MAP_READY' }));
//     }
//   </script>
// </body>
// </html>
// `;

// /**
//  * Serialises employee locations into a JS string that can be injected
//  * directly into the running WebView via injectJavaScript().
//  */
// export const buildUpdatePinsScript = (locations: EmployeeLocation[]): string =>
//    `window.dispatchEvent(new MessageEvent('message', {
//     data: ${JSON.stringify(JSON.stringify({ type: 'UPDATE_PINS', payload: locations }))}
//   })); true;`;

// /**
//  * Serialises route centers (with pin colors) for geofence rendering.
//  */
// export const buildRenderGeofencesScript = (centers: RouteCenter[]): string => {
//    const payload = centers.map((c) => ({
//       ...c,
//       pinColor: getVisitPinColor(c.visitStatus),
//    }));
//    return `window.dispatchEvent(new MessageEvent('message', {
//     data: ${JSON.stringify(JSON.stringify({ type: 'RENDER_GEOFENCES', payload }))}
//   })); true;`;
// };

import { EmployeeLocation } from '../types/location';
import { RouteCenter } from '../types/assignment';
import { getVisitPinColor } from './visitColors';

/**
 * Generates the full HTML string injected into the WebView.
 * Uses Leaflet.js with free OpenStreetMap tiles — no API key needed.
 */
export const buildLeafletHTML = (): string => `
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
    const map = L.map('map', { zoomControl: true }).setView([20.5937, 78.9629], 5);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const employeeMarkers = {};
    const geofenceCircles = [];

    // ── Employee pins ─────────────────────────────────────────────────────
    function updateEmployeePins(locations) {
      if (!locations || locations.length === 0) return;

      const bounds = [];

      locations.forEach(function(loc) {
        // ✅ FIX: backend returns lat/lng not latitude/longitude
        const lat = loc.lat ?? loc.latitude;
        const lng = loc.lng ?? loc.longitude;

        if (!lat || !lng) return; // skip invalid points

        const latlng = [lat, lng];
        const name = loc.employeeName || 'Unknown';
        // ✅ FIX: backend returns serverTime not updatedAt
        const lastSeen = loc.serverTime
          ? new Date(loc.serverTime).toLocaleTimeString()
          : 'No data';

        if (employeeMarkers[loc.employeeId]) {
          // Update existing marker position
          employeeMarkers[loc.employeeId].setLatLng(latlng);
          employeeMarkers[loc.employeeId].setPopupContent(
            '<b>' + name + '</b><br>Last seen: ' + lastSeen
          );
        } else {
          // Create new marker
          const marker = L.circleMarker(latlng, {
            radius: 12,
            fillColor: '#3b82f6',
            color: '#ffffff',
            weight: 3,
            opacity: 1,
            fillOpacity: 0.9,
          }).addTo(map);

          marker.bindPopup('<b>' + name + '</b><br>Last seen: ' + lastSeen);
          employeeMarkers[loc.employeeId] = marker;
        }

        bounds.push(latlng);
      });

      // ✅ Auto-fit map to show all employee pins
      if (bounds.length > 0) {
        try {
          map.fitBounds(bounds, { padding: [60, 60], maxZoom: 14 });
        } catch(e) {}
      }
    }

    // ── Geofence circles (assignment detail view) ────────────────────────
    function renderGeofences(centers) {
      geofenceCircles.forEach(function(c) { map.removeLayer(c); });
      geofenceCircles.length = 0;

      if (!centers || centers.length === 0) return;

      const bounds = [];
      centers.forEach(function(center) {
        // ✅ FIX: support both lat/lng and latitude/longitude
        const lat = center.lat ?? center.latitude;
        const lng = center.lng ?? center.longitude;
        if (!lat || !lng) return;

        const color = center.pinColor || '#9ca3af';
        const circle = L.circle([lat, lng], {
          radius: center.geofenceRadius ?? 100,
          color: color,
          fillColor: color,
          fillOpacity: 0.15,
          weight: 2,
        }).addTo(map);
        circle.bindPopup('<b>' + center.name + '</b><br>Status: ' + center.visitStatus);
        geofenceCircles.push(circle);
        bounds.push([lat, lng]);
      });

      // if (bounds.length > 0) {
      //   map.fitBounds(bounds, { padding: [40, 40] });
      // }

      // ── FIX: don't fitBounds across all centers, zoom to first unvisited one ──
      const unvisited = centers.filter(function(c) { return c.visitStatus !== 'Visited'; });
      const target = unvisited[0] || centers[0];
      if (target) {
        const lat = target.lat ?? target.latitude;
        const lng = target.lng ?? target.longitude;
        map.setView([lat, lng], 16); // zoom level 16 = street level
      }
    }

    // ── Message handler from React Native ────────────────────────────────
    window.addEventListener('message', function(event) {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'UPDATE_PINS') updateEmployeePins(msg.payload);
        if (msg.type === 'RENDER_GEOFENCES') renderGeofences(msg.payload);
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

/**
 * Serialises employee locations into a JS string injected into the WebView.
 */
export const buildUpdatePinsScript = (locations: EmployeeLocation[]): string =>
	`window.dispatchEvent(new MessageEvent('message', {
    data: ${JSON.stringify(JSON.stringify({ type: 'UPDATE_PINS', payload: locations }))}
  })); true;`;

/**
 * Serialises route centers (with pin colors) for geofence rendering.
 */
export const buildRenderGeofencesScript = (centers: RouteCenter[]): string => {
	const payload = centers.map((c) => ({
		...c,
		pinColor: getVisitPinColor(c.visitStatus),
	}));
	return `window.dispatchEvent(new MessageEvent('message', {
    data: ${JSON.stringify(JSON.stringify({ type: 'RENDER_GEOFENCES', payload }))}
  })); true;`;
};
