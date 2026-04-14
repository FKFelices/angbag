import { useRef } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function WalletModal({ visible, onClose, walletName, setWalletName, walletBalance, setWalletBalance, onSave, COLORS }) {
  const balanceRef = useRef(null);
  const styles = getStyles(COLORS);

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.modalHeader}>Add External Wallet</Text>
              <Text style={styles.modalSubtitle}>Manual tracking for BPI, GCash, Maya, etc.</Text>
              
              <TextInput style={styles.input} placeholderTextColor={COLORS.textLight} placeholder="Wallet Name (e.g., GCash)" value={walletName} onChangeText={setWalletName} returnKeyType="next" onSubmitEditing={() => balanceRef.current?.focus()} />
              <TextInput ref={balanceRef} style={styles.input} placeholderTextColor={COLORS.textLight} placeholder="Current Balance (₱)" value={walletBalance} onChangeText={setWalletBalance} keyboardType="numeric" returnKeyType="done" onSubmitEditing={onSave} />
              
              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelButton} onPress={onClose}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity>
                <TouchableOpacity style={styles.saveButton} onPress={onSave}><Text style={styles.saveText}>Save Wallet</Text></TouchableOpacity>
              </View>
            </ScrollView>

          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const getStyles = (COLORS) => StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.card, padding: 25, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '90%' },
  modalHeader: { fontSize: 20, fontWeight: 'bold', marginBottom: 5, color: COLORS.textMain },
  modalSubtitle: { fontSize: 13, color: COLORS.textMuted, marginBottom: 20 },
  input: { backgroundColor: COLORS.border, padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 16, color: COLORS.textMain },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  cancelButton: { flex: 1, padding: 15, alignItems: 'center', backgroundColor: COLORS.border, borderRadius: 10, marginRight: 10 },
  cancelText: { fontWeight: 'bold', color: COLORS.textMain },
  saveButton: { flex: 1, padding: 15, alignItems: 'center', backgroundColor: COLORS.primary, borderRadius: 10, marginLeft: 10 },
  saveText: { fontWeight: 'bold', color: '#fff' },
});