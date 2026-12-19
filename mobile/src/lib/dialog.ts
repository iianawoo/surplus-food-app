import { Alert, Platform } from 'react-native';

// Alert.alert does nothing in the browser, so use window dialogs there
export function notify(title: string, message: string, onClose?: () => void) {
  if (Platform.OS === 'web') {
    globalThis.alert?.(`${title}\n\n${message}`);
    onClose?.();
    return;
  }
  Alert.alert(title, message, [{ text: 'OK', onPress: onClose }]);
}

export function confirmAction(title: string, message: string, okText: string, onOk: () => void) {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(`${title}\n\n${message}`)) onOk();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Back', style: 'cancel' },
    { text: okText, style: 'destructive', onPress: onOk },
  ]);
}
