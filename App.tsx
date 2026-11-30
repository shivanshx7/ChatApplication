import { StatusBar } from 'react-native';
import { AppNavigator } from './src/navigation/AppNavigator';
import { PreferencesProvider } from './src/preferences/PreferencesContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function App() {
  return (
    <>
      <SafeAreaProvider><PreferencesProvider><AppNavigator /><StatusBar barStyle="dark-content" /></PreferencesProvider></SafeAreaProvider>
    </>
  );
}
