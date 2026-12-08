import { useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import type { StatusBarStyle } from 'expo-status-bar';
import { useCallback } from 'react';

/**
 * Applies the status bar style while a screen is focused.
 * Keeps navy screens readable without hardcoding colors per screen.
 */
export default function useStatusBar(style: StatusBarStyle = 'dark') {
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle(style);
    }, [style])
  );
}
