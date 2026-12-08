/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';


export const Colors = {
  light: {
    // Brand
    primary: '#A8E788',
    primaryText: '#24452D',

    // Text
    text: '#263326',
    textSecondary: '#718071',

    // Surfaces
    background: '#F5F8F2',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E6F3DE',

    // Borders
    border: '#DCE5D7',

    heroBackground: '#24452D',
    heroText: '#FFFFFF',

    accentText: '#24452D',

    error: '#B42318',

    danger: '#C96F6F',
    onDanger: '#FFFFFF',
  },

  dark: {
    // Brand
    primary: '#A8E788',
    primaryText: '#24452D',

    // Text
    text: '#F0F4EE',
    textSecondary: '#A6B2A5',

    // Surfaces
    background: '#151C17',
    backgroundElement: '#222C24',
    backgroundSelected: '#2D3B30',

    // Borders
    border: '#3A493C',

    heroBackground: '#2D3B30',
    heroText: '#F0F4EE',

    accentText: '#A8E788',
    
    error: '#F97066',

    danger: '#C96F6F',
    onDanger: '#FFFFFF',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
