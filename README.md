# react-native-device-health

Real-time device health for React Native: thermal state, low power mode, memory warnings and storage, with events.

Use it to make your app **adapt** to the device: lower video quality when the phone is hot, pause background sync in Low Power Mode, free caches on memory warnings, or warn users when storage is almost full.

- ⚡️ Built as a **Turbo Module** (New Architecture, JSI)
- 📡 **Real-time events**, no polling
- 🪝 A **`useDeviceHealth()`** hook for live values in one line
- 📱 **iOS and Android** with one consistent API
- 🟦 Fully typed with **TypeScript**

## Requirements

- React Native with the **New Architecture** enabled (the default in recent versions)
- iOS and Android only (web is not supported)

## Installation

```sh
npm install react-native-device-health
# or
yarn add react-native-device-health
```

### iOS

Install the pods (or let your run command do it):

```sh
cd ios && pod install
```

### Expo

This library contains native code, so it does **not** work in Expo Go. Use a [development build](https://docs.expo.dev/develop/development-builds/introduction/):

```sh
npx expo run:ios
npx expo run:android
```

## Quick start

```tsx
import { Text } from 'react-native';
import { useDeviceHealth } from 'react-native-device-health';

export function HealthBanner() {
  const { thermal, lowPowerMode, lastMemoryWarning } = useDeviceHealth();

  return (
    <>
      <Text>Thermal: {thermal}</Text>
      <Text>Low Power Mode: {lowPowerMode ? 'ON' : 'OFF'}</Text>
      <Text>Last memory warning: {lastMemoryWarning?.level ?? 'none'}</Text>
    </>
  );
}
```

The hook updates automatically when values change, and refreshes them when the app returns to the foreground.

## Example: adapt video quality to device heat

```tsx
const { thermal, lowPowerMode } = useDeviceHealth();

const quality =
  thermal === 'serious' || thermal === 'critical' || lowPowerMode
    ? 'low'
    : 'high';
```

## API

### Hook

#### `useDeviceHealth(): DeviceHealthState`

Returns live values that update on every change.

| Field | Type | Description |
|---|---|---|
| `thermal` | `string` | `'nominal'`, `'fair'`, `'serious'` or `'critical'` |
| `lowPowerMode` | `boolean` | Low Power Mode (iOS) or Battery Saver (Android) is on |
| `lastMemoryWarning` | `MemoryWarning \| null` | The most recent memory warning, or `null` |

### Sync functions

| Function | Returns | Description |
|---|---|---|
| `getThermalState()` | `string` | Current thermal state |
| `isLowPowerMode()` | `boolean` | Whether Low Power Mode / Battery Saver is on |

### Async functions

| Function | Returns | Description |
|---|---|---|
| `getStorageInfo()` | `Promise<StorageInfo>` | Free and total disk space, in bytes |
| `getCacheSize()` | `Promise<number>` | Size of the app's cache folder, in bytes |
| `clearCache()` | `Promise<void>` | Deletes the app's cache files |
| `getSnapshot()` | `Promise<DeviceSnapshot>` | All values in one call |

Heavy work (`getCacheSize`, `clearCache`, `getSnapshot`) runs on a background thread, so it never blocks the UI.

### Events

Each function returns a subscription. Call `.remove()` to stop listening.

| Function | Listener receives |
|---|---|
| `addThermalChangeListener(listener)` | `string`, the new thermal state |
| `addLowPowerModeListener(listener)` | `boolean`, whether the mode is on |
| `addMemoryWarningListener(listener)` | `MemoryWarningLevel`: `'low'` or `'critical'` |

```tsx
useEffect(() => {
  const subscription = addMemoryWarningListener((level) => {
    imageCache.clear();
  });
  return () => subscription.remove();
}, []);
```

### Types

```ts
type StorageInfo = {
  free: number;
  total: number;
};

type DeviceSnapshot = {
  thermal: string;
  lowPowerMode: boolean;
  storage: StorageInfo;
  cacheSize: number;
};

type MemoryWarningLevel = 'low' | 'critical';

type MemoryWarning = {
  level: MemoryWarningLevel;
  timestamp: number;
};
```

## Platform notes

| Feature | iOS | Android |
|---|---|---|
| Thermal state | `ProcessInfo.thermalState` | `PowerManager` thermal status (Android 10+; older versions always return `'nominal'`) |
| Low power mode | Low Power Mode | Battery Saver |
| Memory warnings | Always `'critical'` (iOS sends a single kind of warning) | `'low'` or `'critical'`, mapped from `onTrimMemory` and `onLowMemory` |
| Storage | Space available for important usage | Available space on the app's data partition |

Android maps its thermal levels to the four iOS values: `LIGHT` and `MODERATE` become `'fair'`, `SEVERE` becomes `'serious'`, and higher levels become `'critical'`.

## Testing on simulators and emulators

- **iOS Simulator:** Debug → Simulate Memory Warning. Thermal state and Low Power Mode can only be changed on a real device (Xcode → Devices and Simulators → Device Conditions for heat).
- **Android emulator:**
  - Battery Saver: quick settings
  - Heat: `adb shell cmd thermalservice override-status 3` (reset with `adb shell cmd thermalservice reset`)
  - Memory: `adb shell am send-trim-memory <your.package> COMPLETE`

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) to learn how to run the example app and contribute.

## License

MIT

## Support this package!

Made with 💗 by [Houssem Bahri](https://github.com/houssemELbahri). If this package helps you, consider [becoming a sponsor](https://github.com/sponsors/houssemELbahri).