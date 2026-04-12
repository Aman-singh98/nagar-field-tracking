import React, { memo, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

interface Props {
   message?: string;
}

const Dot: React.FC<{ delay: number }> = ({ delay }) => {
   const anim = useRef(new Animated.Value(0)).current;
   useEffect(() => {
      Animated.loop(
         Animated.sequence([
            Animated.timing(anim, { toValue: -8, duration: 350, delay, useNativeDriver: true }),
            Animated.timing(anim, { toValue: 0, duration: 350, useNativeDriver: true }),
            Animated.delay(400),
         ]),
      ).start();
   }, []);
   return <Animated.View style={[styles.dot, { transform: [{ translateY: anim }] }]} />;
};

const LoadingSpinner: React.FC<Props> = ({ message = 'Loading...' }) => {
   const fadeAnim = useRef(new Animated.Value(0)).current;
   useEffect(() => {
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
   }, []);

   return (
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
         <View style={styles.card}>
            <View style={styles.dotsRow}>
               <Dot delay={0} />
               <Dot delay={150} />
               <Dot delay={300} />
            </View>
            <Text style={styles.text}>{message}</Text>
         </View>
      </Animated.View>
   );
};

const styles = StyleSheet.create({
   container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#F8FAFC',
   },
   card: {
      backgroundColor: '#ffffff',
      borderRadius: 20,
      paddingHorizontal: 36,
      paddingVertical: 28,
      alignItems: 'center',
      gap: 16,
      shadowColor: '#4F46E5',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 16,
      elevation: 6,
      borderWidth: 1,
      borderColor: '#EEF2FF',
   },
   dotsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      height: 24,
   },
   dot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: '#4F46E5',
   },
   text: {
      fontSize: 14,
      color: '#64748b',
      fontWeight: '500',
   },
});

export default memo(LoadingSpinner);
