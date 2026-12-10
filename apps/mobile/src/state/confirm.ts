// react-native-web's Alert module is a deliberate no-op
// (node_modules/react-native-web/src/exports/Alert/index.js: `static
// alert() {}`) - it expects web consumers to use the browser's own
// primitives instead of a polyfilled native dialog. Every `Alert.alert`
// call in this app (team delete, member remove, the Pokédex "team is
// full" notice) silently did nothing on the web build this project has
// tested against all along - confirmed via a Playwright click-test: no
// dialog event fired, no callback ran, no error either, so it looked like
// an unresponsive button rather than a crash. These two helpers branch on
// `Platform.OS` so every call site works identically on both platforms.
import { Alert, Platform } from "react-native";

export function confirmDestructiveAction(
  title: string,
  message: string,
  confirmLabel: string,
  onConfirm: () => void,
): void {
  if (Platform.OS === "web") {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: "Cancel", style: "cancel" },
    { text: confirmLabel, style: "destructive", onPress: onConfirm },
  ]);
}

export function showAlert(title: string, message: string): void {
  if (Platform.OS === "web") {
    window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
}
