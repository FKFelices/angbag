import { Keyboard, Modal, StyleSheet, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
export default function InitialBalanceModal({ visible, amount, setAmount, onSave, COLORS }) {
  const styles = getStyles(COLORS);
  return (
    <Modal visible={visible} animationType="fade" transparent={true}>
      <KeyboardAwareScrollView 
              contentContainerStyle={styles.modalOverlay} 
              keyboardShouldPersistTaps="handled"
              extraScrollHeight={20} // Gives a little breathing room above the keyboard
            >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>Welcome to Angbag! 🎉</Text>
            <Text style={styles.modalSubtitle}>To set up your ledger, please enter your starting pocket money or current balance.</Text>
            <TextInput style={styles.input} placeholder="Starting Amount (₱)" placeholderTextColor={COLORS.textLight} value={amount} onChangeText={setAmount} keyboardType="numeric" returnKeyType="done" />
            <TouchableOpacity style={styles.saveButton} onPress={onSave}><Text style={styles.saveText}>Set Balance & Start</Text></TouchableOpacity>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAwareScrollView>
    </Modal>
  );
}
const getStyles = (COLORS) => StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: COLORS.card, padding: 25, borderRadius: 20 },
  modalHeader: { fontSize: 22, fontWeight: 'bold', marginBottom: 10, color: COLORS.textMain, textAlign: 'center' },
  modalSubtitle: { fontSize: 15, color: COLORS.textMuted, marginBottom: 25, textAlign: 'center', lineHeight: 22 },
  input: { backgroundColor: COLORS.border, padding: 15, borderRadius: 10, marginBottom: 20, fontSize: 18, color: COLORS.textMain, textAlign: 'center', fontWeight: 'bold' },
  saveButton: { padding: 15, alignItems: 'center', backgroundColor: COLORS.primary, borderRadius: 10 },
  saveText: { fontWeight: 'bold', color: '#fff', fontSize: 16 },
});