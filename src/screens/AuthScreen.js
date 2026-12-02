import React, { useState } from 'react';
import { ScrollView, Text, View, TouchableOpacity } from 'react-native';
import { Alert } from '../dialog';
import { useAuth } from '../AuthContext';
import { errMsg } from '../api';
import { Btn, Input, s, colors } from '../ui';

const Tab = ({ label, on, onPress }) => (
  <TouchableOpacity onPress={onPress} style={{ flex: 1, paddingVertical: 10, borderRadius: 8, backgroundColor: on ? colors.primary : 'transparent', alignItems: 'center' }}>
    <Text style={{ color: on ? '#fff' : colors.muted, fontWeight: '700' }}>{label}</Text>
  </TouchableOpacity>
);

const Role = ({ label, on, onPress }) => (
  <TouchableOpacity onPress={onPress} style={{ flex: 1, padding: 14, borderRadius: 12, borderWidth: 2, alignItems: 'center',
    borderColor: on ? colors.primary : colors.border, backgroundColor: on ? '#EEF2FF' : '#fff' }}>
    <Text style={{ fontWeight: '700', color: on ? colors.primary : colors.text }}>{label}</Text>
  </TouchableOpacity>
);

export default function AuthScreen() {
  const { authenticate } = useAuth();
  const [mode, setMode] = useState('login');
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ fullName: '', email: '', password: '', studentNumber: '', role: 'student' });
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));
  const register = mode === 'register';

  const submit = async () => {
    const fullName = f.fullName.trim(), email = f.email.trim();
    if (register && !fullName) return Alert.alert('Missing name', 'Please enter your full name.');
    if (!email.includes('@')) return Alert.alert('Check your email', 'Please enter a valid email address.');
    if (f.password.length < 6) return Alert.alert('Password too short', `Your password has ${f.password.length} character(s). Use at least 6.`);
    setBusy(true);
    try { await authenticate(mode, register ? { ...f, fullName, email } : { email, password: f.password }); }
    catch (e) { setBusy(false); Alert.alert('Error', errMsg(e)); }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.dark }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 20 }} keyboardShouldPersistTaps="handled">
      <View style={{ alignSelf: 'center', width: '100%', maxWidth: 440 }}>
        <Text style={{ color: '#fff', fontSize: 30, fontWeight: '800', textAlign: 'center' }}>🎓 ExamPortal</Text>
        <Text style={{ color: '#C7D2FE', textAlign: 'center', marginTop: 4, marginBottom: 22 }}>Lecturer Examination System</Text>

        <View style={[s.card, { padding: 20 }]}>
          <View style={{ flexDirection: 'row', backgroundColor: colors.bg, borderRadius: 10, padding: 4, marginBottom: 18 }}>
            <Tab label="Sign in" on={!register} onPress={() => setMode('login')} />
            <Tab label="Register" on={register} onPress={() => setMode('register')} />
          </View>

          {register && <>
            <Input placeholder="Full name" autoComplete="name" value={f.fullName} onChangeText={set('fullName')} />
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
              <Role label="🎓 Student" on={f.role === 'student'} onPress={() => set('role')('student')} />
              <Role label="👩‍🏫 Lecturer" on={f.role === 'lecturer'} onPress={() => set('role')('lecturer')} />
            </View>
            {f.role === 'student' && <Input placeholder="Student number" value={f.studentNumber} onChangeText={set('studentNumber')} />}
          </>}

          <Input placeholder="Email" autoCapitalize="none" keyboardType="email-address" autoComplete="email" value={f.email} onChangeText={set('email')} />
          <Input placeholder="Password (min 6 characters)" secureTextEntry autoComplete={register ? 'new-password' : 'current-password'} value={f.password} onChangeText={set('password')} onSubmitEditing={submit} />
          <Btn title={busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'} onPress={submit} disabled={busy} />
        </View>
      </View>
    </ScrollView>
  );
}
