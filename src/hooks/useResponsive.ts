import { useWindowDimensions } from 'react-native';

const TABLET_BREAKPOINT = 768;
const SMALL_DEVICE_BREAKPOINT = 360;

export interface Responsive {
  width: number;
  height: number;
  isTablet: boolean;
  isSmallDevice: boolean;
}

/**
 * Live viewport dimensions via `useWindowDimensions`, which re-renders on
 * resize/orientation change — unlike `Dimensions.get('window')`, which is
 * only read once at module load and never updates.
 */
export function useResponsive(): Responsive {
  const { width, height } = useWindowDimensions();
  return {
    width,
    height,
    isTablet: width >= TABLET_BREAKPOINT,
    isSmallDevice: width < SMALL_DEVICE_BREAKPOINT,
  };
}
