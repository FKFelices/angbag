import { Ionicons } from '@expo/vector-icons';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

export default function BillModal({ visible, onClose, isEditing, title, setTitle, amount, setAmount, type, setType, frequency, setFrequency, dueDay, setDueDay, dueMonth, setDueMonth, wallets, selectedWalletId, setSelectedWalletId, onSave, COLORS }) {
  const styles = getStyles(COLORS);

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <KeyboardAwareScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }} keyboardShouldPersistTaps="handled" enableOnAndroid={true} extraHeight={100} showsVerticalScrollIndicator={false}>
          <View style={styles.modalContent}>
            
            <View style={styles.headerRow}>
              <Text style={styles.modalHeader}>
                {isEditing ? 'Edit Schedule' : (type === 'income' ? 'Add Scheduled Income' : 'Add Scheduled Bill')}
              </Text>
              <TouchableOpacity onPress={onClose}><Ionicons name="close" size={24} color={COLORS.textLight} /></TouchableOpacity>
            </View>

            <TextInput 
              style={styles.input} 
              placeholderTextColor={COLORS.textLight} 
              placeholder={type === 'income' ? "Description (e.g., Salary, Rent Income)" : "Description (e.g., Electricity, Internet)"} 
              value={title} 
              onChangeText={setTitle} 
            />
            
            <TextInput style={styles.input} placeholderTextColor={COLORS.textLight} placeholder="Amount (₱)" value={amount} onChangeText={setAmount} keyboardType="numeric" />
            
            <Text style={styles.inputLabel}>Frequency</Text>
            <View style={styles.gridSelector}>
              <TouchableOpacity style={[styles.gridButton, frequency === 'monthly' && styles.gridButtonActive]} onPress={() => setFrequency('monthly')}><Text style={[styles.typeText, frequency === 'monthly' && styles.typeTextActive]}>Monthly</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.gridButton, frequency === 'semi' && styles.gridButtonActive]} onPress={() => setFrequency('semi')}><Text style={[styles.typeText, frequency === 'semi' && styles.typeTextActive]}>Semi-Monthly</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.gridButton, frequency === 'quarterly' && styles.gridButtonActive]} onPress={() => setFrequency('quarterly')}><Text style={[styles.typeText, frequency === 'quarterly' && styles.typeTextActive]}>Quarterly</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.gridButton, frequency === 'annual' && styles.gridButtonActive]} onPress={() => setFrequency('annual')}><Text style={[styles.typeText, frequency === 'annual' && styles.typeTextActive]}>Annual</Text></TouchableOpacity>
            </View>

            {!isEditing && (
              <>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  {frequency === 'annual' && (
                    <View style={{ flex: 1, marginRight: 10 }}>
                      <Text style={styles.inputLabel}>Due Month</Text>
                      <TextInput style={styles.input} placeholderTextColor={COLORS.textLight} placeholder="Month (1-12)" value={dueMonth} onChangeText={setDueMonth} keyboardType="numeric" maxLength={2} />
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.inputLabel}>Due Day</Text>
                    <TextInput style={styles.input} placeholderTextColor={COLORS.textLight} placeholder="Day (1-31)" value={dueDay} onChangeText={setDueDay} keyboardType="numeric" maxLength={2} />
                  </View>
                </View>
              </>
            )}

            {/* 🚨 HERE IS THE WALLET LOCK FEATURE! */}
            <Text style={styles.inputLabel}>Lock to Wallet (Optional)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.walletScroll} keyboardShouldPersistTaps="always">
              <TouchableOpacity style={[styles.walletPill, selectedWalletId === 'none' && styles.walletPillActive]} onPress={() => setSelectedWalletId('none')}>
                  <Text style={[styles.walletPillText, selectedWalletId === 'none' && styles.walletPillTextActive, { marginTop: 6 }]}>Ask Every Time</Text>
              </TouchableOpacity>
              
              {wallets && wallets.map(w => (
                <TouchableOpacity key={w.id} style={[styles.walletPill, selectedWalletId === w.id && styles.walletPillActive]} onPress={() => setSelectedWalletId(w.id)}>
                    <Text style={[styles.walletPillText, selectedWalletId === w.id && styles.walletPillTextActive]}>{w.name}</Text>
                    <Text style={[styles.walletPillBal, selectedWalletId === w.id && styles.walletPillTextActive]}>₱{w.balance.toLocaleString()}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity style={styles.saveButton} onPress={onSave}>
              <Text style={styles.saveText}>Save Schedule</Text>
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
  
  gridSelector: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 10 },
  gridButton: { width: '48%', backgroundColor: COLORS.border, paddingVertical: 12, alignItems: 'center', borderRadius: 8, marginBottom: 10 },
  gridButtonActive: { backgroundColor: COLORS.card, elevation: 1, borderWidth: 1, borderColor: COLORS.primary },
  
  walletScroll: { flexDirection: 'row', marginBottom: 5 },
  walletPill: { backgroundColor: COLORS.border, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, marginRight: 10, borderWidth: 1, borderColor: COLORS.border },
  walletPillActive: { backgroundColor: COLORS.lightBlue, borderColor: COLORS.primary },
  walletPillText: { fontSize: 14, fontWeight: '600', color: COLORS.textMuted, marginBottom: 2 },
  walletPillTextActive: { color: COLORS.primary },
  walletPillBal: { fontSize: 12, fontWeight: 'bold', color: COLORS.textMain },

  typeText: { fontSize: 14, fontWeight: '600', color: COLORS.textLight }, 
  typeTextActive: { color: COLORS.textMain },
  input: { backgroundColor: COLORS.border, padding: 15, borderRadius: 10, marginBottom: 10, fontSize: 16, color: COLORS.textMain },
  saveButton: { padding: 15, alignItems: 'center', backgroundColor: COLORS.primary, borderRadius: 10, marginTop: 15 },
  saveText: { fontWeight: 'bold', color: '#fff', fontSize: 16 },
});