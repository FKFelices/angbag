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
  const [currentBalance, setCurrentBalance] = useState(0);
  const [myPods, setMyPods] = useState([]);
  const [currentPodMembers, setCurrentPodMembers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [userName, setUserName] = useState('');
  const [userAvatar, setUserAvatar] = useState(''); 
  const [loading, setLoading] = useState(true);
  const [needsInitialSetup, setNeedsInitialSetup] = useState(false);

  const fetchIdRef = useRef(0);

  useEffect(() => { fetchProfile(); fetchMyPods(); }, []); 
  useEffect(() => { fetchDashboardData(); }, [activeTab, selectedPod, txLimit]);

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
    const { data } = await supabase.from('transactions').select('*, profiles(full_name, avatar_url), pods(name)')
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
    setLoading(true);
    
    let txQuery = supabase.from('transactions').select('*, profiles(full_name, avatar_url), pods(name)').order('created_at', { ascending: false }).limit(txLimit);
    let goalQuery = supabase.from('goals').select('*').order('created_at', { ascending: false });

    if (activeTab === 'solo') {
      txQuery = txQuery.eq('payer_id', userId).neq('type', 'bill'); 
      goalQuery = goalQuery.eq('created_by', userId).is('pod_id', null);
    } else if (activeTab === 'coop' && selectedPod) {
      txQuery = txQuery.eq('pod_id', selectedPod.id); 
      goalQuery = goalQuery.eq('pod_id', selectedPod.id);
    }

    const [txRes, goalRes] = await Promise.all([txQuery, goalQuery]);
    if (currentFetchId !== fetchIdRef.current) return;

    if (!txRes.error) setTransactions(txRes.data);
    if (!goalRes.error) setGoals(goalRes.data);

    const { data: allMyTx } = await supabase.from('transactions').select('amount, type').eq('payer_id', userId);
    if (currentFetchId !== fetchIdRef.current) return;

    if (allMyTx) {
      if (allMyTx.length === 0) {
        setNeedsInitialSetup(true);
      } else {
        setNeedsInitialSetup(false);
        const total = allMyTx.reduce((acc, curr) => {
          if (curr.type === 'system') return acc;
          return curr.type === 'income' ? acc + parseFloat(curr.amount) : acc - parseFloat(curr.amount);
        }, 0);
        setCurrentBalance(total);
      }
    }
    setLoading(false);
  }

  async function saveInitialBalance(amount) {
    if (!amount) return Alert.alert('Required', 'Please enter your starting balance.');
    setLoading(true); Keyboard.dismiss();
    const { error } = await supabase.from('transactions').insert([{ 
      title: 'Initial Balance', amount: parseFloat(amount), type: 'income', payer_id: userId, is_settled: false, paid_amount: 0 
    }]);
    if (!error) { setNeedsInitialSetup(false); fetchDashboardData(); } else Alert.alert('Error', error.message);
    setLoading(false);
  }

  async function saveProfile(editName, editAvatar, onSuccess) {
    setLoading(true); Keyboard.dismiss();
    const { error } = await supabase.from('profiles').update({ full_name: editName, avatar_url: editAvatar }).eq('id', userId);
    if (!error) { setUserName(editName); setUserAvatar(editAvatar); onSuccess(); fetchDashboardData(); } 
    else Alert.alert('Error', error.message);
    setLoading(false);
  }

  async function pickImage(setEditAvatar) {
    let result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.5, base64: true });
    if (!result.canceled) {
      setLoading(true);
      const base64Img = result.assets[0].base64;
      const ext = result.assets[0].uri.substring(result.assets[0].uri.lastIndexOf(".") + 1);
      const fileName = `${userId}_${Date.now()}.${ext}`; 
      const { error } = await supabase.storage.from('avatars').upload(fileName, decode(base64Img), { contentType: `image/${ext}` });
      if (error) Alert.alert("Upload Error", error.message);
      else {
        const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName);
        setEditAvatar(publicUrl);
      }
      setLoading(false);
    }
  }

  async function createPod(podName, onSuccess) {
    if (!podName) return; setLoading(true); Keyboard.dismiss();
    const { data: newPod } = await supabase.from('pods').insert([{ name: podName }]).select().single();
    if (newPod) {
      await supabase.from('pod_members').insert([{ pod_id: newPod.id, user_id: userId, role: 'admin' }]);
      await supabase.from('transactions').insert([{ title: 'created this group', amount: 0, type: 'system', payer_id: userId, pod_id: newPod.id, is_settled: true }]);
      onSuccess(); fetchMyPods(); 
    }
    setLoading(false);
  }

  async function joinPod(inviteCode, onSuccess) {
    if (!inviteCode) return; setLoading(true); Keyboard.dismiss();
    const targetPodId = inviteCode.trim();
    const { error } = await supabase.from('pod_members').insert([{ pod_id: targetPodId, user_id: userId, role: 'member' }]);
    if (error) Alert.alert('Join Failed', 'Invalid Invite Code or you are already a member.');
    else { 
      await supabase.from('transactions').insert([{ title: 'joined the group', amount: 0, type: 'system', payer_id: userId, pod_id: targetPodId, is_settled: true }]);
      onSuccess(); fetchMyPods(); 
    }
    setLoading(false);
  }

  async function saveExpense(editingItem, newTitle, newAmount, txType, onSuccess) {
    Keyboard.dismiss();
    if (!newTitle || !newAmount) return Alert.alert('Required', 'Please enter a description and amount.');
    const amountNum = parseFloat(newAmount);

    if (editingItem && editingItem.payer_id !== userId) return Alert.alert('Unauthorized Edit', 'You cannot edit this entry because you are not the one who created it.');
    if (editingItem && activeTab === 'coop' && (editingItem.paid_amount || 0) > 0) {
      if (amountNum < editingItem.paid_amount) return Alert.alert('Invalid Update', `Members have already paid ₱${editingItem.paid_amount.toFixed(2)} towards this bill. You cannot lower the total cost below what has already been collected.`);
    }

    const finalTxType = activeTab === 'coop' ? 'bill' : txType;
    if (activeTab === 'solo' && finalTxType === 'expense') {
      const extraCost = editingItem ? (amountNum - editingItem.amount) : amountNum;
      if (extraCost > currentBalance) return Alert.alert('Insufficient Balance', `You only have ₱${currentBalance.toFixed(2)} available.`);
    }

    setLoading(true); let error;
    if (editingItem) {
      const res = await supabase.from('transactions').update({ title: newTitle, amount: amountNum, type: finalTxType }).eq('id', editingItem.id); error = res.error;
    } else {
      const res = await supabase.from('transactions').insert([{ title: newTitle, amount: amountNum, type: finalTxType, payer_id: userId, pod_id: activeTab === 'coop' ? selectedPod?.id : null, is_settled: false, paid_amount: 0 }]); error = res.error;
    }
    if (!error) { onSuccess(); fetchDashboardData(); } else Alert.alert('Database Error', error.message);
    setLoading(false);
  }

  async function saveGoal(editingItem, goalTitle, goalTarget, onSuccess) {
    Keyboard.dismiss();
    if (!goalTitle || !goalTarget) return Alert.alert('Required', 'Please enter a goal name and target amount.');
    const targetNum = parseFloat(goalTarget);

    if (editingItem && editingItem.created_by !== userId) return Alert.alert('Unauthorized Edit', 'You cannot edit this goal because you did not create it.');
    if (editingItem && editingItem.current_amount > 0) {
      if (targetNum < editingItem.current_amount) return Alert.alert('Invalid Update', `This goal already has ₱${editingItem.current_amount.toFixed(2)} saved.`);
    }

    setLoading(true); let error;
    if (editingItem) {
      const res = await supabase.from('goals').update({ title: goalTitle, target_amount: targetNum }).eq('id', editingItem.id); error = res.error;
    } else {
      const res = await supabase.from('goals').insert([{ title: goalTitle, target_amount: targetNum, current_amount: 0, created_by: userId, pod_id: activeTab === 'coop' ? selectedPod?.id : null }]); error = res.error;
      if (!error && activeTab === 'coop') await supabase.from('transactions').insert([{ title: `added a new goal: ${goalTitle}`, amount: 0, type: 'system', payer_id: userId, pod_id: selectedPod.id, is_settled: true }]);
    }
    if (!error) { onSuccess(); fetchDashboardData(); } else Alert.alert('Database Error', error.message);
    setLoading(false);
  }

  async function contribute(selectedItem, contribType, contribAmount, onSuccess) {
    Keyboard.dismiss();
    if (!contribAmount || !selectedItem) return Alert.alert('Required', 'Please enter a payment amount.');
    const amount = parseFloat(contribAmount);
    
    let remaining = contribType === 'goal' ? selectedItem.target_amount - selectedItem.current_amount : selectedItem.amount - (selectedItem.paid_amount || 0);

    if (amount > remaining) return Alert.alert('Overpayment Blocked', `The remaining balance for this is only ₱${remaining.toFixed(2)}.`);
    if (amount > currentBalance) return Alert.alert('Insufficient Balance', `You only have ₱${currentBalance.toFixed(2)} in your wallet.`);
    
    setLoading(true);
    if (contribType === 'goal') {
      await supabase.from('goal_contributions').insert([{ goal_id: selectedItem.id, user_id: userId, amount }]);
      await supabase.from('goals').update({ current_amount: selectedItem.current_amount + amount }).eq('id', selectedItem.id);
      await supabase.from('transactions').insert([{ title: `Goal Contribution: ${selectedItem.title}`, amount: amount, type: 'expense', payer_id: userId, pod_id: activeTab === 'coop' ? selectedPod.id : null, is_settled: true }]);
    } else if (contribType === 'expense') {
      const newPaidAmount = (selectedItem.paid_amount || 0) + amount;
      const isNowSettled = newPaidAmount >= selectedItem.amount;
      await supabase.from('transactions').update({ paid_amount: newPaidAmount, is_settled: isNowSettled }).eq('id', selectedItem.id);
      await supabase.from('transactions').insert([{ title: `Payment: ${selectedItem.title}`, amount: amount, type: 'expense', payer_id: userId, pod_id: selectedPod.id, is_settled: true }]);
    }
    onSuccess(); fetchDashboardData(); setLoading(false);
  }

  async function executeDelete(deleteItem, deleteType, onSuccess) {
    setLoading(true);
    const table = deleteType === 'goal' ? 'goals' : 'transactions';
    const { error } = await supabase.from(table).delete().eq('id', deleteItem.id);
    if (!error) { onSuccess(); fetchDashboardData(); } 
    else Alert.alert('Error', error.message);
    setLoading(false);
  }

  return {
    activeTab, setActiveTab, selectedPod, setSelectedPod, txLimit, setTxLimit,
    transactions, setTransactions, goals, setGoals, currentBalance, myPods, currentPodMembers, notifications,
    userName, userAvatar, loading, needsInitialSetup, 
    fetchGroupMembers, saveProfile, pickImage, createPod, joinPod, 
    saveExpense, saveGoal, contribute, executeDelete, saveInitialBalance 
  };
}