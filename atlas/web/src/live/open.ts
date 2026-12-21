// Entry points of the cinematic live mode that must stay small (the live mode itself is loaded on demand).
import { tr, useStore } from '../app/store';

export function startLiveMode() {
  useStore.setState({ cinematic: true, palette: false });
}

/** Opens ATLAS in live mode in its own window – placed on another screen when the browser allows window placement. */
export async function openLiveWindow() {
  const url = `${location.origin}${location.pathname}?live=1`;
  let features = 'popup=yes,width=1280,height=800';
  try {
    const w = window as any;
    if (typeof w.getScreenDetails === 'function') {
      const perm = await navigator.permissions?.query({ name: 'window-management' as PermissionName }).catch(() => null);
      if (!perm || perm.state !== 'denied') {
        const sd = await w.getScreenDetails();
        const other = sd.screens.find((s: any) => s !== sd.currentScreen);
        if (other) features = `popup=yes,left=${other.availLeft},top=${other.availTop},width=${other.availWidth},height=${other.availHeight}`;
      }
    }
  } catch { /* window placement not available or refused: open a normal window */ }
  const win = window.open(url, 'atlas-live', features);
  const st = useStore.getState();
  if (!win) st.toast(tr('Das Fenster wurde vom Browser blockiert. Pop-ups für ATLAS erlauben oder den Live-Modus in diesem Fenster starten.', 'The browser blocked the window. Allow pop-ups for ATLAS or start live mode in this window.'), 'err');
  else st.toast(tr('Live-Fenster geöffnet. Auf den zweiten Bildschirm ziehen, F schaltet in den Vollbildmodus.', 'Live window opened. Drag it to the second screen; F switches to fullscreen.'));
}
