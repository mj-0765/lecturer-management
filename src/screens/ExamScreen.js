import React, { useEffect, useRef, useState } from 'react';
import { Alert } from '../dialog';
import { ScrollView, Text, View, ActivityIndicator, TouchableOpacity } from 'react-native';
import api from '../api';
import { Btn, Input, s, colors } from '../ui';

const fmt = (ms) => {
  const t = Math.floor(ms / 1000);
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), sec = t % 60;
  return `${h ? h + ':' : ''}${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
};

export default function ExamScreen({ route, navigation }) {
  const { attemptId } = route.params;
  const [data, setData] = useState(null);
  const [answers, setAnswers] = useState({});
  const [idx, setIdx] = useState(0);
  const [left, setLeft] = useState(null);
  const [save, setSave] = useState('saved'); // saved | saving | offline
  const [done, setDone] = useState(false);
  const offset = useRef(0);        // serverTime - deviceTime, so a changed device clock cannot extend the exam
  const dirty = useRef({});        // unsaved answers waiting to be (re)sent
  const finished = useRef(false);

  // Load state from the server; remaining time is derived from the stored deadline
  useEffect(() => {
    (async () => {
      try {
        const { data: d } = await api.get(`/attempts/${attemptId}`);
        offset.current = d.serverTime - Date.now();
        const map = {};
        d.answers.forEach((a) => { map[a.question] = { selectedOption: a.selectedOption, answerText: a.answerText }; });
        setAnswers(map); setData(d);
        if (d.attempt.status !== 'active') { finished.current = true; setDone(true); }
      } catch (e) { Alert.alert('Error', e.message, [{ text: 'OK', onPress: () => navigation.goBack() }]); }
    })();
  }, []);

  const flush = async () => {
    const items = Object.entries(dirty.current);
    if (!items.length || finished.current) return;
    setSave('saving');
    for (const [qid, a] of items) {
      try {
        await api.put(`/attempts/${attemptId}/answers`, { questionId: qid, ...a });
        if (dirty.current[qid] === a) delete dirty.current[qid];
      } catch (e) {
        if (e.response?.status === 409) { finished.current = true; setDone(true); return; }
        setSave('offline'); return; // keep in `dirty`, retried automatically
      }
    }
    setSave('saved');
  };

  const finish = async (manual) => {
    if (finished.current) return;
    finished.current = true;
    if (manual) { finished.current = false; await flush(); finished.current = true; }
    try { await api.post(`/attempts/${attemptId}/submit`); } catch {}
    setDone(true);
  };

  // Real-time countdown (ticks 4x/second); at 0 the attempt is submitted
  useEffect(() => {
    if (!data || done) return;
    const deadline = new Date(data.attempt.deadlineAt).getTime();
    const tick = () => {
      const r = deadline - (Date.now() + offset.current);
      setLeft(Math.max(0, r));
      if (r <= 0) finish(false);
    };
    tick();
    const t = setInterval(tick, 250);
    return () => clearInterval(t);
  }, [data, done]);

  // Autosave retry loop (FR-10, FR-20)
  useEffect(() => { const t = setInterval(flush, 8000); return () => clearInterval(t); }, []);

  const change = (q, patch) => {
    if (finished.current) return;
    const next = { ...answers[q._id], ...patch };
    setAnswers({ ...answers, [q._id]: next });
    dirty.current[q._id] = next;
    setSave('saving');
    clearTimeout(change.t);
    change.t = setTimeout(flush, q.type === 'written' ? 1500 : 300);
  };

  if (!data) return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator size="large" /></View>;
  if (done) return (
    <View style={[s.page, s.pad, { justifyContent: 'center' }]}>
      <Text style={s.h1}>Examination submitted</Text>
      <Text style={s.muted}>Your answers were recorded. Results appear once your lecturer releases them.</Text>
      <View style={{ height: 16 }} />
      <Btn title="Back to exams" onPress={() => navigation.popToTop()} />
    </View>
  );

  const q = data.questions[idx];
  const a = answers[q._id] || {};
  const low = left !== null && left < 5 * 60 * 1000;

  return (
    <View style={s.page}>
      <View style={{ backgroundColor: low ? colors.danger : colors.dark, padding: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ color: '#fff', fontSize: 28, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{left === null ? '--:--' : fmt(left)}</Text>
        <Text style={{ color: '#fff' }}>{save === 'saved' ? '✓ Saved' : save === 'saving' ? 'Saving…' : '⚠ Offline – retrying'}</Text>
      </View>
      <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
        {idx === 0 && !!data.exam.instructions && <Text style={[s.muted, { marginBottom: 10 }]}>{data.exam.instructions}</Text>}
        <Text style={s.muted}>Question {idx + 1} of {data.questions.length} · {q.points} mark(s)</Text>
        <Text style={[s.h2, { fontSize: 18 }]}>{q.text}</Text>
        {q.type === 'written'
          ? <Input multiline style={{ height: 180 }} placeholder="Type your answer…" value={a.answerText || ''} onChangeText={(v) => change(q, { answerText: v })} />
          : q.options.map((o, i) => (
            <TouchableOpacity key={i} onPress={() => change(q, { selectedOption: i })}
              style={[s.card, a.selectedOption === i && { borderColor: colors.primary, borderWidth: 2, backgroundColor: '#EEF2FF' }]}>
              <Text>{String.fromCharCode(65 + i)}.  {o}</Text>
            </TouchableOpacity>
          ))}
        <View style={s.row}>
          <View style={{ flex: 1 }}><Btn kind="ghost" title="◀ Prev" disabled={idx === 0} onPress={() => setIdx(idx - 1)} /></View>
          <View style={{ flex: 1 }}><Btn kind="ghost" title="Next ▶" disabled={idx === data.questions.length - 1} onPress={() => setIdx(idx + 1)} /></View>
        </View>
        <View style={s.row}>
          {data.questions.map((x, i) => (
            <Text key={x._id} onPress={() => setIdx(i)}
              style={[s.chip, answers[x._id] && { borderColor: colors.success, backgroundColor: '#DCFCE7' }, i === idx && s.chipOn, { color: i === idx ? '#fff' : '#111' }]}>{i + 1}</Text>
          ))}
        </View>
        <Btn title="Submit examination" onPress={() => Alert.alert('Submit?', 'You cannot change answers after submitting.', [
          { text: 'Cancel', style: 'cancel' }, { text: 'Submit', style: 'destructive', onPress: () => finish(true) }])} />
      </ScrollView>
    </View>
  );
}
