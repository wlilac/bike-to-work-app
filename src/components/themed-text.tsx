import { Platform, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle } from 'react-native';

import { Fonts, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ThemeColor;
  underline?: boolean;
};

export function ThemedText({
  style,
  type = 'default',
  themeColor,
  underline = false,
  ...rest
}: ThemedTextProps) {
  const theme = useTheme();
  const baseColor = theme[themeColor ?? 'text'];

  const textElement = (
    <Text
      style={[
        { color: baseColor },
        styles[type],
        style,
      ]}
      {...rest}
    />
  );

  if (underline) {
    // Picks up color overrides from types like 'linkPrimary' or custom style props
    const resolvedColor = StyleSheet.flatten(
      [styles[type], style] as StyleProp<TextStyle>
    )?.color ?? baseColor;

    return (
      <View style={[styles.underlineWrapper, { borderBottomColor: resolvedColor }]}>
        {textElement}
      </View>
    );
  }

  return textElement;
}

const styles = StyleSheet.create({
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 500,
  },
  smallBold: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 700,
  },
  default: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 500,
  },
  title: {
    fontSize: 48,
    fontWeight: 600,
    lineHeight: 52,
  },
  subtitle: {
    fontSize: 32,
    lineHeight: 44,
    fontWeight: 600,
  },
  link: {
    lineHeight: 30,
    fontSize: 14,
  },
  linkPrimary: {
    lineHeight: 30,
    fontSize: 14,
    color: '#3c87f7',
  },
  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({ android: 700 }) ?? 500,
    fontSize: 12,
  },
  underlineWrapper: {
    alignSelf: 'flex-start',
    borderBottomWidth: 1.5, // Adjust thickness here (e.g., 1, 1.5, 2)
    paddingBottom: 2,        // Adjust spacing between text and line here
  },
});
