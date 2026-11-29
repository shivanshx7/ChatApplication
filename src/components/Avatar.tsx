import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

const tones = ['#DDF4EA', '#FCE7DA', '#E6E8FA', '#F8E6EF', '#DDEBF4'];

export function Avatar({ name, size = 52, index = 0 }: { name: string; size?: number; index?: number }) {
  return (
    <View accessible={false} style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: tones[index % tones.length] }]}>
      <Text accessible={false} style={[styles.initials, { fontSize: size * 0.31 }]}>{name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({ avatar: { alignItems: 'center', justifyContent: 'center' }, initials: { color: colors.ink, fontWeight: '700' } });
