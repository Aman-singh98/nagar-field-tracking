// components/session/SessionSummaryModal.tsx
// F019 — End Duty session summary modal with animated count-up numbers
// SRP: Only responsible for displaying the post-session summary.

import React, { useEffect, useRef, useCallback } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { SessionSummary } from '../../types/map.types';
import { formatDuration, formatDistance } from '../../utils/mapUtils';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Props {
  visible: boolean;
  summary: SessionSummary | null;
  onDismiss: () => void;
}

// ─── Animated stat card ──────────────────────────────────────────────────────

interface AnimatedStatProps {
  label: string;
  finalValue: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  delay?: number;
}

const AnimatedStat: React.FC<AnimatedStatProps> = ({
  label,
  finalValue,
  icon,
  iconColor,
  delay = 0,
}) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 380,
        delay,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 380,
        delay,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay, opacity, translateY]);

  return (
    <Animated.View style={[styles.statCard, { opacity, transform: [{ translateY }] }]}>
      <View style={[styles.statIconWrap, { backgroundColor: `${iconColor}18` }]}>
        <Ionicons name={icon} size={22} color={iconColor} />
      </View>
      <Text style={styles.statValue}>{finalValue}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Animated.View>
  );
};

// ─── Count-up hook (integer counting animation) ───────────────────────────────

const useCountUp = (
  target: number,
  durationMs: number,
  delay: number,
  enabled: boolean,
): number => {
  const [value, setValue] = React.useState(0);
  const startRef = useRef<number | null>(null);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    if (!enabled) return;

    const timer = setTimeout(() => {
      const animate = (ts: number) => {
        if (startRef.current === null) startRef.current = ts;
        const progress = Math.min((ts - startRef.current) / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        setValue(Math.round(eased * target));
        if (progress < 1) {
          frameRef.current = requestAnimationFrame(animate);
        }
      };
      frameRef.current = requestAnimationFrame(animate);
    }, delay);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frameRef.current);
      startRef.current = null;
      setValue(0);
    };
  }, [target, durationMs, delay, enabled]);

  return value;
};

// ─── Main Modal ───────────────────────────────────────────────────────────────

const SessionSummaryModal: React.FC<Props> = ({ visible, summary, onDismiss }) => {
  const scaleAnim = useRef(new Animated.Value(0.88)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  // Count-up animated numbers
  const animatedHours = useCountUp(
    summary ? Math.floor(summary.durationMs / 3_600_000) : 0,
    1200,
    300,
    visible && !!summary,
  );
  const animatedMins = useCountUp(
    summary ? Math.floor((summary.durationMs % 3_600_000) / 60_000) : 0,
    1200,
    300,
    visible && !!summary,
  );
  const animatedKm = useCountUp(
    summary ? Math.round(summary.distanceKm * 10) : 0, // store as ×10, display /10
    1400,
    400,
    visible && !!summary,
  );
  const animatedCenters = useCountUp(
    summary?.centersVisited ?? 0,
    1000,
    500,
    visible && !!summary,
  );

  // Modal entrance animation
  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 60,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0.88);
      opacityAnim.setValue(0);
    }
  }, [visible, scaleAnim, opacityAnim]);

  const handleViewOnMap = useCallback(() => {
    onDismiss();
    // Navigate to History screen for this session
    if (summary?.assignmentId) {
      router.push(`/(employee)/history?sessionId=${summary.assignmentId}`);
    }
  }, [onDismiss, summary]);

  if (!summary) return null;

  const durationLabel =
    animatedHours > 0
      ? `${animatedHours}h ${animatedMins}min`
      : `${animatedMins}min`;

  const distanceLabel = `${(animatedKm / 10).toFixed(1)} km`;
  const centersLabel = `${animatedCenters} of ${summary.centersTotal}`;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onDismiss}
    >
      {/* Backdrop */}
      <Animated.View style={[styles.backdrop, { opacity: opacityAnim }]}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          onPress={onDismiss}
          activeOpacity={1}
        />

        {/* Card */}
        <Animated.View
          style={[
            styles.card,
            { transform: [{ scale: scaleAnim }], opacity: opacityAnim },
          ]}
        >
          <ScrollView
            contentContainerStyle={styles.cardContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View style={styles.checkCircle}>
              <Ionicons name="checkmark" size={32} color="#fff" />
            </View>
            <Text style={styles.title}>Session Complete</Text>
            <Text style={styles.subtitle}>Great work today!</Text>

            {/* Stats grid */}
            <View style={styles.statsGrid}>
              <AnimatedStat
                label="Time worked"
                finalValue={durationLabel}
                icon="time-outline"
                iconColor="#2563EB"
                delay={0}
              />
              <AnimatedStat
                label="Distance"
                finalValue={distanceLabel}
                icon="navigate-outline"
                iconColor="#059669"
                delay={120}
              />
              <AnimatedStat
                label="Centers visited"
                finalValue={centersLabel}
                icon="location-outline"
                iconColor="#D97706"
                delay={240}
              />
            </View>

            {/* CTA buttons */}
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={handleViewOnMap}
              activeOpacity={0.85}
            >
              <Ionicons name="map-outline" size={18} color="#fff" />
              <Text style={styles.primaryBtnText}>View on Map</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.ghostBtn}
              onPress={onDismiss}
              activeOpacity={0.7}
            >
              <Text style={styles.ghostBtnText}>Done</Text>
            </TouchableOpacity>
          </ScrollView>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#fff',
    borderRadius: 24,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.18,
        shadowRadius: 24,
      },
      android: { elevation: 12 },
    }),
  },
  cardContent: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 28,
    gap: 0,
  },

  // Header
  checkCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
    marginBottom: 24,
  },

  // Stats
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'center',
  },
  statLabel: {
    fontSize: 11,
    color: '#64748B',
    textAlign: 'center',
    fontWeight: '500',
  },

  // Buttons
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 10,
  },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },

  ghostBtn: {
    width: '100%',
    paddingVertical: 12,
    alignItems: 'center',
  },
  ghostBtnText: { color: '#64748B', fontSize: 14, fontWeight: '500' },
});

export default SessionSummaryModal;
