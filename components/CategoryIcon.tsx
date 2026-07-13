import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { Category } from '../types';
import { radius } from '../theme';

interface CategoryIconProps {
  category: Category | undefined;
  size?: number;
}

export default function CategoryIcon({ category, size = 40 }: CategoryIconProps) {
  const color = category?.color ?? '#7F8C8D';
  const icon = category?.icon ?? 'ellipsis-horizontal';

  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: radius.full,
          backgroundColor: `${color}22`,
        },
      ]}
    >
      <Ionicons name={icon} size={size * 0.5} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
