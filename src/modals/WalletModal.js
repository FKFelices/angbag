import { Ionicons } from '@expo/vector-icons';
import { Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

export default function WalletModal({ visible, onClose, isEditing, walletName, setWalletName, walletBalance, setWalletBalance, onSave, COLORS }) {
  const styles = getStyles(COLORS);

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <KeyboardAwareScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }} keyboardShouldPersistTaps="handled" enableOnAndroid={true} extraHeight={100} showsVerticalScrollIndicator={false}>
          <View style={styles.modalContent}>
            
            <View style={styles.headerRow}>
              {/* 🚨 DYNAMIC HEADER */}
              <Text style={styles.modalHeader}>{isEditing ? 'Edit Wallet' : 'Add New Wallet'}</Text>
              <TouchableOpacity onPress={onClose}><Ionicons name="close" size={24} color={COLORS.textLight} /></TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Wallet Name</Text>
            <TextInput style={styles.input} placeholderTextColor={COLORS.textLight} placeholder="e.g., BDO Account, Gcash" value={walletName} onChangeText={setWalletName} />
            
            <Text style={styles.inputLabel}>Current Balance</Text>
            <TextInput style={styles.input} placeholderTextColor={COLORS.textLight} placeholder="Amount (₱)" value={walletBalance} onChangeText={setWalletBalance} keyboardType="numeric" />
            
            <TouchableOpacity style={styles.saveButton} onPress={onSave}>
              <Text style={styles.saveText}>{isEditing ? 'Update Wallet' : 'Save Wallet'}</Text>
            </TouchableOpacity>

          </View>
        </KeyboardAwareScrollView>
      </View>
    </Modal>
  );
}

const getStyles = (COLORS) => StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: { backgroundColor: COLORS.card, padding: 25, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalHeader: { fontSize: 20, fontWeight: 'bold', color: COLORS.textMain },
  inputLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textMuted, marginBottom: 8, marginTop: 5, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: COLORS.border, padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 16, color: COLORS.textMain },
  saveButton: { padding: 15, alignItems: 'center', backgroundColor: COLORS.primary, borderRadius: 10, marginTop: 10 },
  saveText: { fontWeight: 'bold', color: '#fff', fontSize: 16 },
});