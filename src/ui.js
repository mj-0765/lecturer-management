import React, { useState } from 'react';
import { TouchableOpacity, Text, TextInput, StyleSheet } from 'react-native';

export const colors = {
  primary: '#4F46E5', dark: '#1E1B4B', bg: '#F4F5FB', card: '#FFFFFF', border: '#E5E7EB',
  text: '#111827', muted: '#6B7280', danger: '#DC2626', success: '#16A34A',
};

export const Btn = ({ title, onPress, kind, disabled }) => (
  <TouchableOpacity disabled={disabled} onPress={onPress} activeOpacity={0.8}
    style={[s.btn, kind === 'ghost' && s.ghost, kind === 'danger' && { backgroundColor: colors.danger }, disabled && { opacity: 0.5 }]}>
    <Text style={[s.btnT, kind === 'ghost' && { color: colors.primary }]}>{title}</Text>
  </TouchableOpacity>
);

export const Input = (p) => {
  const [focus, setFocus] = useState(false);
  return (
    <TextInput placeholderTextColor="#9CA3AF" {...p}
      onFocus={(e) => { setFocus(true); p.onFocus?.(e); }}
      onBlur={(e) => { setFocus(false); p.onBlur?.(e); }}
      style={[s.input, focus && { borderColor: colors.primary }, p.multiline && { height: 90, textAlignVertical: 'top' }, p.style]} />
  );
};

const badgeColors = {
  draft: ['#FEF3C7', '#92400E'], published: ['#DCFCE7', '#166534'],
  closed: ['#FEE2E2', '#991B1B'], archived: ['#E5E7EB', '#374151'],
};
export const Badge = ({ status }) => {
  const [bg, fg] = badgeColors[status] || badgeColors.archived;
  return <Text style={{ backgroundColor: bg, color: fg, fontSize: 11, fontWeight: '700', paddingVertical: 3, paddingHorizontal: 10, borderRadius: 10, overflow: 'hidden', textTransform: 'uppercase' }}>{status}</Text>;
};

export const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  pad: { padding: 16, width: '100%', maxWidth: 720, alignSelf: 'center' },
  h1: { fontSize: 24, fontWeight: '800', color: colors.dark, marginBottom: 12 },
  h2: { fontSize: 13, fontWeight: '700', color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 18, marginBottom: 8 },
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: colors.border,
    shadowColor: '#1E1B4B', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  muted: { color: colors.muted, marginTop: 2 },
  input: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: colors.border, borderRadius: 10, padding: 12, marginBottom: 12, color: colors.text, fontSize: 15 },
  btn: { backgroundColor: colors.primary, borderRadius: 10, paddingVertical: 13, paddingHorizontal: 16, alignItems: 'center', marginBottom: 10 },
  btnT: { color: '#fff', fontWeight: '700', fontSize: 15 },
  ghost: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: colors.primary },
  row: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 8 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1.5, borderColor: colors.border, backgroundColor: '#fff', overflow: 'hidden', fontWeight: '600' },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
});
