import { StyleProp, Text, TextStyle } from 'react-native';

import { useTheme } from '../theme';
import { fontSize, fontWeight } from '../theme';
import { formatSignedAmount } from '../services';

interface AmountTextProps {
  amount: number;
  type: 'income' | 'expense' | 'saving';
  currencyCode: string;
  size?: keyof typeof fontSize;
  style?: StyleProp<TextStyle>;
}

export default function AmountText({ amount, type, currencyCode, size = 'lg', style }: AmountTextProps) {
  const { theme } = useTheme();
  const color = type === 'income' ? theme.status.income : type === 'saving' ? theme.status.saving : theme.status.expense;

  return (
    <Text style={[{ color, fontSize: fontSize[size], fontWeight: fontWeight.bold }, style]}>
      {formatSignedAmount(amount, type, currencyCode)}
    </Text>
  );
}
