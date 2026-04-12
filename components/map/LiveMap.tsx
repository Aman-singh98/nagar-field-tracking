import React, { useRef, useCallback, memo } from 'react';
import { StyleSheet, View } from 'react-native';
import WebView, { WebViewMessageEvent } from 'react-native-webview';
import { EmployeeLocation } from '../../types/location';
import { RouteCenter } from '../../types/assignment';
import {
   buildLeafletHTML,
   buildUpdatePinsScript,
   buildRenderGeofencesScript,
} from '../../utils/leafletTemplate';

interface Props {
   locations?: EmployeeLocation[];
   routeCenters?: RouteCenter[];
   onMapReady?: () => void;
}

/**
 * Renders a Leaflet.js map inside a WebView.
 * - Pass `locations` to show employee pins (live map mode).
 * - Pass `routeCenters` to show geofence circles (assignment detail mode).
 *
 * Communication pattern:
 *   RN → WebView  : injectJavaScript()
 *   WebView → RN  : postMessage() → onMessage()
 */
const LiveMap: React.FC<Props> = ({ locations, routeCenters, onMapReady }) => {
   const webViewRef = useRef<WebView>(null);

   // Inject updated employee pins whenever locations prop changes
   const injectPins = useCallback(
      (locs: EmployeeLocation[]) => {
         const script = buildUpdatePinsScript(locs);
         webViewRef.current?.injectJavaScript(script);
      },
      [],
   );

   // Inject geofence circles whenever routeCenters prop changes
   const injectGeofences = useCallback(
      (centers: RouteCenter[]) => {
         const script = buildRenderGeofencesScript(centers);
         webViewRef.current?.injectJavaScript(script);
      },
      [],
   );

   const handleMessage = useCallback(
      (event: WebViewMessageEvent) => {
         try {
            const msg = JSON.parse(event.nativeEvent.data);
            if (msg.type === 'MAP_READY') {
               onMapReady?.();
               // Push initial data as soon as map signals ready
               if (locations && locations.length > 0) injectPins(locations);
               if (routeCenters && routeCenters.length > 0) injectGeofences(routeCenters);
            }
         } catch {
            // Ignore malformed messages
         }
      },
      [locations, routeCenters, onMapReady, injectPins, injectGeofences],
   );

   // When locations prop updates after initial render, push new pins
   React.useEffect(() => {
      if (locations && locations.length > 0) injectPins(locations);
   }, [locations, injectPins]);

   // When routeCenters prop updates, re-render geofences
   React.useEffect(() => {
      if (routeCenters && routeCenters.length > 0) injectGeofences(routeCenters);
   }, [routeCenters, injectGeofences]);

   return (
      <View style={styles.container}>
         <WebView
            ref={webViewRef}
            originWhitelist={['*']}
            source={{ html: buildLeafletHTML() }}
            onMessage={handleMessage}
            javaScriptEnabled
            domStorageEnabled
            startInLoadingState
            style={styles.map}
            // Allow loading unpkg CDN for Leaflet
            mixedContentMode="always"
         />
      </View>
   );
};

const styles = StyleSheet.create({
   container: {
      flex: 1,
   },
   map: {
      flex: 1,
   },
});

export default memo(LiveMap);
