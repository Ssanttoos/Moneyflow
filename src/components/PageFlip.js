import { useCallback, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, useWindowDimensions, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { C } from '../styles/theme';

// a página gira presa na margem esquerda, como folha de caderno
export default function PageFlip({ children }) {
  const { width } = useWindowDimensions();
  const t = useRef(new Animated.Value(0)).current;

  useFocusEffect(useCallback(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (active) Animated.timing(t, { toValue: 1, duration: reduce ? 0 : 450, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    });
    return () => { active = false; t.setValue(0); };
  }, [t]));

  return (
    <View style={{ flex: 1, backgroundColor: C.line }}>
      <Animated.View style={{ flex: 1, backgroundColor: C.bg, transform: [
        { perspective: 1200 },
        { translateX: -width / 2 },
        { rotateY: t.interpolate({ inputRange: [0, 1], outputRange: ['-90deg', '0deg'] }) },
        { translateX: width / 2 },
      ] }}>
        {children}
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, left: 8, width: 1.5, backgroundColor: C.red, opacity: 0.5 }} />
      </Animated.View>
    </View>
  );
}
