// components/home/TrackingStatusIndicator.tsx
// F013 — Tracking status indicator: animated green/red dot on Home screen
// SRP: Only renders the visual status dot. State comes from props.

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

interface Props {
  isTracking: boolean;
}

const TrackingStatusIndicator: React.FC<Props> = ({ isTracking }) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseLoop = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    pulseLoop.current?.stop();

    if (isTracking) {
      pulseLoop.current = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.6,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ]),
      );
      pulseLoop.current.start();
    } else {
      pulseAnim.setValue(1);
    }

    return () => pulseLoop.current?.stop();
  }, [isTracking, pulseAnim]);

  const color = isTracking ? '#16A34A' : '#DC2626';
  const label = isTracking ? 'Tracking active' : 'Tracking off';

  return (
    <View style={styles.container}>
      {/* Pulse ring — only visible when active */}
      {isTracking && (
        <Animated.View
          style={[
            styles.pulse,
            { backgroundColor: color, transform: [{ scale: pulseAnim }] },
          ]}
        />
      )}

      {/* Solid dot */}
      <View style={[styles.dot, { backgroundColor: color }]} />

      {/* Label */}
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  pulse: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    opacity: 0.35,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default TrackingStatusIndicator;
