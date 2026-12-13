import React, { useState } from 'react';
import { TextInput, View, type ViewProps } from 'react-native';
import { sanctuaryStroke, typography, useSanctuaryTheme } from './material';

export function SanctuarySection({ style, ...props }: ViewProps) {
  const theme = useSanctuaryTheme();
  return <View {...props} style={[{
    borderTopWidth: sanctuaryStroke, borderTopColor: theme.hairline,
    paddingVertical: 16, marginBottom: 12, gap: 4,
  }, style]} />;
}

export function SanctuaryField({ style, onFocus, onBlur, ...props }: React.ComponentProps<typeof TextInput>) {
  const theme = useSanctuaryTheme();
  const [focused, setFocused] = useState(false);
  return <TextInput
    placeholderTextColor={theme.secondary}
    selectionColor={theme.action}
    underlineColorAndroid="transparent"
    {...props}
    onFocus={event => {
      setFocused(true);
      onFocus?.(event);
    }}
    onBlur={event => {
      setFocused(false);
      onBlur?.(event);
    }}
    style={[typography.ui, {
      minWidth: 48, minHeight: 48, color: theme.ink, backgroundColor: 'transparent',
      borderBottomWidth: sanctuaryStroke, borderBottomColor: focused ? theme.action : theme.hairline,
      paddingHorizontal: 0, paddingVertical: 8, fontSize: 16, lineHeight: 24, marginBottom: 12,
    }, style]}
  />;
}
