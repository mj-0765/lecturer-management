// Drop-in replacement for react-native's Alert that also works in the browser
import { Alert as RNAlert, Platform } from 'react-native';

export const Alert = {
  alert(title, message, buttons) {
    if (Platform.OS !== 'web') return RNAlert.alert(title, message, buttons);
    const text = [title, message].filter(Boolean).join('\n\n');
    if (!buttons || buttons.length < 2) {
      window.alert(text);
      buttons?.[0]?.onPress?.();
      return;
    }
    const ok = window.confirm(text);
    const cancel = buttons.find((b) => b.style === 'cancel');
    const action = buttons.find((b) => b.style !== 'cancel');
    if (ok) action?.onPress?.(); else cancel?.onPress?.();
  },
};
