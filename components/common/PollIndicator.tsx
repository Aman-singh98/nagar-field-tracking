import React, { useState, useEffect, useRef, memo } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

interface Props {
   lastUpdatedAt: Date | null;
   isLoading: boolean;
}

const PollIndicator: React.FC<Props> = ({ lastUpdatedAt, isLoading }) => {
   const [secondsAgo, setSecondsAgo] = useState(0);
   const pulseAnim = useRef(new Animated.Value(1)).current;

   useEffect(() => {
      if (!lastUpdatedAt) return;
      const tick = setInterval(() => {
         setSecondsAgo(Math.floor((Date.now() - lastUpdatedAt.getTime()) / 1000));
      }, 1000);
      return () => clearInterval(tick);
   }, [lastUpdatedAt]);

   // Pulse on load
   useEffect(() => {
      if (isLoading) {
         const anim = Animated.loop(
            Animated.sequence([
               Animated.timing(pulseAnim, { toValue: 1.5, duration: 600, useNativeDriver: true }),
               Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
            ]),
         );
         anim.start();
         return () => anim.stop();
      } else {
         pulseAnim.setValue(1);
      }
   }, [isLoading]);

   const label = isLoading
      ? 'Updating...'
      : lastUpdatedAt
         ? `${secondsAgo}s ago`
         : 'Connecting...';

   const dotColor = isLoading ? '#f59e0b' : '#16a34a';

   return (
      <View style={styles.container}>
         <View style={styles.dotWrap}>
            <Animated.View style={[styles.pulse, { backgroundColor: dotColor, transform: [{ scale: pulseAnim }], opacity: pulseAnim.interpolate({ inputRange: [1, 1.5], outputRange: [0.3, 0] }) }]} />
            <View style={[styles.dot, { backgroundColor: dotColor }]} />
         </View>
         <Text style={styles.text}>{label}</Text>
      </View>
   );
};

const styles = StyleSheet.create({
   container: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 5,
      backgroundColor: '#F8FAFC',
      borderRadius: 20,
      borderWidth: 1,
      borderColor: '#E2E8F0',
   },
   dotWrap: {
      width: 10,
      height: 10,
      alignItems: 'center',
      justifyContent: 'center',
   },
   dot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      position: 'absolute',
   },
   pulse: {
      width: 14,
      height: 14,
      borderRadius: 7,
      position: 'absolute',
   },
   text: {
      fontSize: 11,
      fontWeight: '600',
      color: '#475569',
   },
});

export default memo(PollIndicator);
