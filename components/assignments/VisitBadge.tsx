import React, { memo, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { VisitStatus } from '../../types/assignment';
import { getVisitStyle } from '../../utils/visitColors';

interface Props {
   status: VisitStatus;
}

const VisitBadge: React.FC<Props> = ({ status }) => {
   const style = getVisitStyle(status);
   console.log(style, "style");
   const scaleAnim = useRef(new Animated.Value(0.8)).current;
   const opacityAnim = useRef(new Animated.Value(0)).current;

   useEffect(() => {
      Animated.parallel([
         Animated.spring(scaleAnim, { toValue: 1, tension: 220, friction: 14, useNativeDriver: true }),
         Animated.timing(opacityAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();
   }, [status]);

   return (
      <Animated.View
         style={[
            styles.badge,
            {
               backgroundColor: style.background,
               borderColor: style.border,
               transform: [{ scale: scaleAnim }],
               opacity: opacityAnim,
            },
         ]}
      >
         <View style={[styles.dot, { backgroundColor: style.text }]} />
         <Text style={[styles.label, { color: style.text }]}>{style.label}</Text>
      </Animated.View>
   );
};

const styles = StyleSheet.create({
   badge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 20,
      borderWidth: 1,
      alignSelf: 'flex-start',
   },
   dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
   },
   label: {
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.3,
   },
});

export default memo(VisitBadge);
