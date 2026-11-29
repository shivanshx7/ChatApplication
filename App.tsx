import { StatusBar } from 'expo-status-bar';
import { AppNavigator } from './src/navigation/AppNavigator';
import { PreferencesProvider } from './src/preferences/PreferencesContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from './src/theme';

export default function App() {
  return (
    <>
      <SafeAreaProvider><PreferencesProvider><AppNavigator /><StatusBar style="dark" backgroundColor={colors.paper} translucent={false} /></PreferencesProvider></SafeAreaProvider>
    </>
  );
}
