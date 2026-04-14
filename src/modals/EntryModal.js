import { Ionicons } from '@expo/vector-icons';
import TextRecognition from '@react-native-ml-kit/text-recognition';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
// --- THE NATIVE IMAGE EDITOR ---
import * as ImageManipulator from 'expo-image-manipulator';

export default function EntryModal({ visible, onClose, isEditing, activeTab, txType, setTxType, title, setTitle, amount, setAmount, onSave, wallets, selectedWalletId, setSelectedWalletId, COLORS }) {
  const amountInputRef = useRef(null);
  const styles = getStyles(COLORS);
  
  const [receiptImage, setReceiptImage] = useState(null);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    if (!visible) setReceiptImage(null);
  }, [visible]);

  async function handleSnapReceipt() {
    let result = await ImagePicker.launchImageLibraryAsync({ 
      mediaTypes: ['images'], 
      // Keep initial quality high so the AI can read the text clearly first!
      quality: 1.0, 
    });

    if (!result.canceled) {
      const originalUri = result.assets[0].uri;
      const originalWidth = result.assets[0].width;
      const originalHeight = result.assets[0].height;
      
      // Immediately pin the image so the user knows it's working
      setReceiptImage(originalUri);
      setIsScanning(true);

      try {
        // 1. Run the AI
        const recognitionResult = await TextRecognition.recognize(originalUri);
        const textLower = recognitionResult.text.toLowerCase();

        // 2. Wallet Parser
        let foundWallet = false;
        for (const wallet of wallets) {
          if (textLower.includes(wallet.name.toLowerCase())) {
            setSelectedWalletId(wallet.id);
            foundWallet = true;
            break;
          }
        }

        // 3. The "Max Value" Parser
        const currencyRegex = /[0-9]{1,3}(?:[.,][0-9]{3})*[.,][0-9]{2}/g;
        const allMatches = recognitionResult.text.match(currencyRegex);

        let maxProbableTotal = 0;
        let targetElement = null;

        if (allMatches && allMatches.length > 0) {
          allMatches.forEach(str => {
            let cleanStr = str.replace(/,/g, '');
            if (cleanStr.includes('.') === false && str.includes(',')) {
                cleanStr = str.slice(0, -3).replace(/,/g, '') + '.' + str.slice(-2);
            }
            const value = parseFloat(cleanStr);
            if (value > 0 && value < 500000) {
                if (value > maxProbableTotal) {
                  maxProbableTotal = value;
                }
            }
          });
          
          if (maxProbableTotal > 0) {
            setAmount(maxProbableTotal.toString());
            const foundWalletName = wallets.find(w => w.id === selectedWalletId)?.name || 'Generic';
            setTitle(`Confirmed ${foundWalletName} Total: ₱${maxProbableTotal.toLocaleString()}`);
          }
        }

        // 4. Find the Exact Bounding Box of the Total
        if (maxProbableTotal > 0 && recognitionResult.lines) {
          recognitionResult.lines.forEach(line => {
            if (line.elements) {
              line.elements.forEach(element => {
                // If this specific word contains our max total, save its location!
                if (element.text.includes(maxProbableTotal.toString())) {
                  targetElement = element;
                }
              });
            }
          });
        }

        // --- 5. THE MINI PHOTOSHOP (CROP & COMPRESS) ---
        let finalImageUri = originalUri;
        let actions = [];

        if (targetElement && targetElement.boundingBox) {
          const { boundingBox } = targetElement;
          const padding = 60; // Adds a nice border around the text

          // Math to ensure our crop box doesn't accidentally go off the edge of the photo
          const originX = Math.max(0, boundingBox.left - padding);
          const originY = Math.max(0, boundingBox.top - padding);
          
          const maxAvailableWidth = originalWidth - originX;
          const maxAvailableHeight = originalHeight - originY;
          
          const cropWidth = Math.min(boundingBox.width + (padding * 2), maxAvailableWidth);
          const cropHeight = Math.min(boundingBox.height + (padding * 2), maxAvailableHeight);

          // Tell the manipulator to crop it
          actions.push({ crop: { originX, originY, width: cropWidth, height: cropHeight } });
        }

        // Run the manipulator! 
        // Notice we ALWAYS run it, even if we didn't find a crop box, so we can apply the `compress: 0.4`
        const manipResult = await ImageManipulator.manipulateAsync(
          originalUri,
          actions, // Will be empty if no total was found, which is fine!
          { compress: 0.4, format: ImageManipulator.SaveFormat.JPEG } // 0.4 means reduce file size by 60%!
        );

        // Update the UI with the final, lightweight, zoomed-in image
        setReceiptImage(manipResult.uri);

      } catch (error) {
        console.error("Scanner Error:", error);
        Alert.alert("Scanner Error", "Could not process the image.");
      }
      setIsScanning(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      {/* FIX: Use undefined for Android so the OS handles the modal keyboard natively */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            
            {/* FIX: Add contentContainerStyle with paddingBottom so the Save button isn't cut off */}
            <ScrollView 
              contentContainerStyle={{ paddingBottom: 20 }} 
              showsVerticalScrollIndicator={false} 
              keyboardShouldPersistTaps="handled"
            >
              
              <View style={styles.headerRow}>
                 <Text style={styles.modalHeader}>{isEditing ? 'Edit Entry' : `Add ${activeTab === 'coop' ? 'Shared Expense' : 'Personal Entry'}`}</Text>
                 
                 {!isEditing && !receiptImage && (
                   <TouchableOpacity style={styles.scanButton} onPress={handleSnapReceipt} disabled={isScanning}>
                     {isScanning ? (
                       <ActivityIndicator size="small" color={COLORS.primary} />
                     ) : (
                       <Ionicons name="camera-outline" size={18} color={COLORS.primary} />
                     )}
                     <Text style={styles.scanButtonText}>{isScanning ? 'Reading...' : 'Snap Receipt'}</Text>
                   </TouchableOpacity>
                 )}
              </View>

              {receiptImage && (
                <View style={styles.receiptPreviewContainer}>
                  {/* Notice resizeMode is 'contain' so the crop isn't distorted */}
                  <Image source={{ uri: receiptImage }} style={styles.receiptImage} resizeMode="contain" />
                  <TouchableOpacity style={styles.removeImageBtn} onPress={() => setReceiptImage(null)}>
                    <Ionicons name="close-circle" size={24} color={COLORS.danger} />
                  </TouchableOpacity>
                </View>
              )}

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
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  modalHeader: { fontSize: 20, fontWeight: 'bold', color: COLORS.textMain },
  scanButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.lightBlue, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20 },
  scanButtonText: { color: COLORS.primary, fontWeight: 'bold', fontSize: 12, marginLeft: 4 },
  
  receiptPreviewContainer: { position: 'relative', marginBottom: 20, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border, backgroundColor: '#000' }, // Black background helps contrast cropped white receipts
  receiptImage: { width: '100%', height: 180 }, 
  removeImageBtn: { position: 'absolute', top: 5, right: 5, backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: 15, zIndex: 10 },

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