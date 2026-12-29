import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../styles/theme';

const notes = {
  Início: ['home', '#FFE66D', '-3deg', 'Início'],
  Movimentações: ['swap-vertical', '#FFB3C1', '2deg', 'Extrato'],
  Carteira: ['wallet', '#A8DADC', '-2deg', 'Carteira'],
  Relatórios: ['stats-chart', '#C7E9A0', '3deg', 'Relatórios'],
  Perfil: ['person', '#FFC98B', '-2deg', 'Perfil'],
};

export default function PostItBar({ state, navigation }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={{ flexDirection: 'row', gap: 6, paddingHorizontal: 8, paddingTop: 10, paddingBottom: bottom + 8, backgroundColor: C.bg, borderTopWidth: 2, borderColor: C.text }}>
      {state.routes.map((route, i) => {
        const [icon, color, tilt, label] = notes[route.name];
        const on = state.index === i;
        const press = () => {
          const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!on && !e.defaultPrevented) navigation.navigate(route.name);
        };
        return (
          <Pressable key={route.key} onPress={press} accessibilityRole="tab" accessibilityLabel={route.name} accessibilityState={{ selected: on }}
            style={{ flex: 1, height: 56, alignItems: 'center', justifyContent: 'center', backgroundColor: color, elevation: on ? 6 : 2, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 3, shadowOffset: { width: 1, height: 3 }, borderTopWidth: on ? 4 : 0, borderColor: C.text, transform: [{ rotate: on ? '0deg' : tilt }, { translateY: on ? -6 : 0 }] }}>
            <Ionicons name={icon} size={20} color={C.text} />
            <Text numberOfLines={1} style={{ fontSize: 10, color: C.text, fontWeight: on ? '800' : '500' }}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
