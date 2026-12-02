import React, { useCallback, useState } from 'react';
import { Alert } from '../dialog';
import { ScrollView, Text, View, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext';
import { Btn, Badge, s } from '../ui';

export default function DashboardScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [exams, setExams] = useState([]);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    setBusy(true);
    try { setExams((await api.get('/exams')).data); } catch (e) { Alert.alert('Error', errMsg(e)); }
    setBusy(false);
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <ScrollView style={s.page} contentContainerStyle={s.pad} refreshControl={<RefreshControl refreshing={busy} onRefresh={load} />}>
      <Text style={s.h1}>Welcome, {user.fullName}</Text>
      <Btn title="+ Create examination" onPress={() => navigation.navigate('Builder', {})} />
      {exams.map((e) => (
        <View key={e._id} style={s.card}>
          <Text style={{ fontWeight: '700' }}>{e.title}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}><Badge status={e.status} /><Text style={s.muted}>{e.durationMinutes} min{e.resultsReleased ? ' · results released' : ''}</Text></View>
          <View style={{ height: 8 }} />
          <View style={s.row}>
            <View style={{ flex: 1 }}><Btn kind="ghost" title="Manage" onPress={() => navigation.navigate('Builder', { examId: e._id })} /></View>
            <View style={{ flex: 1 }}><Btn kind="ghost" title="Attempts" onPress={() => navigation.navigate('Attempts', { examId: e._id })} /></View>
          </View>
        </View>
      ))}
      <Btn kind="ghost" title="Log out" onPress={logout} />
    </ScrollView>
  );
}
