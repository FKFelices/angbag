import { useRef } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

export default function EntryModal({ visible, onClose, isEditing, activeTab, txType, setTxType, title, setTitle, amount, setAmount, onSave, wallets, selectedWalletId, setSelectedWalletId, COLORS }) {
  const amountInputRef = useRef(null);
  const styles = getStyles(COLORS);

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <KeyboardAwareScrollView 
        contentContainerStyle={styles.modalOverlay} 
        keyboardShouldPersistTaps="handled" 
        extraScrollHeight={20}
      >
        <View style={styles.modalContent}>
          <Text style={styles.modalHeader}>{isEditing ? 'Edit Entry' : `Add ${activeTab === 'coop' ? 'Shared Expense' : 'Personal Entry'}`}</Text>
          
          {!isEditing && (
            <View>
              <Text style={styles.inputLabel}>Select Wallet</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.walletScroll}>
                {wallets.map(w => (
                  <TouchableOpacity key={w.id} style={[styles.walletPill, selectedWalletId === w.id && styles.walletPillActive]} onPress={() => setSelectedWalletId(w.id)}>
                      <Text style={[styles.walletPillText, selectedWalletId === w.id && styles.walletPillTextActive]}>{w.name}</Text>
                      <Text style={[styles.walletPillBal, selectedWalletId === w.id && styles.walletPillTextActive]}>₱{w.balance.toLocaleString()}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {!isEditing && activeTab === 'solo' && (
            <View style={styles.typeSelector}>
              <TouchableOpacity style={[styles.typeButton, txType === 'expense' && styles.typeButtonActive]} onPress={() => setTxType('expense')}><Text style={[styles.typeText, txType === 'expense' && styles.typeTextActive]}>Expense</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.typeButton, txType === 'income' && styles.typeButtonActive]} onPress={() => setTxType('income')}><Text style={[styles.typeText, txType === 'income' && styles.typeTextActive]}>Income</Text></TouchableOpacity>
            </View>
          )}

          <TextInput style={styles.input} placeholderTextColor={COLORS.textLight} placeholder="Description (e.g., Groceries, Salary)" value={title} onChangeText={setTitle} returnKeyType="next" onSubmitEditing={() => amountInputRef.current?.focus()} />
          <TextInput ref={amountInputRef} style={styles.input} placeholderTextColor={COLORS.textLight} placeholder="Amount (₱)" value={amount} onChangeText={setAmount} keyboardType="numeric" returnKeyType="done" onSubmitEditing={onSave} />
          
          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={onSave}><Text style={styles.saveText}>{isEditing ? 'Update' : 'Save'}</Text></TouchableOpacity>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </Modal>
  );
}

const getStyles = (COLORS) => StyleSheet.create({
  modalOverlay: { flexGrow: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.card, padding: 25, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  modalHeader: { fontSize: 20, fontWeight: 'bold', marginBottom: 15, color: COLORS.textMain },
  
  inputLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textMuted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  walletScroll: { flexDirection: 'row', marginBottom: 20 },
  walletPill: { backgroundColor: COLORS.border, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, marginRight: 10, borderWidth: 1, borderColor: COLORS.border },
  walletPillActive: { backgroundColor: COLORS.lightBlue, borderColor: COLORS.primary },
  walletPillText: { fontSize: 14, fontWeight: '600', color: COLORS.textMuted, marginBottom: 2 },
  walletPillTextActive: { color: COLORS.primary },
  walletPillBal: { fontSize: 12, fontWeight: 'bold', color: COLORS.textMain },

  typeSelector: { flexDirection: 'row', backgroundColor: COLORS.border, borderRadius: 10, padding: 4, marginBottom: 20 },
  typeButton: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 8 },
  typeButtonActive: { backgroundColor: COLORS.card, elevation: 2 },
  typeText: { fontSize: 14, fontWeight: '600', color: COLORS.textLight }, typeTextActive: { color: COLORS.textMain },
  input: { backgroundColor: COLORS.border, padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 16, color: COLORS.textMain },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  cancelButton: { flex: 1, padding: 15, alignItems: 'center', backgroundColor: COLORS.border, borderRadius: 10, marginRight: 10 },
  cancelText: { fontWeight: 'bold', color: COLORS.textMain },
  saveButton: { flex: 1, padding: 15, alignItems: 'center', backgroundColor: COLORS.primary, borderRadius: 10, marginLeft: 10 },
  saveText: { fontWeight: 'bold', color: '#fff' },
});