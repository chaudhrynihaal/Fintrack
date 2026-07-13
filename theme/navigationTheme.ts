import { DarkTheme, DefaultTheme, Theme as NavigationTheme } from '@react-navigation/native';

import { ColorScheme } from './ThemeContext';
import { darkTheme, lightTheme } from './colors';

export function getNavigationTheme(colorScheme: ColorScheme): NavigationTheme {
  const base = colorScheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;

  return {
    ...base,
    dark: colorScheme === 'dark',
    colors: {
      ...base.colors,
      primary: theme.accent,
      background: theme.background.primary,
      card: theme.background.card,
      text: theme.text.primary,
      border: theme.border,
      notification: theme.status.expense,
    },
  };
}
