// components/common/TrackingStatusBadge.tsx
// Green/red dot shown on AssignmentList header.
// Tapping it shows a tooltip explaining what the colour means.

import React, { memo, useRef, useEffect, useState } from 'react';
import {
   View,
   Text,
   TouchableOpacity,
   StyleSheet,
   Animated,
   Modal,
   Platform,
} from 'react-native';
import { LocationPermissionStatus } from '../../types/permission';

interface Props {
   permissionStatus: LocationPermissionStatus;
   onPress?: () => void;
}

const STATUS_CONFIG: Record<LocationPermissionStatus, {
   color: string;
   bg: string;
   border: string;
   label: string;
   tooltip: string;
}> = {
   granted: {
      color: '#16a34a',
      bg: '#DCFCE7',
      border: '#86EFAC',
      label: 'Tracking ON',
      tooltip: 'Location tracking is active. Your manager can see your position on the Live Map.',
   },
   denied: {
      color: '#d97706',
      bg: '#FEF9C3',
      border: '#FDE047',
      label: 'Permission denied',
      tooltip: 'Location permission was denied. Tap to grant access so visits can be verified.',
   },
   blocked: {
      color: '#dc2626',
      bg: '#FEE2E2',
      border: '#FCA5A5',
      label: 'Tracking OFF',
      tooltip: 'Location is permanently blocked. Go to Settings → Nagar → Location to enable it.',
   },
   undetermined: {
      color: '#6366F1',
      bg: '#EEF2FF',
      border: '#C7D2FE',
      label: 'Tap to enable',
      tooltip: 'Location permission has not been set. Tap to allow tracking.',
   },
   checking: {
      color: '#94a3b8',
      bg: '#F1F5F9',
      border: '#CBD5E1',
      label: 'Checking...',
      tooltip: 'Checking location permission status...',
   },
};

const TrackingStatusBadge: React.FC<Props> = ({ permissionStatus, onPress }) => {
   const config = STATUS_CONFIG[permissionStatus] ?? STATUS_CONFIG.checking;
   const [tooltipVisible, setTooltipVisible] = useState(false);

   // Pulse animation for the dot
   const pulseAnim = useRef(new Animated.Value(1)).current;
   const pulseOpacity = useRef(new Animated.Value(0.4)).current;

   useEffect(() => {
      if (permissionStatus === 'granted') {
         const anim = Animated.loop(
            Animated.parallel([
               Animated.sequence([
                  Animated.timing(pulseAnim, { toValue: 1.8, duration: 900, useNativeDriver: true }),
                  Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
               ]),
               Animated.sequence([
                  Animated.timing(pulseOpacity, { toValue: 0, duration: 900, useNativeDriver: true }),
                  Animated.timing(pulseOpacity, { toValue: 0.4, duration: 900, useNativeDriver: true }),
               ]),
            ]),
         );
         anim.start();
         return () => anim.stop();
      } else {
         pulseAnim.setValue(1);
         pulseOpacity.setValue(0);
      }
   }, [permissionStatus]);

   const handlePress = () => {
      setTooltipVisible(true);
      onPress?.();
   };

   return (
      <>
         <TouchableOpacity
            style={[styles.badge, { backgroundColor: config.bg, borderColor: config.border }]}
            onPress={handlePress}
            activeOpacity={0.8}
         >
            {/* Dot with pulse */}
            <View style={styles.dotWrap}>
               <Animated.View
                  style={[
                     styles.dotPulse,
                     {
                        backgroundColor: config.color,
                        transform: [{ scale: pulseAnim }],
                        opacity: pulseOpacity,
                     },
                  ]}
               />
               <View style={[styles.dot, { backgroundColor: config.color }]} />
            </View>
            <Text style={[styles.label, { color: config.color }]}>{config.label}</Text>
         </TouchableOpacity>

         {/* Tooltip modal */}
         <Modal
            visible={tooltipVisible}
            transparent
            animationType="fade"
            onRequestClose={() => setTooltipVisible(false)}
         >
            <TouchableOpacity
               style={tooltipStyles.overlay}
               activeOpacity={1}
               onPress={() => setTooltipVisible(false)}
            >
               <View style={tooltipStyles.box}>
                  <View style={[tooltipStyles.iconWrap, { backgroundColor: config.bg }]}>
                     <View style={[tooltipStyles.dotBig, { backgroundColor: config.color }]} />
                  </View>
                  <Text style={tooltipStyles.title}>{config.label}</Text>
                  <Text style={tooltipStyles.body}>{config.tooltip}</Text>
                  <TouchableOpacity
                     style={[tooltipStyles.btn, { backgroundColor: config.color }]}
                     onPress={() => setTooltipVisible(false)}
                  >
                     <Text style={tooltipStyles.btnText}>Got it</Text>
                  </TouchableOpacity>
               </View>
            </TouchableOpacity>
         </Modal>
      </>
   );
};

const styles = StyleSheet.create({
   badge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 20,
      borderWidth: 1,
   },
   dotWrap: {
      width: 10,
      height: 10,
      alignItems: 'center',
      justifyContent: 'center',
   },
   dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      position: 'absolute',
   },
   dotPulse: {
      width: 16,
      height: 16,
      borderRadius: 8,
      position: 'absolute',
   },
   label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.2 },
});

const tooltipStyles = StyleSheet.create({
   overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.4)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 32,
   },
   box: {
      backgroundColor: '#fff',
      borderRadius: 20,
      padding: 24,
      alignItems: 'center',
      width: '100%',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 24,
      elevation: 12,
   },
   iconWrap: {
      width: 52,
      height: 52,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 14,
   },
   dotBig: { width: 20, height: 20, borderRadius: 10 },
   title: {
      fontSize: 17,
      fontWeight: '800',
      color: '#0F172A',
      marginBottom: 8,
      textAlign: 'center',
   },
   body: {
      fontSize: 14,
      color: '#475569',
      textAlign: 'center',
      lineHeight: 21,
      marginBottom: 20,
   },
   btn: {
      width: '100%',
      height: 46,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
   },
   btnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
});

export default memo(TrackingStatusBadge);
