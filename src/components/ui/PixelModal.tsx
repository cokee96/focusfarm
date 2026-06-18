import React from 'react';
import { Modal, Pressable, View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export interface PixelModalButton {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'danger' | 'cancel';
}

interface Props {
  visible: boolean;
  title: string;
  message?: string;
  children?: React.ReactNode;
  buttons: PixelModalButton[];
  onDismiss: () => void;
}

export function PixelModal({ visible, title, message, children, buttons, onDismiss }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable style={s.overlay} onPress={onDismiss}>
        <Pressable style={s.card} onPress={() => {}}>
          <Text style={s.title}>{title}</Text>
          {message ? <Text style={s.message}>{message}</Text> : null}
          {children}
          <View style={[s.btnRow, buttons.length > 2 && s.btnCol]}>
            {buttons.map((btn, i) => (
              <TouchableOpacity
                key={i}
                style={[s.btn, variantStyle(btn.variant), buttons.length <= 2 && { flex: 1 }]}
                onPress={btn.onPress}
              >
                <Text style={[s.btnText, btn.variant === 'cancel' && s.btnTextCancel]}>
                  {btn.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function variantStyle(variant?: string) {
  if (variant === 'danger')  return s.btnDanger;
  if (variant === 'cancel')  return s.btnCancel;
  return s.btnPrimary;
}

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#1a3010',
    borderRadius: 18,
    padding: 22,
    gap: 14,
    borderWidth: 2,
    borderColor: '#3a6a1a',
    minWidth: 260,
    maxWidth: 340,
    width: '100%',
  },
  title: {
    color: '#f5d76e',
    fontSize: 17,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    textAlign: 'center',
  },
  message: {
    color: '#a8d8a8',
    fontSize: 13,
    fontFamily: 'monospace',
    lineHeight: 20,
    textAlign: 'center',
  },
  btnRow: { flexDirection: 'row', gap: 10 },
  btnCol: { flexDirection: 'column' },
  btn: {
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnPrimary: { backgroundColor: '#4a8a2a' },
  btnDanger:  { backgroundColor: '#7a2020' },
  btnCancel:  { backgroundColor: '#0f2206' },
  btnText:      { color: '#fff', fontSize: 14, fontWeight: 'bold', fontFamily: 'monospace' },
  btnTextCancel:{ color: '#5a8a3a' },
});
