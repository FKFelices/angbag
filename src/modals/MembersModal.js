import { FlatList, Image, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
export default function MembersModal({ visible, onClose, podName, members, COLORS }) {
  const styles = getStyles(COLORS);
  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
         <View style={[styles.modalContent, { maxHeight: '80%' }]}>
            <Text style={styles.modalHeader}>{podName} Members</Text>
            <FlatList 
               data={members} keyExtractor={(item, index) => index.toString()} 
               renderItem={({item}) => {
                  const rawName = item.profiles?.full_name || 'User'; 
                  const avatarUrl = item.profiles?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(rawName)}&background=random&color=fff&bold=true`;
                  return (
                     <View style={styles.memberListItem}>
                        <Image source={{ uri: avatarUrl }} style={styles.avatarIcon} />
                        <View><Text style={styles.memberName}>{rawName}</Text><Text style={styles.memberRole}>{item.role.toUpperCase()}</Text></View>
                     </View>
                  )
               }}
            />
            <TouchableOpacity style={styles.closeButton} onPress={onClose}><Text style={styles.cancelText}>Close Window</Text></TouchableOpacity>
         </View>
      </View>
    </Modal>
  );
}
const getStyles = (COLORS) => StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.card, padding: 25, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  modalHeader: { fontSize: 20, fontWeight: 'bold', marginBottom: 15, color: COLORS.textMain },
  memberListItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderColor: COLORS.border },
  memberName: { fontSize: 16, fontWeight: 'bold', color: COLORS.textMain },
  memberRole: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  avatarIcon: { width: 40, height: 40, borderRadius: 20, marginRight: 15 },
  closeButton: { padding: 15, alignItems: 'center', backgroundColor: COLORS.border, borderRadius: 10, marginTop: 20, width: '100%' },
  cancelText: { fontWeight: 'bold', color: COLORS.textMain },
});