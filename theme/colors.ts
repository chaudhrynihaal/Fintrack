export interface ThemeColors {
  background: {
    primary: string;
    secondary: string;
    card: string;
  };
  text: {
    primary: string;
    secondary: string;
    muted: string;
    inverse: string;
  };
  status: {
    income: string;
    incomeMuted: string;
    expense: string;
    expenseMuted: string;
    saving: string;
    savingMuted: string;
    warning: string;
    warningMuted: string;
  };
  border: string;
  divider: string;
  shadow: string;
  accent: string;
  overlay: string;
}

export const lightTheme: ThemeColors = {
  background: {
    primary: '#F7F6F3',
    secondary: '#EFEDE8',
    card: '#FFFFFF',
  },
  text: {
    primary: '#1A1D1E',
    secondary: '#5B6165',
    muted: '#9AA0A6',
    inverse: '#FFFFFF',
  },
  status: {
    income: '#1F9D7C',
    incomeMuted: '#DCF1EA',
    expense: '#D8483F',
    expenseMuted: '#F8DEDC',
    saving: '#2E6FB8',
    savingMuted: '#DCE9F6',
    warning: '#C77A1F',
    warningMuted: '#F6E6CF',
  },
  border: '#E3E1DC',
  divider: '#EAE8E3',
  shadow: 'rgba(20, 20, 20, 0.08)',
  accent: '#0F9D8C',
  overlay: 'rgba(15, 17, 18, 0.4)',
};

export const darkTheme: ThemeColors = {
  background: {
    primary: '#14171A',
    secondary: '#1C2024',
    card: '#20242A',
  },
  text: {
    primary: '#F2F3F4',
    secondary: '#A6ACB3',
    muted: '#6B7178',
    inverse: '#14171A',
  },
  status: {
    income: '#2FBF9B',
    incomeMuted: '#173430',
    expense: '#F1665F',
    expenseMuted: '#3A2222',
    saving: '#5B9BD9',
    savingMuted: '#1B2C3D',
    warning: '#F0A93E',
    warningMuted: '#3A2E17',
  },
  border: '#2A2F35',
  divider: '#262B31',
  shadow: 'rgba(0, 0, 0, 0.5)',
  accent: '#2FBF9B',
  overlay: 'rgba(0, 0, 0, 0.6)',
};
