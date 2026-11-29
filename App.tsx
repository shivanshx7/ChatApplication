import { StatusBar } from 'expo-status-bar';
import { AppNavigator } from './src/navigation/AppNavigator';
import { PreferencesProvider } from './src/preferences/PreferencesContext';

export default function App() {
  return (
    <>
      <PreferencesProvider><AppNavigator /><StatusBar style="dark" /></PreferencesProvider>
    </>
  );
}
