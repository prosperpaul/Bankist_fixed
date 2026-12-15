'use client';

import { useStoredValue } from '@/lib/storedValue';
import { thisDeviceName, type Device, type TwoFactor } from './SecuritySheets';

const otherDevices: Device[] = [{ id: 'iphone', name: 'iPhone 15 Pro', detail: 'Lagos · active 2 days ago' }];

/**
 * Security and preference switches, remembered in this browser. Shared by the
 * Security page and the desktop More page so both always show the same state.
 */
export function useSecurityPrefs(user: string, show: (message: string) => void) {
  const [biometric, setBiometric] = useStoredValue(`bankist:biometric:${user}`, true);
  const [twoFactor, setTwoFactor] = useStoredValue<TwoFactor>(`bankist:2fa:${user}`, { sms: true, app: true });
  const [signedOut, setSignedOut] = useStoredValue<string[]>(`bankist:signed-out-devices:${user}`, []);
  const [push, setPush] = useStoredValue('bankist:push', true);
  // Same flag as the eye button on Home: on means balances start hidden.
  const [hidden, setHidden] = useStoredValue('bankist:hide-amounts', 0);

  const devices: Device[] = [
    { id: 'this', name: thisDeviceName(), detail: 'Signed in now', current: true },
    ...otherDevices.filter(d => !signedOut.includes(d.id)),
  ];

  return {
    biometric,
    setBiometric: (next: boolean) => {
      setBiometric(next);
      show(next ? 'Biometric login turned on' : 'Biometric login turned off');
    },
    twoFactor,
    saveTwoFactor: (next: TwoFactor) => {
      setTwoFactor(next);
      show(next.sms || next.app ? 'Two-factor settings saved' : 'Two-factor authentication turned off');
    },
    devices,
    signOutDevice: (id: string) => {
      const name = devices.find(d => d.id === id)?.name;
      setSignedOut([...signedOut, id]);
      show(`${name} signed out`);
    },
    push,
    togglePush: async (next: boolean) => {
      if (!next) {
        setPush(false);
        return show('Push notifications turned off');
      }
      // Ask the browser for permission. If it's blocked, the switch stays off.
      if (typeof Notification !== 'undefined' && Notification.permission !== 'granted') {
        const answer = await Notification.requestPermission().catch(() => 'denied' as const);
        if (answer !== 'granted') return show('Notifications are blocked. Allow them in your browser settings.');
      }
      setPush(true);
      show('Push notifications turned on');
    },
    hidden: hidden === 1,
    setHidden: (next: boolean) => {
      setHidden(next ? 1 : 0);
      show(next ? 'Balances will be hidden' : 'Balances will be shown');
    },
  };
}
