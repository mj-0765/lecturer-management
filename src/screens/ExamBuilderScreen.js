import React, { useEffect, useState } from 'react';
import { Alert } from '../dialog';
import { ScrollView, Text, View } from 'react-native';
import api, { errMsg } from '../api';
import { Btn, Input, s } from '../ui';

export default function ExamBuilderScreen({ route, navigation }) {
  const [examId, setExamId] = useState(route.params?.examId);
  const [info, setInfo] = useState({ title: '', instructions: '', durationMinutes: '30', opensInMin: '0', openHours: '24' });
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState({ type: 'mcq', text: '', options: '', correct: '1', points: '1' });
  const setI = (k) => (v) => setInfo({ ...info, [k]: v });
  const setQf = (k) => (v) => setQ({ ...q, [k]: v });
  const draft = !exam || exam.status === 'draft';

  const load = async (id = examId) => {
    if (!id) return;
    try { const { data } = await api.get(`/exams/${id}`); setExam(data.exam); setQuestions(data.questions); setTotal(data.totalMarks); }
    catch (e) { Alert.alert('Error', errMsg(e)); }
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    try {
      const from = new Date(Date.now() + Number(info.opensInMin) * 60000);
      const until = new Date(from.getTime() + Number(info.openHours) * 3600000);
      const { data } = await api.post('/exams', { title: info.title, instructions: info.instructions,
        durationMinutes: Number(info.durationMinutes), availableFrom: from, availableUntil: until });
      setExamId(data._id); load(data._id);
    } catch (e) { Alert.alert('Error', errMsg(e)); }
  };

  const addQuestion = async () => {
    try {
      await api.post(`/exams/${examId}/questions`, { type: q.type, text: q.text, points: Number(q.points),
        options: q.options.split(',').map((x) => x.trim()).filter(Boolean), correctOption: Number(q.correct) - 1 });
      setQ({ ...q, text: '', options: '' }); load();
    } catch (e) { Alert.alert('Error', errMsg(e)); }
  };
  const act = async (path, msg) => { try { await api.post(`/exams/${examId}/${path}`); Alert.alert('Done', msg); load(); } catch (e) { Alert.alert('Error', errMsg(e)); } };
  const del = async (id) => { try { await api.delete(`/exams/${examId}/questions/${id}`); load(); } catch (e) { Alert.alert('Error', errMsg(e)); } };

  if (!examId) return (
    <ScrollView style={s.page} contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
      <Input placeholder="Title" value={info.title} onChangeText={setI('title')} />
      <Input multiline placeholder="Instructions" value={info.instructions} onChangeText={setI('instructions')} />
      <Text style={s.muted}>Duration (minutes)</Text>
      <Input keyboardType="numeric" value={info.durationMinutes} onChangeText={setI('durationMinutes')} />
      <Text style={s.muted}>Opens in (minutes from now, 0 = immediately)</Text>
      <Input keyboardType="numeric" value={info.opensInMin} onChangeText={setI('opensInMin')} />
      <Text style={s.muted}>Stays open for (hours)</Text>
      <Input keyboardType="numeric" value={info.openHours} onChangeText={setI('openHours')} />
      <Btn title="Create draft" onPress={create} />
    </ScrollView>
  );

  return (
    <ScrollView style={s.page} contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
      {exam && <>
        <Text style={s.h1}>{exam.title}</Text>
        <Text style={s.muted}>{exam.status.toUpperCase()} · {exam.durationMinutes} min · {questions.length} questions · {total} marks</Text>
        <Text style={s.muted}>Open: {new Date(exam.availableFrom).toLocaleString()} → {new Date(exam.availableUntil).toLocaleString()}</Text>
      </>}
      <Text style={s.h2}>Questions</Text>
      {questions.map((x, i) => (
        <View key={x._id} style={s.card}>
          <Text>{i + 1}. {x.text} ({x.points})</Text>
          <Text style={s.muted}>{x.type}{x.type !== 'written' ? ` · answer: ${x.options[x.correctOption]}` : ''}</Text>
          {draft && <Btn kind="danger" title="Delete" onPress={() => del(x._id)} />}
        </View>
      ))}
      {draft && <>
        <Text style={s.h2}>Add question</Text>
        <View style={s.row}>
          {['mcq', 'truefalse', 'written'].map((t) => (
            <Text key={t} onPress={() => setQf('type')(t)} style={[s.chip, q.type === t && s.chipOn, { color: q.type === t ? '#fff' : '#111' }]}>{t}</Text>
          ))}
        </View>
        <Input multiline placeholder="Question text" value={q.text} onChangeText={setQf('text')} />
        {q.type === 'mcq' && <Input placeholder="Options, comma separated (A, B, C, D)" value={q.options} onChangeText={setQf('options')} />}
        {q.type !== 'written' && <Input keyboardType="numeric" placeholder={q.type === 'mcq' ? 'Correct option number (1 = first)' : 'Correct: 1 = True, 2 = False'} value={q.correct} onChangeText={setQf('correct')} />}
        <Input keyboardType="numeric" placeholder="Points" value={q.points} onChangeText={setQf('points')} />
        <Btn title="Add question" onPress={addQuestion} />
        <Btn title="Publish examination" onPress={() => act('publish', 'Examination published')} />
      </>}
      {exam && exam.status === 'published' && <Btn kind="danger" title="Close examination" onPress={() => act('close', 'Examination closed')} />}
      {exam && exam.status !== 'draft' && <>
        {!exam.resultsReleased && <Btn title="Release results to students" onPress={() => act('release', 'Results released')} />}
        <Btn kind="ghost" title="View attempts & marking" onPress={() => navigation.navigate('Attempts', { examId })} />
      </>}
    </ScrollView>
  );
}
