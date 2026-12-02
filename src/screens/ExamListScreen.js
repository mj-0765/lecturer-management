import React, { useCallback, useState } from 'react';
import { Alert } from '../dialog';
import { ScrollView, Text, View, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext';
import { Btn, s } from '../ui';

export default function ExamListScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [exams, setExams] = useState([]);
  const [mine, setMine] = useState([]);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const [a, b] = await Promise.all([api.get('/exams'), api.get('/attempts/mine')]);
      setExams(a.data); setMine(b.data);
    } catch (e) { Alert.alert('Error', errMsg(e)); }
    setBusy(false);
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const start = (exam) => Alert.alert(exam.title,
    `You have ${exam.durationMinutes} minutes. The timer starts now and cannot be paused.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Start', onPress: async () => {
        try { const { data } = await api.post('/attempts/start', { examId: exam._id }); navigation.navigate('Exam', { attemptId: data._id }); }
        catch (e) { Alert.alert('Cannot start', errMsg(e)); }
      } }]);

  return (
    <ScrollView style={s.page} contentContainerStyle={s.pad} refreshControl={<RefreshControl refreshing={busy} onRefresh={load} />}>
      <Text style={s.h1}>Hello, {user.fullName}</Text>
      <Text style={s.h2}>Available examinations</Text>
      {exams.length === 0 && <Text style={s.muted}>No examinations are open right now.</Text>}
      {exams.map((e) => (
        <View key={e._id} style={s.card}>
          <Text style={{ fontWeight: '700' }}>{e.title}</Text>
          <Text style={s.muted}>{e.durationMinutes} min · closes {new Date(e.availableUntil).toLocaleString()}</Text>
          <View style={{ height: 8 }} />
          <Btn title="Start / Resume" onPress={() => start(e)} />
        </View>
      ))}
      <Text style={s.h2}>My attempts</Text>
      {mine.map((a) => (
        <View key={a._id} style={s.card}>
          <Text style={{ fontWeight: '700' }}>{a.title}</Text>
          <Text style={s.muted}>Status: {a.status.replace('_', ' ')}</Text>
          <Text style={s.muted}>{a.released ? `Score: ${a.score}` : 'Result not released yet'}</Text>
          {a.status === 'active' && <Btn title="Resume" onPress={() => navigation.navigate('Exam', { attemptId: a._id })} />}
        </View>
      ))}
      <Btn kind="ghost" title="Log out" onPress={logout} />
    </ScrollView>
  );
}
