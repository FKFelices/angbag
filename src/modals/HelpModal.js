import { Ionicons } from '@expo/vector-icons';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HelpModal({ visible, onClose, COLORS }) {
  const styles = getStyles(COLORS);

  const tips = [
    {
      icon: 'wallet',
      title: 'Managing Wallets',
      desc: 'Tap any wallet to filter your recent transactions. Long-press a wallet to edit its name or delete it.'
    },
    {
      icon: 'receipt',
      title: 'Smart Auto-Pay',
      desc: 'When you click "Mark Paid" on a scheduled bill, Angbag will automatically calculate and advance the next due date for you.'
    },
    {
      icon: 'camera',
      title: 'AI Receipt Scanner',
      desc: 'When adding a transaction, click "Snap Receipt". Our AI will read the photo and try to auto-fill the total amount and wallet for you!'
    },
    {
      icon: 'people',
      title: 'Shared Groups',
      desc: 'Switch to the "Shared" tab to create a group. Anyone with the Invite Code can join to track split expenses and shared goals.'
    }
  ];

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          
          <View style={styles.headerRow}>
            <Text style={styles.modalHeader}>Angbag Guide</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={COLORS.textLight} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
            {tips.map((tip, index) => (
              <View key={index} style={styles.tipCard}>
                <View style={styles.iconContainer}>
                  <Ionicons name={tip.icon} size={24} color={COLORS.primary} />
                </View>
                <View style={styles.textContainer}>
                  <Text style={styles.tipTitle}>{tip.title}</Text>
                  <Text style={styles.tipDesc}>{tip.desc}</Text>
                </View>
              </View>
            ))}
          </ScrollView>

        </View>
      </View>
    </Modal>
  );
}

const getStyles = (COLORS) => StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.card, padding: 25, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '80%' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalHeader: { fontSize: 20, fontWeight: 'bold', color: COLORS.textMain },
  
  tipCard: { flexDirection: 'row', marginBottom: 20, alignItems: 'flex-start' },
  iconContainer: { backgroundColor: COLORS.lightBlue, padding: 12, borderRadius: 12, marginRight: 15 },
  textContainer: { flex: 1 },
  tipTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.textMain, marginBottom: 4 },
  tipDesc: { fontSize: 14, color: COLORS.textMuted, lineHeight: 20 },
});