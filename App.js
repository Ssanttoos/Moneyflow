import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FinanceProvider } from './src/hooks/useFinance';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <FinanceProvider>
        <NavigationContainer>
          <AppNavigator />
        </NavigationContainer>
      </FinanceProvider>
    </SafeAreaProvider>
  );
}
