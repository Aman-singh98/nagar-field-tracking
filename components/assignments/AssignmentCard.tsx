import React, { memo, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableWithoutFeedback } from 'react-native';
import { Assignment } from '../../types/assignment';
import { formatRelativeDate } from '../../utils/dateHelpers';
import VisitBadge from './VisitBadge';

interface Props {
   assignment: Assignment;
   onPress: (id: string) => void;
}

const STATUS_THEME = {
   Visited: {
      accent: '#16a34a', headerBg: '#F0FDF4', bar: '#16a34a',
      badgeBg: '#DCFCE7', badgeText: '#15803D',
   },
   Missed: {
      accent: '#DC2626', headerBg: '#FFF1F2', bar: '#DC2626',
      badgeBg: '#FEE2E2', badgeText: '#B91C1C',
   },
   Pending: {
      accent: '#4F46E5', headerBg: '#EEF2FF', bar: '#4F46E5',
      badgeBg: '#E0E7FF', badgeText: '#3730A3',
   },
};

const AssignmentCard: React.FC<Props> = ({ assignment, onPress }) => {
   const total = assignment.routeCenters.length;
   const visited = assignment.routeCenters.filter(c => c.visitStatus === 'Visited').length;
   const missed = assignment.routeCenters.filter(c => c.visitStatus === 'Missed').length;
   const status = missed > 0 ? 'Missed' : visited === total && total > 0 ? 'Visited' : 'Pending';
   const theme = STATUS_THEME[status];
   const pct = total > 0 ? (visited / total) * 100 : 0;

   const scaleAnim = useRef(new Animated.Value(1)).current;
   const onPressIn = () => Animated.spring(scaleAnim, { toValue: 0.975, useNativeDriver: true, tension: 300, friction: 20 }).start();
   const onPressOut = () => Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 300, friction: 20 }).start();

   return (
      <TouchableWithoutFeedback onPress={() => onPress(assignment.id)} onPressIn={onPressIn} onPressOut={onPressOut}>
         <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }] }]}>

            {/* Colored left accent bar */}
            <View style={[styles.accentBar, { backgroundColor: theme.bar }]} />

            <View style={styles.inner}>
               {/* Colored header zone */}
               <View style={[styles.cardHeader, { backgroundColor: theme.headerBg }]}>
                  <View style={styles.headerTop}>
                     <Text style={styles.title} numberOfLines={1}>{assignment.title}</Text>
                     <VisitBadge status={status} />
                  </View>
                  <View style={styles.employeeRow}>
                     <View style={[styles.avatarCircle, { backgroundColor: theme.accent + '22' }]}>
                        <Text style={[styles.avatarLetter, { color: theme.accent }]}>
                           {assignment.employeeName.charAt(0).toUpperCase()}
                        </Text>
                     </View>
                     <Text style={styles.employeeName}>{assignment.employeeName}</Text>
                  </View>
               </View>

               {/* Body */}
               <View style={styles.body}>
                  {/* Progress row */}
                  <View style={styles.progressRow}>
                     <View style={styles.progressTrack}>
                        <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: theme.accent }]} />
                     </View>
                     <Text style={[styles.progressLabel, { color: theme.accent }]}>
                        {visited}/{total}
                     </Text>
                  </View>

                  {/* Footer */}
                  <View style={styles.footer}>
                     <View style={styles.dateBadge}>
                        <Text style={styles.dateIcon}>📅</Text>
                        <Text style={styles.dateText}>{formatRelativeDate(assignment.date + 'T00:00:00')}</Text>
                     </View>
                     <View style={styles.stopsBadge}>
                        <Text style={styles.stopsText}>{total} stops</Text>
                     </View>
                     <View style={[styles.arrowBtn, { backgroundColor: theme.accent }]}>
                        <Text style={styles.arrowText}>›</Text>
                     </View>
                  </View>
               </View>
            </View>

         </Animated.View>
      </TouchableWithoutFeedback>
   );
};

const styles = StyleSheet.create({
   card: {
      flexDirection: 'row',
      backgroundColor: '#FFFFFF',
      borderRadius: 18,
      marginHorizontal: 16,
      marginVertical: 6,
      overflow: 'hidden',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.07,
      shadowRadius: 10,
      elevation: 3,
   },
   accentBar: { width: 5 },
   inner: { flex: 1 },

   // Colored header zone
   cardHeader: {
      paddingHorizontal: 14,
      paddingTop: 13,
      paddingBottom: 11,
   },
   headerTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 8,
      marginBottom: 8,
   },
   title: {
      flex: 1,
      fontSize: 15,
      fontWeight: '700',
      color: '#0F172A',
      letterSpacing: -0.2,
      lineHeight: 20,
   },
   employeeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
   },
   avatarCircle: {
      width: 22,
      height: 22,
      borderRadius: 11,
      alignItems: 'center',
      justifyContent: 'center',
   },
   avatarLetter: { fontSize: 11, fontWeight: '800' },
   employeeName: { fontSize: 12, color: '#475569', fontWeight: '600' },

   // Body
   body: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 12 },

   progressRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 10,
   },
   progressTrack: {
      flex: 1,
      height: 5,
      backgroundColor: '#F1F5F9',
      borderRadius: 3,
      overflow: 'hidden',
   },
   progressFill: { height: '100%', borderRadius: 3 },
   progressLabel: { fontSize: 11, fontWeight: '800', width: 36, textAlign: 'right' },

   footer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
   },
   dateBadge: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
   },
   dateIcon: { fontSize: 12 },
   dateText: { fontSize: 12, color: '#64748B', fontWeight: '500' },
   stopsBadge: {
      backgroundColor: '#F1F5F9',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
   },
   stopsText: { fontSize: 11, color: '#475569', fontWeight: '600' },
   arrowBtn: {
      width: 26,
      height: 26,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
   },
   arrowText: { fontSize: 16, color: '#fff', fontWeight: '700', lineHeight: 20 },
});

export default memo(AssignmentCard);
