import React, { memo, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';

interface Props {
   message: string;
   onRetry?: () => void;
}

const ErrorBanner: React.FC<Props> = ({ message, onRetry }) => {
   const slideAnim = useRef(new Animated.Value(-60)).current;
   const opacityAnim = useRef(new Animated.Value(0)).current;

   useEffect(() => {
      Animated.parallel([
         Animated.spring(slideAnim, { toValue: 0, tension: 200, friction: 18, useNativeDriver: true }),
         Animated.timing(opacityAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]).start();
   }, []);

   return (
      <Animated.View
         style={[
            styles.container,
            { transform: [{ translateY: slideAnim }], opacity: opacityAnim },
         ]}
      >
         <View style={styles.iconWrap}>
            <Text style={styles.icon}>⚠️</Text>
         </View>
         <Text style={styles.message} numberOfLines={2}>{message}</Text>
         {onRetry && (
            <TouchableOpacity style={styles.retryBtn} onPress={onRetry} activeOpacity={0.8}>
               <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
         )}
      </Animated.View>
   );
};

const styles = StyleSheet.create({
   container: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginHorizontal: 16,
      marginVertical: 10,
      paddingHorizontal: 14,
      paddingVertical: 12,
      backgroundColor: '#FFF1F2',
      borderRadius: 14,
      borderWidth: 1,
      borderColor: '#FECDD3',
      shadowColor: '#dc2626',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.07,
      shadowRadius: 8,
      elevation: 2,
   },
   iconWrap: {
      width: 32,
      height: 32,
      borderRadius: 10,
      backgroundColor: '#FFE4E6',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
   },
   icon: { fontSize: 15 },
   message: {
      flex: 1,
      fontSize: 13,
      color: '#9F1239',
      lineHeight: 19,
      fontWeight: '500',
   },
   retryBtn: {
      backgroundColor: '#dc2626',
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 10,
      flexShrink: 0,
   },
   retryText: { fontSize: 12, fontWeight: '700', color: '#fff' },
});

export default memo(ErrorBanner);
