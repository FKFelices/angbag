import { Ionicons } from '@expo/vector-icons';
import { Image, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function ProfileModal({ visible, onClose, userName, editName, setEditName, editAvatar, onPickImage, onSave, onSignOut, COLORS }) {
  const styles = getStyles(COLORS);
  const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=random&color=fff&bold=true`;

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              
              <Text style={styles.modalHeader}>Profile Setup</Text>
              
              <View style={styles.avatarSection}>
                <TouchableOpacity onPress={onPickImage}>
                  <Image source={{ uri: editAvatar || fallbackAvatar }} style={styles.avatarPreview} />
                  <View style={styles.avatarEditBadge}><Ionicons name="camera" size={16} color="#fff" /></View>
                </TouchableOpacity>
              </View>

              <Text style={styles.inputLabel}>Display Name</Text>
              <TextInput style={styles.input} placeholderTextColor={COLORS.textLight} placeholder="Your Name" value={editName} onChangeText={setEditName} returnKeyType="done" onSubmitEditing={onSave} />
              
              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelButton} onPress={onClose}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity>
                <TouchableOpacity style={styles.saveButton} onPress={onSave}><Text style={styles.saveText}>Save</Text></TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.signOutButton} onPress={onSignOut}>
                <Ionicons name="log-out-outline" size={18} color={COLORS.danger} style={{ marginRight: 6 }} />
                <Text style={styles.signOutText}>Sign Out</Text>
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
  modalContent: { backgroundColor: COLORS.card, padding: 25, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '90%' },
  modalHeader: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, color: COLORS.textMain },
  avatarSection: { alignItems: 'center', marginBottom: 25 },
  avatarPreview: { width: 100, height: 100, borderRadius: 50, backgroundColor: COLORS.border },
  avatarEditBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: COLORS.primary, width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: COLORS.card },
  inputLabel: { fontSize: 12, fontWeight: 'bold', color: COLORS.textMuted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: COLORS.border, padding: 15, borderRadius: 10, marginBottom: 20, fontSize: 16, color: COLORS.textMain },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  cancelButton: { flex: 1, padding: 15, alignItems: 'center', backgroundColor: COLORS.border, borderRadius: 10, marginRight: 10 },
  cancelText: { fontWeight: 'bold', color: COLORS.textMain },
  saveButton: { flex: 1, padding: 15, alignItems: 'center', backgroundColor: COLORS.primary, borderRadius: 10, marginLeft: 10 },
  saveText: { fontWeight: 'bold', color: '#fff' },
  signOutButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 15, borderTopWidth: 1, borderTopColor: COLORS.border, marginTop: 10 },
  signOutText: { color: COLORS.danger, fontWeight: 'bold', fontSize: 16 },
});