import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import Dashboard from '../screens/DashboardScreen';
import Movimentacoes from '../screens/MovimentacoesScreen';
import Dividas from '../screens/DividasScreen';
import Metas from '../screens/MetasScreen';
import { C } from '../styles/theme';

const Tab = createBottomTabNavigator();
const icons = { Início: 'home', Movimentações: 'swap-vertical', Dívidas: 'receipt', Metas: 'flag' };

export default function AppNavigator() {
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
      tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} color={color} size={size} />,
      tabBarActiveTintColor: C.green,
      headerStyle: { backgroundColor: C.dark },
      headerTintColor: C.white,
    })}>
      <Tab.Screen name="Início" component={Dashboard} />
      <Tab.Screen name="Movimentações" component={Movimentacoes} />
      <Tab.Screen name="Dívidas" component={Dividas} />
      <Tab.Screen name="Metas" component={Metas} />
    </Tab.Navigator>
  );
}
