import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert,
  BackHandler,
  FlatList,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet, Text,
  TouchableOpacity,
  useColorScheme,
  View
} from 'react-native';
import { darkTheme, lightTheme } from '../theme/colors';

import TransactionCard from '../components/TransactionCard';
import { useDashboardData } from '../hooks/useDashboardData';
import ContributeModal from '../modals/ContributeModal';
import EntryModal from '../modals/EntryModal';
import GoalModal from '../modals/GoalModal';
import InitialBalanceModal from '../modals/InitialBalanceModal'; // <-- NEW IMPORT
import MembersModal from '../modals/MembersModal';
import NotificationModal from '../modals/NotificationModal';
import PodModal from '../modals/PodModal';
import ProfileModal from '../modals/ProfileModal';
import { supabase } from '../services/supabase';

export default function MainApp({ session }) {
  const userId = session.user.id;

  // --- NEW: Dark Mode Detection ---
  const scheme = useColorScheme();
  const COLORS = scheme === 'dark' ? darkTheme : lightTheme;
  const styles = getStyles(COLORS); // Regenerates styles instantly when mode changes

  const {
    activeTab, setActiveTab, selectedPod, setSelectedPod, txLimit, setTxLimit,
    transactions, setTransactions, goals, setGoals, currentBalance, myPods, currentPodMembers, notifications,
    userName, userAvatar, loading, needsInitialSetup, // <-- New State
    fetchGroupMembers, saveProfile, pickImage, createPod, joinPod, 
    saveExpense, saveGoal, contribute, executeDelete, saveInitialBalance // <-- New Function
  } = useDashboardData(userId);

  const [initialAmount, setInitialAmount] = useState(''); // <-- State for onboarding

  const [isProfileModalVisible, setProfileModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editAvatar, setEditAvatar] = useState(''); 

  const [isPodModalVisible, setPodModalVisible] = useState(false);
  const [podActionType, setPodActionType] = useState('create'); 
  const [podInputValue, setPodInputValue] = useState('');

  const [isMembersModalVisible, setMembersModalVisible] = useState(false);
  const [isNotifModalVisible, setNotifModalVisible] = useState(false);

  const [isModalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null); 
  const [newTitle, setNewTitle] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [txType, setTxType] = useState('expense'); 

  const [isGoalModalVisible, setGoalModalVisible] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  
  const [isContribModalVisible, setContribModalVisible] = useState(false);
  const [contribAmount, setContribAmount] = useState('');
  const [selectedItem, setSelectedItem] = useState(null); 
  const [contribType, setContribType] = useState(''); 

  useEffect(() => {
    const backAction = () => {
      if (activeTab === 'coop' && selectedPod) { setSelectedPod(null); setTxLimit(6); setTransactions([]); setGoals([]); return true; }
      return false; 
    };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove(); 
  }, [activeTab, selectedPod]);


  function openProfile() { setEditName(userName); setEditAvatar(userAvatar); setProfileModalVisible(true); }
  function openAddExpense() { setEditingItem(null); setNewTitle(''); setNewAmount(''); setTxType('expense'); setModalVisible(true); }
  function openEditExpense(item) { setEditingItem(item); setNewTitle(item.title); setNewAmount(item.amount.toString()); setTxType(item.type); setModalVisible(true); }
  function openAddGoal() { setEditingItem(null); setGoalTitle(''); setGoalTarget(''); setGoalModalVisible(true); }
  function openEditGoal(goal) { setEditingItem(goal); setGoalTitle(goal.title); setGoalTarget(goal.target_amount.toString()); setGoalModalVisible(true); }
  function openContributeModal(item, type) { setSelectedItem(item); setContribType(type); setContribAmount(''); setContribModalVisible(true); }

  function handleViewMembers(podId) { fetchGroupMembers(podId); setMembersModalVisible(true); }

  const promptDelete = (item, type) => {
    if (type === 'expense' && (item.paid_amount || 0) > 0) return Alert.alert('Delete Blocked', 'This bill already has payments toward it. You cannot delete it.');
    if (type === 'goal' && item.current_amount > 0) return Alert.alert('Delete Blocked', 'This goal already has funds contributed to it. You cannot delete it.');

    Alert.alert(`Delete ${type === 'goal' ? 'Goal' : 'Entry'}`, "Are you sure you want to delete this? This action cannot be undone.", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => executeDelete(item, type, () => {}) }
    ]);
  };

  const renderDashboardHeader = () => {
    if (activeTab === 'solo') {
      return (
        <View style={styles.dashboardContainer}>
          <View style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>Current Balance</Text>
            <Text style={styles.balanceAmount}>₱{currentBalance.toLocaleString(undefined, {minimumFractionDigits: 2})}</Text>
          </View>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>My Goals</Text>
            <TouchableOpacity onPress={openAddGoal}><Text style={styles.addText}>+ Add Goal</Text></TouchableOpacity>
          </View>
          {goals.map(renderGoal)}
          <Text style={[styles.sectionTitle, { marginTop: 15, marginBottom: 10 }]}>Recent Transactions</Text>
        </View>
      );
    } else if (activeTab === 'coop' && selectedPod) {
      return (
        <View style={styles.dashboardContainer}>
          <TouchableOpacity style={styles.backButton} onPress={() => { setSelectedPod(null); setTxLimit(6); setTransactions([]); setGoals([]); }}>
            <Ionicons name="arrow-back" size={16} color={COLORS.textMuted} style={{ marginRight: 4 }} />
            <Text style={styles.backButtonText}>Back to Groups</Text>
          </TouchableOpacity>
          <Text style={styles.coopTitle}>{selectedPod.name}</Text>
          <View style={styles.inviteCodeContainer}><Text style={styles.inviteCodeLabel}>Invite Code</Text><Text style={styles.inviteCodeText} selectable={true}>{selectedPod.id}</Text></View>
          <TouchableOpacity style={styles.viewMembersButton} onPress={() => handleViewMembers(selectedPod.id)}>
             <Ionicons name="people-circle-outline" size={20} color={COLORS.primary} style={{marginRight: 6}} />
             <Text style={styles.viewMembersText}>View Group Members</Text>
          </TouchableOpacity>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Shared Goals</Text>
            <TouchableOpacity onPress={openAddGoal}><Text style={styles.addText}>+ Add Goal</Text></TouchableOpacity>
          </View>
          {goals.map(renderGoal)}
          <Text style={[styles.sectionTitle, { marginTop: 15, marginBottom: 10 }]}>Recent Group Activity</Text>
        </View>
      );
    }
    return null;
  };

  const renderGoal = (goal) => {
    const progress = Math.min((goal.current_amount / goal.target_amount) * 100, 100);
    const canEditGoal = goal.created_by === userId;

    return (
      <View key={goal.id} style={styles.goalCard}>
        <View style={styles.goalHeader}>
          <View style={styles.goalTitleContainer}>
            <Ionicons name="flag" size={18} color={COLORS.primary} style={{ marginRight: 6 }} />
            <Text style={styles.goalTitle}>{goal.title}</Text>
            {canEditGoal && (
              <View style={styles.actionIconsContainer}>
                <TouchableOpacity onPress={() => openEditGoal(goal)} style={styles.editIcon}><Ionicons name="pencil" size={14} color={COLORS.textLight} /></TouchableOpacity>
                <TouchableOpacity onPress={() => promptDelete(goal, 'goal')} style={styles.editIcon}><Ionicons name="trash" size={14} color={COLORS.danger} /></TouchableOpacity>
              </View>
            )}
          </View>
          <Text style={styles.goalMath}>₱{parseFloat(goal.current_amount).toLocaleString()} / ₱{parseFloat(goal.target_amount).toLocaleString()}</Text>
        </View>
        <View style={styles.progressBarBackground}>
          <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
        </View>
        {goal.current_amount < goal.target_amount ? (
          <TouchableOpacity style={styles.contribButton} onPress={() => openContributeModal(goal, 'goal')}>
            <Text style={styles.contribText}>Add Funds</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.fullyFundedBadge}><Ionicons name="star" size={16} color={COLORS.success} style={{ marginRight: 6 }} /><Text style={styles.fullyFundedText}>Goal Reached!</Text></View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={COLORS.background} />
      
      <View style={styles.headerRow}>
        <Text style={styles.greeting}>Angbag</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => setNotifModalVisible(true)} style={styles.bellIconWrapper}>
            <Ionicons name="notifications-outline" size={24} color={COLORS.primary} />
            {notifications.length > 0 && <View style={styles.redDot} />}
          </TouchableOpacity>
          <TouchableOpacity onPress={openProfile} style={styles.profileHeaderButton}>
            <Ionicons name="settings-outline" size={16} color={COLORS.primary} style={{ marginRight: 4 }} />
            <Text style={styles.profileHeaderText}>{userName === 'My Profile' ? 'Setup' : userName.split(' ')[0]}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.contentArea}>
        {activeTab === 'coop' && !selectedPod ? (
          <View style={styles.dashboardContainer}>
            <Text style={styles.coopTitle}>My Groups</Text>
            <View style={styles.podActionsRow}>
              <TouchableOpacity style={styles.podActionButton} onPress={() => { setPodActionType('create'); setPodModalVisible(true); }}>
                <Ionicons name="add-circle-outline" size={18} color="#fff" style={{ marginBottom: 4 }} />
                <Text style={styles.podActionText}>Create Group</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.podActionButton, styles.joinButton]} onPress={() => { setPodActionType('join'); setPodModalVisible(true); }}>
                <Ionicons name="enter-outline" size={18} color="#fff" style={{ marginBottom: 4 }} />
                <Text style={styles.podActionText}>Join Group</Text>
              </TouchableOpacity>
            </View>
            <FlatList 
              data={myPods}
              keyExtractor={item => item.id.toString()}
              renderItem={({item}) => (
                <TouchableOpacity style={styles.podListItem} onPress={() => { setSelectedPod(item); setTxLimit(6); setTransactions([]); setGoals([]); }}>
                  <Text style={styles.podListTitle}>{item.name}</Text>
                  <Text style={styles.podListRole}>{item.role.toUpperCase()}</Text>
                </TouchableOpacity>
              )}
              showsVerticalScrollIndicator={false}
            />
          </View>
        ) : loading && transactions.length === 0 && !needsInitialSetup ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
        ) : (
          <FlatList 
            data={transactions} 
            keyExtractor={(item) => item.id.toString()} 
            renderItem={({ item }) => (
              <TransactionCard 
                item={item} activeTab={activeTab} userId={userId} userName={userName} 
                onEdit={openEditExpense} onDelete={promptDelete} onPayShare={(item) => openContributeModal(item, 'expense')} 
                COLORS={COLORS} // Pass COLORS to card
              />
            )} 
            ListHeaderComponent={renderDashboardHeader}
            ListFooterComponent={() => transactions.length >= txLimit ? (
                <TouchableOpacity style={styles.loadMoreButton} onPress={() => setTxLimit(prev => prev + 6)}>
                  <Ionicons name="reload-circle-outline" size={20} color={COLORS.primary} style={{ marginRight: 6 }} />
                  <Text style={styles.loadMoreText}>Load Older Transactions</Text>
                </TouchableOpacity>
              ) : <View style={{ height: 40 }} /> 
            }
            contentContainerStyle={{ paddingBottom: 150 }} 
            showsVerticalScrollIndicator={false} 
            keyboardShouldPersistTaps="handled" 
          />
        )}
      </View>

      {(activeTab === 'solo' || (activeTab === 'coop' && selectedPod)) && (
        <TouchableOpacity style={styles.fab} onPress={openAddExpense}>
          <Ionicons name="add" size={20} color="#fff" style={{ marginRight: 6 }} />
          <Text style={styles.fabText}>{activeTab === 'solo' ? 'Add Entry' : 'Add Expense'}</Text>
        </TouchableOpacity>
      )}

      <View style={styles.bottomNav}>
        <TouchableOpacity style={[styles.navItem, activeTab === 'solo' && styles.navItemActive]} onPress={() => { setActiveTab('solo'); setTxLimit(6); setTransactions([]); setGoals([]); }}>
          <Ionicons name={activeTab === 'solo' ? "person" : "person-outline"} size={20} color={activeTab === 'solo' ? COLORS.primary : COLORS.textLight} style={{ marginBottom: 2 }} />
          <Text style={[styles.navText, activeTab === 'solo' && styles.navTextActive]}>Personal</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.navItem, activeTab === 'coop' && styles.navItemActive]} onPress={() => { setActiveTab('coop'); setSelectedPod(null); setTxLimit(6); setTransactions([]); setGoals([]); }}>
          <Ionicons name={activeTab === 'coop' ? "people" : "people-outline"} size={22} color={activeTab === 'coop' ? COLORS.primary : COLORS.textLight} style={{ marginBottom: 2 }} />
          <Text style={[styles.navText, activeTab === 'coop' && styles.navTextActive]}>Shared</Text>
        </TouchableOpacity>
      </View>

      {/* --- MODALS --- Notice how we pass COLORS as a prop so they instantly update! */}
      <InitialBalanceModal visible={needsInitialSetup} amount={initialAmount} setAmount={setInitialAmount} onSave={() => saveInitialBalance(initialAmount)} COLORS={COLORS} />
      <NotificationModal visible={isNotifModalVisible} onClose={() => setNotifModalVisible(false)} notifications={notifications} COLORS={COLORS} />
      <MembersModal visible={isMembersModalVisible} onClose={() => setMembersModalVisible(false)} podName={selectedPod?.name} members={currentPodMembers} COLORS={COLORS} />
      <ProfileModal visible={isProfileModalVisible} onClose={() => setProfileModalVisible(false)} userName={userName} editName={editName} setEditName={setEditName} editAvatar={editAvatar} onPickImage={() => pickImage(setEditAvatar)} onSave={() => saveProfile(editName, editAvatar, () => setProfileModalVisible(false))} onSignOut={() => supabase.auth.signOut()} COLORS={COLORS} />
      <EntryModal visible={isModalVisible} onClose={() => setModalVisible(false)} isEditing={!!editingItem} activeTab={activeTab} txType={txType} setTxType={setTxType} title={newTitle} setTitle={setNewTitle} amount={newAmount} setAmount={setNewAmount} onSave={() => saveExpense(editingItem, newTitle, newAmount, txType, () => setModalVisible(false))} COLORS={COLORS} />
      <GoalModal visible={isGoalModalVisible} onClose={() => setGoalModalVisible(false)} isEditing={!!editingItem} title={goalTitle} setTitle={setGoalTitle} target={goalTarget} setTarget={setGoalTarget} onSave={() => saveGoal(editingItem, goalTitle, goalTarget, () => setGoalModalVisible(false))} COLORS={COLORS} />
      <ContributeModal visible={isContribModalVisible} onClose={() => setContribModalVisible(false)} type={contribType} itemTitle={selectedItem?.title} currentBalance={currentBalance} amount={contribAmount} setAmount={setContribAmount} onSave={() => contribute(selectedItem, contribType, contribAmount, () => setContribModalVisible(false))} COLORS={COLORS} />
      <PodModal visible={isPodModalVisible} onClose={() => setPodModalVisible(false)} actionType={podActionType} inputValue={podInputValue} setInputValue={setPodInputValue} onSave={() => podActionType === 'create' ? createPod(podInputValue, () => setPodModalVisible(false)) : joinPod(podInputValue, () => setPodModalVisible(false))} COLORS={COLORS} />

    </SafeAreaView>
  );
}

// --- NEW: Dynamic Style Function ---
const getStyles = (COLORS) => StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginTop: 15, marginBottom: 10 },
  greeting: { fontSize: 28, fontWeight: '900', color: COLORS.primary, letterSpacing: -1 },
  headerActions: { flexDirection: 'row', alignItems: 'center' },
  bellIconWrapper: { position: 'relative', marginRight: 15, padding: 4 },
  redDot: { position: 'absolute', top: 4, right: 6, width: 8, height: 8, backgroundColor: COLORS.danger, borderRadius: 4, elevation: 2 },
  contentArea: { flex: 1, paddingHorizontal: 20 },
  dashboardContainer: { paddingBottom: 10 }, 
  balanceCard: { backgroundColor: COLORS.primary, padding: 25, borderRadius: 16, alignItems: 'center', marginBottom: 15, elevation: 4 },
  balanceLabel: { color: '#b3d4ff', fontSize: 14, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 5 },
  balanceAmount: { color: '#fff', fontSize: 36, fontWeight: 'bold' },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.textMain },
  addText: { color: COLORS.primary, fontWeight: 'bold' },
  goalCard: { backgroundColor: COLORS.card, padding: 20, borderRadius: 16, marginBottom: 15, elevation: 2 },
  goalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  goalTitleContainer: { flexDirection: 'row', alignItems: 'center' },
  goalTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.textMain },
  actionIconsContainer: { flexDirection: 'row', alignItems: 'center' }, 
  editIcon: { marginLeft: 8, padding: 4, backgroundColor: COLORS.border, borderRadius: 12 },
  goalMath: { fontSize: 14, color: COLORS.textMuted, fontWeight: '500' },
  progressBarBackground: { height: 10, backgroundColor: COLORS.border, borderRadius: 5, overflow: 'hidden', marginBottom: 15 },
  progressBarFill: { height: '100%', backgroundColor: COLORS.success, borderRadius: 5 },
  contribButton: { backgroundColor: COLORS.lightBlue, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  contribText: { color: COLORS.primary, fontWeight: 'bold' },
  fullyFundedBadge: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.settledBg, paddingVertical: 10, borderRadius: 8 },
  fullyFundedText: { color: COLORS.success, fontWeight: 'bold' },
  coopTitle: { fontSize: 24, fontWeight: 'bold', color: COLORS.textMain, marginBottom: 5 },
  podActionsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  podActionButton: { flex: 1, backgroundColor: COLORS.primary, padding: 15, borderRadius: 10, alignItems: 'center', marginRight: 5 },
  joinButton: { backgroundColor: '#6c757d', marginLeft: 5, marginRight: 0 },
  podActionText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  podListItem: { backgroundColor: COLORS.card, padding: 20, borderRadius: 12, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 1 },
  podListTitle: { fontSize: 18, fontWeight: '600', color: COLORS.textMain },
  podListRole: { fontSize: 12, color: COLORS.primary, fontWeight: 'bold', backgroundColor: COLORS.lightBlue, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  inviteCodeContainer: { backgroundColor: COLORS.lightBlue, padding: 15, borderRadius: 10, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border, borderStyle: 'dashed' },
  inviteCodeLabel: { fontSize: 12, color: COLORS.primary, fontWeight: 'bold', marginBottom: 8, textAlign: 'center', textTransform: 'uppercase', letterSpacing: 0.5 },
  inviteCodeText: { fontSize: 16, color: COLORS.textMain, textAlign: 'center', fontWeight: 'bold', letterSpacing: 1 },
  viewMembersButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.border, padding: 12, borderRadius: 10, marginBottom: 20, justifyContent: 'center' },
  viewMembersText: { color: COLORS.textMain, fontWeight: 'bold', fontSize: 14 },
  backButton: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 12, backgroundColor: COLORS.border, borderRadius: 8, marginBottom: 15 },
  backButtonText: { color: COLORS.textMain, fontWeight: 'bold' },
  fab: { position: 'absolute', bottom: 80, right: 20, flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primary, paddingVertical: 14, paddingHorizontal: 20, borderRadius: 30, elevation: 5, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 4, shadowOffset: {width: 0, height: 2}, zIndex: 999 },
  fabText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  loadMoreButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 15, marginVertical: 10, backgroundColor: COLORS.lightBlue, borderRadius: 12 },
  loadMoreText: { color: COLORS.primary, fontWeight: 'bold', fontSize: 14 },
  bottomNav: { flexDirection: 'row', backgroundColor: COLORS.card, paddingVertical: 10, paddingHorizontal: 20, borderTopWidth: 1, borderColor: COLORS.border, justifyContent: 'space-around', alignItems: 'center' },
  navItem: { paddingVertical: 10, paddingHorizontal: 30, borderRadius: 20, alignItems: 'center' },
  navItemActive: { backgroundColor: COLORS.lightBlue },
  navText: { fontSize: 12, fontWeight: '600', color: COLORS.textLight, marginTop: 2 },
  navTextActive: { color: COLORS.primary, fontWeight: 'bold' },
  profileHeaderButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.lightBlue, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20 },
  profileHeaderText: { color: COLORS.primary, fontWeight: 'bold', fontSize: 14 },
});