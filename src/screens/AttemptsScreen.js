import React, { useCallback, useState } from 'react';
import { ScrollView, Text, View, Share, Platform } from 'react-native';
import { Alert } from '../dialog';
import { useFocusEffect } from '@react-navigation/native';
import api, { errMsg } from '../api';
import { Btn, Input, s, colors } from '../ui';

export default function AttemptsScreen({ route }) {
  const { examId } = route.params;
  const [list, setList] = useState([]);
  const [open, setOpen] = useState(null);   // { attempt, answers }
  const [marks, setMarks] = useState({});

  const load = useCallback(async () => {
    try { setList((await api.get(`/exams/${examId}/attempts`)).data); } catch (e) { Alert.alert('Error', errMsg(e)); }
  }, [examId]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const view = async (id) => {
    try { const { data } = await api.get(`/exams/attempts/${id}`); setOpen(data); setMarks({}); } catch (e) { Alert.alert('Error', errMsg(e)); }
  };

  const saveMark = async (ans) => {
    const raw = String(marks[ans._id] ?? '').trim();
    const value = Number(raw);
    const max = ans.question.points;
    if (raw === '' || Number.isNaN(value)) return Alert.alert('Enter a mark', `Type a number from 0 to ${max}.`);
    if (value < 0 || value > max) return Alert.alert('Invalid mark', `Marks must be between 0 and ${max}.`);
    try {
      await api.put(`/exams/attempts/${open.attempt._id}/answers/${ans._id}/mark`, { marks: value });
      await view(open.attempt._id);
      load();
      Alert.alert('Saved', `Mark saved: ${value} / ${max}`);
    } catch (e) { Alert.alert('Could not save', errMsg(e)); }
  };

  const exportCsv = async () => {
    try {
      const { data } = await api.get(`/exams/${examId}/export`, { responseType: 'text' });
      if (Platform.OS === 'web') {
        const url = URL.createObjectURL(new Blob([data], { type: 'text/csv' }));
        const a = document.createElement('a'); a.href = url; a.download = 'results.csv'; a.click();
        URL.revokeObjectURL(url);
      } else Share.share({ message: data, title: 'results.csv' });
    } catch (e) { Alert.alert('Error', errMsg(e)); }
  };

  if (open) {
    const written = open.answers.filter((a) => a.question.type === 'written');
    return (
      <ScrollView style={s.page} contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
        <Text style={s.h1}>{open.attempt.student.fullName}</Text>
        <Text style={s.muted}>Status: {open.attempt.status.replace('_', ' ')} · Total score: {open.attempt.score}</Text>
        {open.answers.length === 0 && <Text style={s.muted}>This student saved no answers.</Text>}
        {open.answers.length > 0 && written.length === 0 && <Text style={s.muted}>No written answers to mark. Objective questions are auto-marked.</Text>}
        <View style={{ height: 10 }} />
        {open.answers.map((a) => (
          <View key={a._id} style={s.card}>
            <Text style={{ fontWeight: '700', color: colors.text }}>{a.question.text}</Text>
            {a.question.type === 'written' ? (
              <>
                <Text style={{ marginVertical: 8, color: colors.text }}>{a.answerText || '(blank)'}</Text>
                <Text style={{ color: colors.success, fontWeight: '700', marginBottom: 8 }}>Awarded: {a.marksAwarded} / {a.question.points}</Text>
                <Input keyboardType="numeric" placeholder={`Enter mark (0 to ${a.question.points})`}
                  value={marks[a._id] ?? ''} onChangeText={(v) => setMarks((p) => ({ ...p, [a._id]: v }))} />
                <Btn title="Save mark" onPress={() => saveMark(a)} />
              </>
            ) : (
              <Text style={s.muted}>Auto-marked: {a.marksAwarded} / {a.question.points}</Text>
            )}
          </View>
        ))}
        <Btn kind="ghost" title="Back to list" onPress={() => { setOpen(null); load(); }} />
      </ScrollView>
    );
  }

  return (
    <ScrollView style={s.page} contentContainerStyle={s.pad}>
      <Text style={s.h1}>Attempts ({list.length})</Text>
      {list.length === 0 && <Text style={s.muted}>No students have started this exam yet.</Text>}
      {list.map((a) => (
        <View key={a._id} style={s.card}>
          <Text style={{ fontWeight: '700', color: colors.text }}>{a.student.fullName} {a.student.studentNumber ? `(${a.student.studentNumber})` : ''}</Text>
          <Text style={s.muted}>{a.status.replace('_', ' ')} · score {a.score}</Text>
          <View style={{ height: 8 }} />
          {a.status !== 'active' ? <Btn kind="ghost" title="Review & mark" onPress={() => view(a._id)} /> : <Text style={s.muted}>Exam in progress…</Text>}
        </View>
      ))}
      <Btn title="Export results (CSV)" onPress={exportCsv} />
    </ScrollView>
  );
}