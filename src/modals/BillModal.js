import { Ionicons } from '@expo/vector-icons';
import { Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

export default function BillModal({ visible, onClose, isEditing, title, setTitle, amount, setAmount, type, setType, frequency, setFrequency, dueDay, setDueDay, onSave, COLORS }) {
  const styles = getStyles(COLORS);

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <KeyboardAwareScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }} keyboardShouldPersistTaps="handled" enableOnAndroid={true} extraHeight={100} showsVerticalScrollIndicator={false}>
          <View style={styles.modalContent}>
            
            <View style={styles.headerRow}>
              <Text style={styles.modalHeader}>{isEditing ? 'Edit Schedule' : 'Add Scheduled Item'}</Text>
              <TouchableOpacity onPress={onClose}><Ionicons name="close" size={24} color={COLORS.textLight} /></TouchableOpacity>
            </View>

            <View style={styles.typeSelector}>
              <TouchableOpacity style={[styles.typeButton, type === 'expense' && styles.typeButtonActive]} onPress={() => setType('expense')}><Text style={[styles.typeText, type === 'expense' && styles.typeTextActive]}>Bill / Expense</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.typeButton, type === 'income' && styles.typeButtonActive]} onPress={() => setType('income')}><Text style={[styles.typeText, type === 'income' && styles.typeTextActive]}>Income</Text></TouchableOpacity>
            </View>

            <TextInput style={styles.input} placeholderTextColor={COLORS.textLight} placeholder="Description (e.g., Electricity, Salary)" value={title} onChangeText={setTitle} />
            <TextInput style={styles.input} placeholderTextColor={COLORS.textLight} placeholder="Amount (₱)" value={amount} onChangeText={setAmount} keyboardType="numeric" />
            
            <Text style={styles.inputLabel}>Frequency</Text>
            <View style={styles.typeSelector}>
              <TouchableOpacity style={[styles.typeButton, frequency === 'monthly' && styles.typeButtonActive]} onPress={() => setFrequency('monthly')}><Text style={[styles.typeText, frequency === 'monthly' && styles.typeTextActive]}>Monthly</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.typeButton, frequency === 'semi' && styles.typeButtonActive]} onPress={() => setFrequency('semi')}><Text style={[styles.typeText, frequency === 'semi' && styles.typeTextActive]}>Semi-Monthly</Text></TouchableOpacity>
            </View>

            {!isEditing && (
              <>
                <Text style={styles.inputLabel}>Day of the Month Due</Text>
                <TextInput style={styles.input} placeholderTextColor={COLORS.textLight} placeholder="e.g., 15" value={dueDay} onChangeText={setDueDay} keyboardType="numeric" maxLength={2} />
              </>
            )}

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
  inputLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textMuted, marginBottom: 8, marginTop: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  typeSelector: { flexDirection: 'row', backgroundColor: COLORS.border, borderRadius: 10, padding: 4, marginBottom: 15 },
  typeButton: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 8 },
  typeButtonActive: { backgroundColor: COLORS.card, elevation: 2 },
  typeText: { fontSize: 14, fontWeight: '600', color: COLORS.textLight }, 
  typeTextActive: { color: COLORS.textMain },
  input: { backgroundColor: COLORS.border, padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 16, color: COLORS.textMain },
  saveButton: { padding: 15, alignItems: 'center', backgroundColor: COLORS.primary, borderRadius: 10, marginTop: 10 },
  saveText: { fontWeight: 'bold', color: '#fff', fontSize: 16 },
});