import AsyncStorage from '@react-native-async-storage/async-storage';
import { decode } from 'base64-arraybuffer';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import { Alert, Keyboard } from 'react-native';
import { supabase } from '../services/supabase';

export function useDashboardData(userId) {
  const [activeTab, setActiveTab] = useState('solo'); 
  const [selectedPod, setSelectedPod] = useState(null); 
  const [txLimit, setTxLimit] = useState(6);

  const [transactions, setTransactions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [bills, setBills] = useState([]); 
  
  const [wallets, setWallets] = useState([]); 
  const [myPods, setMyPods] = useState([]);
  const [currentPodMembers, setCurrentPodMembers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [userName, setUserName] = useState('');
  const [userAvatar, setUserAvatar] = useState(''); 
  const [loading, setLoading] = useState(true);
  const [needsInitialSetup, setNeedsInitialSetup] = useState(false);
  const [grandTotal, setGrandTotal] = useState(0);

  const fetchIdRef = useRef(0);

  useEffect(() => { loadLocalCache(); fetchProfile(); fetchMyPods(); }, []); 
  useEffect(() => { fetchDashboardData(); }, [activeTab, selectedPod, txLimit]);
  
  useEffect(() => {
    const walletsSum = wallets.reduce((sum, wallet) => sum + parseFloat(wallet.balance), 0);
    setGrandTotal(walletsSum);
  }, [wallets]);

  async function loadLocalCache() {
    try {
      const cachedTx = await AsyncStorage.getItem(`@tx_${userId}`);
      const cachedGoals = await AsyncStorage.getItem(`@goals_${userId}`);
      const cachedBills = await AsyncStorage.getItem(`@bills_${userId}`);
      if (cachedTx) setTransactions(JSON.parse(cachedTx));
      if (cachedGoals) setGoals(JSON.parse(cachedGoals));
      if (cachedBills) setBills(JSON.parse(cachedBills));
    } catch (e) { console.log("Cache load error", e); }
  }

  async function fetchProfile() {
    const { data } = await supabase.from('profiles').select('full_name, avatar_url').eq('id', userId).single();
    if (data) { setUserName(data.full_name || 'My Profile'); setUserAvatar(data.avatar_url || ''); }
  }

  async function fetchMyPods() {
    const { data } = await supabase.from('pod_members').select(`role, pods ( id, name )`).eq('user_id', userId);
    if (data) {
      const formattedPods = data.map(item => ({ id: item.pods.id, name: item.pods.name, role: item.role }));
      setMyPods(formattedPods); fetchNotifications(formattedPods);
    }
  }

  async function fetchNotifications(podList) {
    if (!podList || podList.length === 0) return;
    const podIds = podList.map(p => p.id);
    const { data } = await supabase.from('transactions').select('*, profiles(full_name, avatar_url), pods(name), wallets(name)')
      .in('pod_id', podIds).neq('payer_id', userId).order('created_at', { ascending: false }).limit(15);
    if (data) setNotifications(data);
  }

  async function fetchGroupMembers(podId) {
    setLoading(true);
    const { data, error } = await supabase.from('pod_members').select(`role, profiles ( full_name, avatar_url )`).eq('pod_id', podId);
    if (!error && data) setCurrentPodMembers(data);
    setLoading(false);
  }

  async function fetchDashboardData() {
    const currentFetchId = ++fetchIdRef.current;
    if (transactions.length === 0) setLoading(true);
    
    let txQuery = supabase.from('transactions').select('*, profiles(full_name, avatar_url), pods(name), wallets(name)').order('created_at', { ascending: false }).limit(txLimit);
    let goalQuery = supabase.from('goals').select('*').order('created_at', { ascending: false });
    let walletQuery = supabase.from('wallets').select('*').eq('user_id', userId).order('created_at', { ascending: true });
    let billQuery = supabase.from('bills').select('*').eq('user_id', userId).order('next_due_date', { ascending: true });

    if (activeTab === 'solo') {
      txQuery = txQuery.eq('payer_id', userId).neq('type', 'bill'); 
      goalQuery = goalQuery.eq('created_by', userId).is('pod_id', null);
    } else if (activeTab === 'coop' && selectedPod) {
      txQuery = txQuery.eq('pod_id', selectedPod.id); 
      goalQuery = goalQuery.eq('pod_id', selectedPod.id);
    }

    const [txRes, goalRes, walletRes, billRes] = await Promise.all([txQuery, goalQuery, walletQuery, billQuery]);
    if (currentFetchId !== fetchIdRef.current) return;

    if (!txRes.error) { setTransactions(txRes.data); if (activeTab === 'solo') AsyncStorage.setItem(`@tx_${userId}`, JSON.stringify(txRes.data)); }
    if (!goalRes.error) { setGoals(goalRes.data); if (activeTab === 'solo') AsyncStorage.setItem(`@goals_${userId}`, JSON.stringify(goalRes.data)); }
    if (!billRes.error) { setBills(billRes.data); if (activeTab === 'solo') AsyncStorage.setItem(`@bills_${userId}`, JSON.stringify(billRes.data)); }
    
    if (!walletRes.error) { 
      setWallets(walletRes.data); 
      setNeedsInitialSetup(walletRes.data.length === 0);
    }

    setLoading(false);
  }

  async function saveInitialBalance(amount) {
    if (!amount) return Alert.alert('Required', 'Please enter your starting balance.');
    setLoading(true); Keyboard.dismiss();
    
    const { data: newWallet, error: walletError } = await supabase.from('wallets').insert([{ user_id: userId, name: 'Personal Cash', balance: parseFloat(amount) }]).select().single();
    if (walletError) { Alert.alert('Error', walletError.message); setLoading(false); return; }

    const { error: txError } = await supabase.from('transactions').insert([{ title: 'Initial Balance', amount: parseFloat(amount), type: 'income', payer_id: userId, is_settled: false, paid_amount: 0, wallet_id: newWallet.id }]);
    
    if (!txError) { setNeedsInitialSetup(false); fetchDashboardData(); } else Alert.alert('Error', txError.message);
    setLoading(false);
  }

  // 🚨 NEW: Consolidated Wallet Save with Duplication Checking
  async function saveWallet(editingId, name, balance, onSuccess) { 
    if (!name || !balance) return Alert.alert('Required', 'Please enter a name and balance.'); 
    
    // Check for Duplicates (ignoring case and whitespace, and ignoring the current wallet if editing)
    const isDuplicate = wallets.some(w => w.name.trim().toLowerCase() === name.trim().toLowerCase() && w.id !== editingId);
    if (isDuplicate) return Alert.alert('Duplicate Wallet', `A wallet named "${name.trim()}" already exists. Please choose a different name.`);

    setLoading(true); 
    if (editingId) {
      // Edit Existing
      const { error } = await supabase.from('wallets').update({ name: name.trim(), balance: parseFloat(balance) }).eq('id', editingId);
      if (!error) { onSuccess(); fetchDashboardData(); } else Alert.alert("Error", error.message);
    } else {
      // Create New
      const { error } = await supabase.from('wallets').insert([{ user_id: userId, name: name.trim(), balance: parseFloat(balance) }]); 
      if (!error) { 
        await supabase.from('transactions').insert([{ title: `linked a new wallet: ${name.trim()}`, amount: 0, type: 'system', payer_id: userId, is_settled: true }]); 
        onSuccess(); fetchDashboardData(); 
      } else Alert.alert("Error", error.message); 
    }
    setLoading(false); 
  }

  async function deleteExternalWallet(walletId) { setLoading(true); const walletToDelete = wallets.find(w => w.id === walletId); const { error } = await supabase.from('wallets').delete().eq('id', walletId); if (!error) { if (walletToDelete) { await supabase.from('transactions').insert([{ title: `unlinked wallet: ${walletToDelete.name}`, amount: 0, type: 'system', payer_id: userId, is_settled: true }]); } fetchDashboardData(); } else Alert.alert("Error", error.message); setLoading(false); }
  
  async function saveBill(editingItem, title, amount, type, frequency, dueDay, dueMonth, walletId, onSuccess) { Keyboard.dismiss(); if (!title || !amount) return Alert.alert('Required', 'Please fill all fields.'); setLoading(true); const finalWalletId = walletId === 'none' ? null : walletId; if (editingItem) { await supabase.from('bills').update({ title, amount: parseFloat(amount), type, frequency, wallet_id: finalWalletId }).eq('id', editingItem.id); } else { if (!dueDay) { setLoading(false); return Alert.alert('Required', 'Please enter a due day.'); } if (frequency === 'annual' && !dueMonth) { setLoading(false); return Alert.alert('Required', 'Please enter a due month for annual schedules.'); } let nextDate = new Date(); if (frequency === 'annual') { const m = parseInt(dueMonth) - 1; const d = parseInt(dueDay); nextDate = new Date(nextDate.getFullYear(), m, d); if (nextDate < new Date()) nextDate.setFullYear(nextDate.getFullYear() + 1); } else { const currentDay = nextDate.getDate(); const targetDay = parseInt(dueDay); if (currentDay > targetDay) nextDate.setMonth(nextDate.getMonth() + 1); nextDate.setDate(targetDay); } const y = nextDate.getFullYear(); const mStr = String(nextDate.getMonth() + 1).padStart(2, '0'); const dStr = String(nextDate.getDate()).padStart(2, '0'); const next_due_date = `${y}-${mStr}-${dStr}`; await supabase.from('bills').insert([{ user_id: userId, title, amount: parseFloat(amount), type, frequency, next_due_date, wallet_id: finalWalletId }]); } onSuccess(); fetchDashboardData(); setLoading(false); }
  async function saveExpense(editingItem, newTitle, newAmount, txType, selectedWalletId, payingBillItem, onSuccess) { Keyboard.dismiss(); if (!newTitle || !newAmount) return Alert.alert('Required', 'Please enter a description and amount.'); const amountNum = parseFloat(newAmount); if (editingItem && editingItem.payer_id !== userId) return Alert.alert('Unauthorized Edit', 'You cannot edit this entry because you are not the one who created it.'); const finalTxType = activeTab === 'coop' ? 'bill' : txType; if (activeTab === 'solo') { const wallet = wallets.find(w => w.id === selectedWalletId); if (!wallet) return Alert.alert('Error', 'Wallet not found.'); if (finalTxType === 'expense' && amountNum > wallet.balance) { return Alert.alert('Insufficient Balance', `Your ${wallet.name} only has ₱${wallet.balance.toFixed(2)}.`); } const newBal = finalTxType === 'income' ? wallet.balance + amountNum : wallet.balance - amountNum; await supabase.from('wallets').update({ balance: newBal }).eq('id', selectedWalletId); } setLoading(true); let error; if (payingBillItem) { const parts = payingBillItem.next_due_date.split('-'); let currentYear = parseInt(parts[0]); let currentMonth = parseInt(parts[1]) - 1; let currentDay = parseInt(parts[2]); let nextDate = new Date(currentYear, currentMonth, currentDay); if (payingBillItem.frequency === 'semi') { if (currentDay === 15) nextDate = new Date(currentYear, currentMonth + 1, 0); else nextDate = new Date(currentYear, currentMonth + 1, 15); } else if (payingBillItem.frequency === 'quarterly') { nextDate.setMonth(nextDate.getMonth() + 3); } else if (payingBillItem.frequency === 'annual') { nextDate.setFullYear(nextDate.getFullYear() + 1); } else { nextDate.setMonth(nextDate.getMonth() + 1); } const y = nextDate.getFullYear(); const m = String(nextDate.getMonth() + 1).padStart(2, '0'); const d = String(nextDate.getDate()).padStart(2, '0'); const formattedNext = `${y}-${m}-${d}`; await supabase.from('bills').update({ next_due_date: formattedNext }).eq('id', payingBillItem.id); } if (editingItem) { const res = await supabase.from('transactions').update({ title: newTitle, amount: amountNum, type: finalTxType, wallet_id: selectedWalletId }).eq('id', editingItem.id); error = res.error; } else { const res = await supabase.from('transactions').insert([{ title: newTitle, amount: amountNum, type: finalTxType, payer_id: userId, pod_id: activeTab === 'coop' ? selectedPod?.id : null, is_settled: false, paid_amount: 0, wallet_id: selectedWalletId }]); error = res.error; } if (!error) { onSuccess(); fetchDashboardData(); } else Alert.alert('Database Error', error.message); setLoading(false); }
  async function contribute(selectedItem, contribType, contribAmount, selectedWalletId, onSuccess) { Keyboard.dismiss(); if (!contribAmount || !selectedItem) return Alert.alert('Required', 'Please enter a payment amount.'); const amount = parseFloat(contribAmount); let remaining = contribType === 'goal' ? selectedItem.target_amount - selectedItem.current_amount : selectedItem.amount - (selectedItem.paid_amount || 0); if (amount > remaining) return Alert.alert('Overpayment Blocked', `The remaining balance for this is only ₱${remaining.toFixed(2)}.`); let finalTitle = contribType === 'goal' ? `Goal Contribution: ${selectedItem.title}` : `Payment: ${selectedItem.title}`; const wallet = wallets.find(w => w.id === selectedWalletId); if (!wallet) return Alert.alert('Error', 'Wallet not found.'); if (amount > wallet.balance) return Alert.alert('Insufficient Balance', `Your ${wallet.name} only has ₱${wallet.balance.toFixed(2)}.`); const newBal = wallet.balance - amount; await supabase.from('wallets').update({ balance: newBal }).eq('id', selectedWalletId); setLoading(true); if (contribType === 'goal') { await supabase.from('goal_contributions').insert([{ goal_id: selectedItem.id, user_id: userId, amount }]); await supabase.from('goals').update({ current_amount: selectedItem.current_amount + amount }).eq('id', selectedItem.id); await supabase.from('transactions').insert([{ title: finalTitle, amount: amount, type: 'expense', payer_id: userId, pod_id: activeTab === 'coop' ? selectedPod.id : null, is_settled: true, wallet_id: selectedWalletId }]); } else if (contribType === 'expense') { const newPaidAmount = (selectedItem.paid_amount || 0) + amount; const isNowSettled = newPaidAmount >= selectedItem.amount; await supabase.from('transactions').update({ paid_amount: newPaidAmount, is_settled: isNowSettled }).eq('id', selectedItem.id); await supabase.from('transactions').insert([{ title: finalTitle, amount: amount, type: 'expense', payer_id: userId, pod_id: selectedPod.id, is_settled: true, wallet_id: selectedWalletId }]); } onSuccess(); fetchDashboardData(); setLoading(false); }
  async function saveProfile(editName, editAvatar, onSuccess) { setLoading(true); Keyboard.dismiss(); const { error } = await supabase.from('profiles').update({ full_name: editName, avatar_url: editAvatar }).eq('id', userId); if (!error) { setUserName(editName); setUserAvatar(editAvatar); onSuccess(); fetchDashboardData(); } else Alert.alert('Error', error.message); setLoading(false); }
  async function pickImage(setEditAvatar) { let result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.5, base64: true }); if (!result.canceled) { setLoading(true); const base64Img = result.assets[0].base64; const ext = result.assets[0].uri.substring(result.assets[0].uri.lastIndexOf(".") + 1); const fileName = `${userId}_${Date.now()}.${ext}`; const { error } = await supabase.storage.from('avatars').upload(fileName, decode(base64Img), { contentType: `image/${ext}` }); if (error) Alert.alert("Upload Error", error.message); else { const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName); setEditAvatar(publicUrl); } setLoading(false); } }
  async function createPod(podName, onSuccess) { if (!podName) return; setLoading(true); Keyboard.dismiss(); const { data: newPod } = await supabase.from('pods').insert([{ name: podName }]).select().single(); if (newPod) { await supabase.from('pod_members').insert([{ pod_id: newPod.id, user_id: userId, role: 'admin' }]); await supabase.from('transactions').insert([{ title: 'created this group', amount: 0, type: 'system', payer_id: userId, pod_id: newPod.id, is_settled: true }]); onSuccess(); fetchMyPods(); } setLoading(false); }
  async function joinPod(inviteCode, onSuccess) { if (!inviteCode) return; setLoading(true); Keyboard.dismiss(); const targetPodId = inviteCode.trim(); const { error } = await supabase.from('pod_members').insert([{ pod_id: targetPodId, user_id: userId, role: 'member' }]); if (error) Alert.alert('Join Failed', 'Invalid Invite Code or you are already a member.'); else { await supabase.from('transactions').insert([{ title: 'joined the group', amount: 0, type: 'system', payer_id: userId, pod_id: targetPodId, is_settled: true }]); onSuccess(); fetchMyPods(); } setLoading(false); }
  async function saveGoal(editingItem, goalTitle, goalTarget, onSuccess) { Keyboard.dismiss(); if (!goalTitle || !goalTarget) return Alert.alert('Required', 'Please enter a goal name and target amount.'); const targetNum = parseFloat(goalTarget); if (editingItem && editingItem.created_by !== userId) return Alert.alert('Unauthorized Edit', 'You cannot edit this goal because you did not create it.'); setLoading(true); let error; if (editingItem) { const res = await supabase.from('goals').update({ title: goalTitle, target_amount: targetNum }).eq('id', editingItem.id); error = res.error; } else { const res = await supabase.from('goals').insert([{ title: goalTitle, target_amount: targetNum, current_amount: 0, created_by: userId, pod_id: activeTab === 'coop' ? selectedPod?.id : null }]); error = res.error; if (!error && activeTab === 'coop') await supabase.from('transactions').insert([{ title: `added a new goal: ${goalTitle}`, amount: 0, type: 'system', payer_id: userId, pod_id: selectedPod.id, is_settled: true }]); } if (!error) { onSuccess(); fetchDashboardData(); } else Alert.alert('Database Error', error.message); setLoading(false); }
  async function executeDelete(deleteItem, deleteType, onSuccess) { setLoading(true); const table = deleteType === 'goal' ? 'goals' : deleteType === 'bill' ? 'bills' : 'transactions'; const { error } = await supabase.from(table).delete().eq('id', deleteItem.id); if (!error) { onSuccess(); fetchDashboardData(); } else Alert.alert('Error', error.message); setLoading(false); }

  return {
    activeTab, setActiveTab, selectedPod, setSelectedPod, txLimit, setTxLimit,
    transactions, setTransactions, goals, setGoals, bills, setBills, wallets, myPods, currentPodMembers, notifications,
    userName, userAvatar, loading, needsInitialSetup, grandTotal, 
    saveWallet, deleteExternalWallet, fetchGroupMembers, saveProfile, pickImage, createPod, joinPod, 
    saveExpense, saveGoal, saveBill, contribute, executeDelete, saveInitialBalance 
  };
}