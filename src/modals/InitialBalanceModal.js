import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function InitialBalanceModal({ visible, amount, setAmount, onSave, COLORS }) {
  const styles = getStyles(COLORS);
  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              
              <Text style={styles.modalHeader}>Welcome to Angbag!</Text>
              <Text style={styles.modalSubtitle}>To get started, please enter your current total cash balance. You can link your other wallets later.</Text>
              
              <TextInput style={styles.input} placeholderTextColor={COLORS.textLight} placeholder="Starting Balance (₱)" value={amount} onChangeText={setAmount} keyboardType="numeric" returnKeyType="done" onSubmitEditing={onSave} />
              
              <TouchableOpacity style={styles.saveButton} onPress={onSave}>
                <Text style={styles.saveText}>Start Tracking</Text>
              </TouchableOpacity>

            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const getStyles = (COLORS) => StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.card, padding: 30, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '90%' },
  modalHeader: { fontSize: 24, fontWeight: '900', color: COLORS.primary, marginBottom: 10 },
  modalSubtitle: { fontSize: 14, color: COLORS.textMuted, marginBottom: 25, lineHeight: 20 },
  input: { backgroundColor: COLORS.border, padding: 15, borderRadius: 10, marginBottom: 20, fontSize: 16, color: COLORS.textMain },
  saveButton: { padding: 15, alignItems: 'center', backgroundColor: COLORS.primary, borderRadius: 10 },
  saveText: { fontWeight: 'bold', color: '#fff', fontSize: 16 },
});