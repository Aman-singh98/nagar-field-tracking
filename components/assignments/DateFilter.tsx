import React, { useState, memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format, parseISO, isToday, isYesterday } from 'date-fns';

interface Props {
   selectedDate: string;
   onChange: (date: string) => void;
}

const DateFilter: React.FC<Props> = ({ selectedDate, onChange }) => {
   const [showPicker, setShowPicker] = useState(false);

   const handleValueChange = (date?: Date) => {
      if (Platform.OS === 'android') setShowPicker(false);
      if (date) onChange(format(date, 'yyyy-MM-dd'));
   };

   const parsedDate = parseISO(selectedDate);
   const label = isToday(parsedDate) ? 'Today' : isYesterday(parsedDate) ? 'Yesterday' : format(parsedDate, 'MMM d, yyyy');

   return (
      <View style={styles.container}>
         <Text style={styles.label}>Showing assignments for</Text>
         <TouchableOpacity style={styles.pill} onPress={() => setShowPicker(true)} activeOpacity={0.8}>
            <Text style={styles.calIcon}>📅</Text>
            <Text style={styles.dateText}>{label}</Text>
            <Text style={styles.chevron}>⌄</Text>
         </TouchableOpacity>
         {showPicker && (
            <DateTimePicker
               value={parsedDate}
               mode="date"
               display={Platform.OS === 'ios' ? 'inline' : 'default'}
               maximumDate={new Date()}
               onChange={(_event, date) => {
                  if (Platform.OS === 'android') setShowPicker(false);
                  if (date) onChange(format(date, 'yyyy-MM-dd'));
               }}
            />
            // <DateTimePicker
            //    value={parsedDate}
            //    mode="date"
            //    display={Platform.OS === 'ios' ? 'inline' : 'default'}
            //    maximumDate={new Date()}
            //    onValueChange={handleValueChange}
            // />
         )}
      </View>
   );
};

const styles = StyleSheet.create({
   container: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      backgroundColor: '#FFFFFF',
      borderRadius: 0,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderBottomWidth: 1,
      borderBottomColor: '#F0EBE1',
   },
   label: { fontSize: 13, color: '#94A3B8', fontWeight: '400' },
   pill: {
      flexDirection: 'row', alignItems: 'center', gap: 5,
      backgroundColor: '#EEF2FF', paddingHorizontal: 13, paddingVertical: 7,
      borderRadius: 22, borderWidth: 1, borderColor: '#C7D2FE',
   },
   calIcon: { fontSize: 14 },
   dateText: { fontSize: 13, fontWeight: '700', color: '#4F46E5' },
   chevron: { fontSize: 12, color: '#4F46E5', fontWeight: '700' },
});

export default memo(DateFilter);
