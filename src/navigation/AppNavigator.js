import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Dashboard from '../screens/DashboardScreen';
import Movimentacoes from '../screens/MovimentacoesScreen';
import Carteira from '../screens/CarteiraScreen';
import Relatorios from '../screens/RelatoriosScreen';
import Perfil from '../screens/PerfilScreen';
import PageFlip from '../components/PageFlip';
import PostItBar from '../components/PostItBar';
import { C, F } from '../styles/theme';

const Tab = createBottomTabNavigator();
const screens = { Início: Dashboard, Movimentações: Movimentacoes, Carteira, Relatórios: Relatorios, Perfil };
// criado fora do componente para as telas não serem remontadas
const pages = Object.entries(screens).map(([name, Screen]) => [name, (props) => <PageFlip><Screen {...props} /></PageFlip>]);

export default function AppNavigator() {
  return (
    <Tab.Navigator tabBar={(props) => <PostItBar {...props} />} screenOptions={{
      headerStyle: { backgroundColor: C.bg },
      headerTintColor: C.text,
      headerTitleStyle: { fontFamily: F.serif },
    }}>
      {pages.map(([name, component]) => <Tab.Screen key={name} name={name} component={component} />)}
    </Tab.Navigator>
  );
}
