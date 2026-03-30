import { Ionicons } from '@expo/vector-icons';
import { FlatList, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
export default function NotificationModal({ visible, onClose, notifications, COLORS }) {
  const styles = getStyles(COLORS);
  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
         <View style={[styles.modalContent, { maxHeight: '80%' }]}>
            <View style={styles.headerRow}>
               <Text style={styles.modalHeader}>Notifications</Text>
               <TouchableOpacity onPress={onClose}><Ionicons name="close-circle" size={28} color={COLORS.textLight} /></TouchableOpacity>
            </View>
            {notifications.length === 0 ? ( <Text style={styles.emptyText}>No recent activity in your groups.</Text> ) : (
               <FlatList data={notifications} keyExtractor={(item) => item.id.toString()} renderItem={({item}) => {
                     const name = item.profiles?.full_name || 'Someone'; const groupName = item.pods?.name || 'a group'; let message = '';
                     if (item.type === 'system') message = `${name} ${item.title} in ${groupName}.`;
                     else if (item.type === 'bill') message = `${name} added a group bill: ${item.title} for ₱${item.amount}.`;
                     else if (item.type === 'expense') message = `${name} made a payment towards ${item.title.toLowerCase()} in ${groupName}.`;
                     else if (item.type === 'income') message = `${name} received a reimbursement in ${groupName}.`;
                     return (
                        <View style={styles.notificationItem}>
                           <Ionicons name="notifications-circle" size={32} color={COLORS.primary} style={{marginRight: 10}} />
                           <Text style={styles.notificationText}>{message}</Text>
                        </View>
                     )
                  }}
               />
            )}
         </View>
      </View>
    </Modal>
  );
}
const getStyles = (COLORS) => StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.card, padding: 25, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  modalHeader: { fontSize: 20, fontWeight: 'bold', color: COLORS.textMain },
  notificationItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderColor: COLORS.border },
  notificationText: { flex: 1, fontSize: 14, color: COLORS.textMain },
  emptyText: { textAlign: 'center', color: COLORS.textLight, marginTop: 20, fontSize: 15 },
});