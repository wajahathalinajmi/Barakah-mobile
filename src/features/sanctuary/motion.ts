import { Easing } from 'react-native-reanimated';

export const editorialEase = Easing.bezier(0.22, 1, 0.36, 1);
export const cradleSpring = { mass: 1, stiffness: 215, damping: 2 * Math.sqrt(215) };
