import { Ionicons } from '@expo/vector-icons';
import { createNavigationContainerRef, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator, NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import {
  AddLedgerEntryScreen,
  AddPersonScreen,
  AddTransactionScreen,
  BudgetsScreen,
  CategoryBreakdownScreen,
  CategoryFormScreen,
  ConfirmBankTransactionScreen,
  CurrencyPickerScreen,
  FilterTransactionsScreen,
  HomeScreen,
  LedgerScreen,
  ManageCategoriesScreen,
  NotificationsScreen,
  PersonDetailScreen,
  SetBudgetScreen,
  SettingsScreen,
  TransactionFilterProvider,
  TransactionsScreen,
} from './screens';
import { SettingsProvider, useBankNotifications, useBankSmsDeepLink, useBankTransactionListener } from './services';
import { RootStackParamList, RootTabParamList } from './types';
import { getNavigationTheme, ThemeProvider, useTheme } from './theme';

const Tab = createBottomTabNavigator<RootTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();
const navigationRef = createNavigationContainerRef<RootStackParamList>();

const TAB_ICONS: Record<keyof RootTabParamList, keyof typeof Ionicons.glyphMap> = {
  Home: 'home',
  Transactions: 'swap-vertical',
  Ledger: 'people',
  Budgets: 'pie-chart',
  Notifications: 'notifications',
  Settings: 'settings',
};

const sheetOptions: NativeStackNavigationOptions = {
  presentation: 'formSheet',
  sheetAllowedDetents: [0.5, 1],
  sheetInitialDetentIndex: 1,
  sheetGrabberVisible: true,
  sheetCornerRadius: 20,
  sheetExpandsWhenScrolledToEdge: true,
};

function TabNavigator() {
  const { theme } = useTheme();
  const { pendingCount } = useBankNotifications();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: theme.text.muted,
        tabBarStyle: { backgroundColor: theme.background.card, borderTopColor: theme.border },
        headerStyle: { backgroundColor: theme.background.card },
        headerTintColor: theme.text.primary,
        headerShadowVisible: false,
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={TAB_ICONS[route.name as keyof RootTabParamList]} color={color} size={size} />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Tab.Screen name="Ledger" component={LedgerScreen} options={{ headerShown: false }} />
      <Tab.Screen name="Budgets" component={BudgetsScreen} options={{ headerShown: false }} />
      <Tab.Screen name="Transactions" component={TransactionsScreen} options={{ headerShown: false }} />
      <Tab.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{ headerShown: false, tabBarBadge: pendingCount > 0 ? pendingCount : undefined }}
      />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ headerShown: false }} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={TabNavigator} />
      <Stack.Screen name="AddTransaction" component={AddTransactionScreen} options={sheetOptions} />
      <Stack.Screen name="PersonDetail" component={PersonDetailScreen} />
      <Stack.Screen name="CategoryBreakdown" component={CategoryBreakdownScreen} />
      <Stack.Screen name="AddLedgerEntry" component={AddLedgerEntryScreen} options={sheetOptions} />
      <Stack.Screen name="ManageCategories" component={ManageCategoriesScreen} />
      <Stack.Screen name="FilterTransactions" component={FilterTransactionsScreen} options={sheetOptions} />
      <Stack.Screen name="AddPerson" component={AddPersonScreen} options={sheetOptions} />
      <Stack.Screen name="SetBudget" component={SetBudgetScreen} options={sheetOptions} />
      <Stack.Screen
        name="CategoryForm"
        component={CategoryFormScreen}
        options={{ ...sheetOptions, sheetAllowedDetents: [1], sheetInitialDetentIndex: 0 }}
      />
      <Stack.Screen name="CurrencyPicker" component={CurrencyPickerScreen} options={sheetOptions} />
      <Stack.Screen name="ConfirmBankTransaction" component={ConfirmBankTransactionScreen} options={sheetOptions} />
    </Stack.Navigator>
  );
}

function AppNavigator() {
  const { colorScheme } = useTheme();

  useBankTransactionListener(navigationRef);
  useBankSmsDeepLink(navigationRef);

  return (
    <NavigationContainer ref={navigationRef} theme={getNavigationTheme(colorScheme)}>
      <RootNavigator />
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <SettingsProvider>
            <TransactionFilterProvider>
              <AppNavigator />
            </TransactionFilterProvider>
          </SettingsProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
