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
  InsightsScreen,
  LedgerScreen,
  ManageCategoriesScreen,
  NotificationsScreen,
  PaywallScreen,
  PersonDetailScreen,
  SetBudgetScreen,
  SettingsScreen,
  TransactionFilterProvider,
  TransactionsScreen,
} from './screens';
import { SettingsProvider, SubscriptionProvider, useBankSmsDeepLink, useBankTransactionListener } from './services';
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
  Insights: 'bulb',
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

// Locking to a single full-height detent avoids a formSheet layout quirk where allowing a
// smaller detent alongside the full one makes RN misjudge available height for scrolling and
// keyboard-avoidance, cutting off content (e.g. the footer button hiding behind the keyboard).
const fixedSheetOptions: NativeStackNavigationOptions = {
  ...sheetOptions,
  sheetAllowedDetents: [1],
  sheetInitialDetentIndex: 0,
};

function TabNavigator() {
  const { theme } = useTheme();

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
      <Tab.Screen name="Insights" component={InsightsScreen} options={{ headerShown: false }} />
      <Tab.Screen name="Transactions" component={TransactionsScreen} options={{ headerShown: false }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ headerShown: false }} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={TabNavigator} />
      <Stack.Screen name="AddTransaction" component={AddTransactionScreen} options={fixedSheetOptions} />
      <Stack.Screen name="PersonDetail" component={PersonDetailScreen} />
      <Stack.Screen name="CategoryBreakdown" component={CategoryBreakdownScreen} />
      <Stack.Screen name="AddLedgerEntry" component={AddLedgerEntryScreen} options={fixedSheetOptions} />
      <Stack.Screen name="ManageCategories" component={ManageCategoriesScreen} />
      <Stack.Screen name="FilterTransactions" component={FilterTransactionsScreen} options={sheetOptions} />
      <Stack.Screen name="AddPerson" component={AddPersonScreen} options={fixedSheetOptions} />
      <Stack.Screen name="SetBudget" component={SetBudgetScreen} options={fixedSheetOptions} />
      <Stack.Screen name="CategoryForm" component={CategoryFormScreen} options={fixedSheetOptions} />
      <Stack.Screen name="CurrencyPicker" component={CurrencyPickerScreen} options={sheetOptions} />
      <Stack.Screen name="ConfirmBankTransaction" component={ConfirmBankTransactionScreen} options={sheetOptions} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="Paywall" component={PaywallScreen} options={fixedSheetOptions} />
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
            <SubscriptionProvider>
              <TransactionFilterProvider>
                <AppNavigator />
              </TransactionFilterProvider>
            </SubscriptionProvider>
          </SettingsProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
