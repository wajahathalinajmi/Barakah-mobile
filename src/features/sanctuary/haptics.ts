import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';

type Pulse = 'selection' | 'impact' | 'completion';

export function sanctuaryHaptic(pulse: Pulse) {
  if (Platform.OS !== 'android') return;
  const native = requireOptionalNativeModule<{ sanctuaryHaptic(pulse: Pulse): Promise<void> }>('BarakahQuranText');
  void native?.sanctuaryHaptic?.(pulse).catch(() => {});
}
