import React, { memo, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

interface Props {
  message?: string;
}

// ─── Fallback dots ────────────────────────────────────────────────────────────
const FallbackDots: React.FC = () => {
  const dots = [
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
  ];

  useEffect(() => {
    const anims = dots.map((dot, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 150),
          Animated.timing(dot, { toValue: -10, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 300, useNativeDriver: true }),
          Animated.delay(400),
        ]),
      ),
    );
    Animated.parallel(anims).start();
    return () => anims.forEach((a) => a.stop());
  }, []);

  return (
    <View style={fallbackStyles.row}>
      {dots.map((dot, i) => (
        <Animated.View
          key={i}
          style={[fallbackStyles.dot, { transform: [{ translateY: dot }] }]}
        />
      ))}
    </View>
  );
};

const fallbackStyles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, height: 30, alignItems: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#4F46E5' },
});

// ─── Lazy Lottie loader (safe — won't crash if native module missing) ─────────
let LottieView: any = null;
let lottieSource: any = null;

try {
  LottieView = require('lottie-react-native').default;
  lottieSource = require('../../assets/animations/loader.json');
} catch (e) {
  LottieView = null;
  lottieSource = null;
}

// ─── Main Component ───────────────────────────────────────────────────────────
const LoadingSpinner: React.FC<Props> = ({ message = 'Loading...' }) => {
  const [lottieError, setLottieError] = useState(false);

  const showLottie = LottieView && lottieSource && !lottieError;

  return (
    <View style={styles.container}>
      {showLottie ? (
        <LottieView
          source={lottieSource}
          autoPlay
          loop
          style={styles.lottie}
          onAnimationFailure={() => setLottieError(true)}
        />
      ) : (
        <View style={styles.fallbackCard}>
          <FallbackDots />
        </View>
      )}
      {message ? <Text style={styles.text}>{message}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F1EB',
  },
  lottie: {
    width: 240,
    height: 240,
  },
  text: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '600',
    marginTop: 8,
    letterSpacing: 0.2,
  },
  fallbackCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    gap: 14,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#EEF2FF',
  },
});

export default memo(LoadingSpinner);
