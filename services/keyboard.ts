import { useEffect, useRef } from 'react';
import { Animated, Keyboard, Platform } from 'react-native';

// Animates in sync with the keyboard's own show/hide motion instead of relying on
// KeyboardAvoidingView's automatic frame measurement, which misbehaves inside native formSheet
// modals (it can leave fixed footer buttons hidden behind the keyboard instead of floating them
// above it, or jump instantly instead of tracking the keyboard smoothly).
//
// Listens to both the "will" and "did" variants of each event: inside a formSheet, iOS doesn't
// reliably fire keyboardWillShow/Hide, but keyboardDidShow/Hide always does. Subscribing to both
// covers whichever one the presentation context actually delivers.
//
// iOS-only: Android already auto-resizes the window when the keyboard opens (the default
// windowSoftInputMode="resize" behavior), so adding this padding on top there would double up
// and over-shrink the content. On Android this just returns a constant 0.
export function useAnimatedKeyboardHeight(): Animated.Value {
  const heightAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (Platform.OS !== 'ios') return;

    const animateTo = (toValue: number, duration?: number) => {
      Animated.timing(heightAnim, {
        toValue,
        duration: duration && duration > 0 ? duration : 250,
        useNativeDriver: false,
      }).start();
    };

    const subs = [
      Keyboard.addListener('keyboardWillShow', (e) => animateTo(e.endCoordinates.height, e.duration)),
      Keyboard.addListener('keyboardDidShow', (e) => animateTo(e.endCoordinates.height, e.duration)),
      Keyboard.addListener('keyboardWillHide', (e) => animateTo(0, e?.duration)),
      Keyboard.addListener('keyboardDidHide', (e) => animateTo(0, e?.duration)),
    ];

    return () => subs.forEach((s) => s.remove());
  }, [heightAnim]);

  return heightAnim;
}
