import { Ionicons } from '@expo/vector-icons';
import { Image, Keyboard, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
export default function ProfileModal({ visible, onClose, userName, editName, setEditName, editAvatar, onPickImage, onSave, onSignOut, COLORS }) {
  const styles = getStyles(COLORS);
  return (
    <Modal visible={visible} animationType="fade" transparent={true} onRequestClose={onClose}>
      <KeyboardAwareScrollView 
              contentContainerStyle={styles.modalOverlay} 
              keyboardShouldPersistTaps="handled"
              extraScrollHeight={20} // Gives a little breathing room above the keyboard
            >
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={Keyboard.dismiss} />
        <View style={styles.modalContent}>
          <Text style={styles.modalHeader}>Account Settings</Text>
          <View style={styles.avatarPreviewContainer}>
            <Image source={{ uri: editAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=random&color=fff` }} style={styles.largeAvatarPreview} />
            <TouchableOpacity style={styles.pickImageButton} onPress={onPickImage}><Ionicons name="image-outline" size={16} color={COLORS.primary} style={{ marginRight: 6 }} /><Text style={styles.pickImageText}>Choose Photo</Text></TouchableOpacity>
          </View>
          <TextInput style={styles.input} placeholderTextColor={COLORS.textLight} placeholder="Display Name" value={editName} onChangeText={setEditName} returnKeyType="done" onSubmitEditing={onSave} />
          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={onSave}><Text style={styles.saveText}>Save Profile</Text></TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.dangerButton} onPress={onSignOut}><Text style={styles.dangerText}>Sign Out</Text></TouchableOpacity>
        </View>
      </KeyboardAwareScrollView>
    </Modal>
  );
}
const getStyles = (COLORS) => StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.card, padding: 25, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  modalHeader: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, color: COLORS.textMain },
  avatarPreviewContainer: { alignItems: 'center', marginBottom: 20 },
  largeAvatarPreview: { width: 100, height: 100, borderRadius: 50, marginBottom: 10, backgroundColor: COLORS.border },
  pickImageButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.lightBlue, paddingVertical: 8, paddingHorizontal: 15, borderRadius: 10 },
  pickImageText: { color: COLORS.primary, fontWeight: 'bold', fontSize: 14 },
  input: { backgroundColor: COLORS.border, padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 16, color: COLORS.textMain },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  cancelButton: { flex: 1, padding: 15, alignItems: 'center', backgroundColor: COLORS.border, borderRadius: 10, marginRight: 10 },
  cancelText: { fontWeight: 'bold', color: COLORS.textMain },
  saveButton: { flex: 1, padding: 15, alignItems: 'center', backgroundColor: COLORS.primary, borderRadius: 10, marginLeft: 10 },
  saveText: { fontWeight: 'bold', color: '#fff' },
  dangerButton: { marginTop: 20, padding: 15, alignItems: 'center', backgroundColor: '#ffe6e6', borderRadius: 10 },
  dangerText: { color: COLORS.danger, fontWeight: 'bold' },
});