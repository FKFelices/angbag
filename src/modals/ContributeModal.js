import { Keyboard, KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
export default function ContributeModal({ visible, onClose, type, itemTitle, currentBalance, amount, setAmount, onSave, COLORS }) {
  const styles = getStyles(COLORS);
  return (
    <Modal visible={visible} animationType="fade" transparent={true} onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalOverlay}>
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={Keyboard.dismiss} />
        <View style={styles.modalContent}>
          <Text style={styles.modalHeader}>{type === 'goal' ? 'Add Funds' : 'Pay Share'}: {itemTitle}</Text>
          <Text style={styles.modalSubtitle}>Current Balance: ₱{currentBalance.toFixed(2)}</Text>
          <TextInput style={styles.input} placeholderTextColor={COLORS.textLight} placeholder="Amount to Pay (₱)" value={amount} onChangeText={setAmount} keyboardType="numeric" returnKeyType="done" />
          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={onSave}><Text style={styles.saveText}>Confirm Payment</Text></TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
const getStyles = (COLORS) => StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.card, padding: 25, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  modalHeader: { fontSize: 20, fontWeight: 'bold', marginBottom: 5, color: COLORS.textMain },
  modalSubtitle: { fontSize: 14, color: COLORS.textLight, marginBottom: 20 },
  input: { backgroundColor: COLORS.border, padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 16, color: COLORS.textMain },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  cancelButton: { flex: 1, padding: 15, alignItems: 'center', backgroundColor: COLORS.border, borderRadius: 10, marginRight: 10 },
  cancelText: { fontWeight: 'bold', color: COLORS.textMain },
  saveButton: { flex: 1, padding: 15, alignItems: 'center', backgroundColor: COLORS.primary, borderRadius: 10, marginLeft: 10 },
  saveText: { fontWeight: 'bold', color: '#fff' },
});