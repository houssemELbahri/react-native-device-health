import { TurboModuleRegistry, type TurboModule } from 'react-native';

export interface Spec extends TurboModule {
  getThermalState(): string; // 'nominal' | 'fair' | 'serious' | 'critical'
  isLowPowerMode(): boolean;
}

export default TurboModuleRegistry.getEnforcing<Spec>('DeviceHealth');
