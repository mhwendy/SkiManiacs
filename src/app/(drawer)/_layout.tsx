import { Drawer } from 'expo-router/drawer';
import { useTranslation } from 'react-i18next';
import { Menu } from 'lucide-react-native';
import { DrawerContent } from '@/components/DrawerContent';
import {
  HeaderIconButton,
  ThemeToggle,
  headerOptions,
} from '@/components/Header';
import { useAppTheme, useLayout } from '@/theme/useAppTheme';

export default function DrawerLayout() {
  const { t } = useTranslation();
  const theme = useAppTheme();
  const { permanentSidebar, drawerWidth } = useLayout();

  return (
    <Drawer
      drawerContent={(props) => <DrawerContent {...props} />}
      screenOptions={({ navigation }) => ({
        ...headerOptions(theme),
        drawerType: permanentSidebar ? 'permanent' : 'front',
        drawerStyle: {
          width: drawerWidth,
          backgroundColor: theme.header,
          borderRightColor: theme.border,
        },
        overlayColor: 'rgba(2, 6, 23, 0.6)',
        sceneStyle: { backgroundColor: theme.background },
        headerLeft: permanentSidebar
          ? () => null
          : () => (
              <HeaderIconButton
                icon={Menu}
                label={t('navigation.openMenu')}
                onPress={() => navigation.toggleDrawer()}
              />
            ),
        headerRight: () => <ThemeToggle />,
      })}
    >
      <Drawer.Screen name="index" options={{ title: t('offers.title') }} />
      <Drawer.Screen
        name="favorites"
        options={{ title: t('navigation.favorites') }}
      />
      <Drawer.Screen name="login" options={{ title: t('navigation.login') }} />
      <Drawer.Screen
        name="contacts"
        options={{ title: t('navigation.contacts') }}
      />
      <Drawer.Screen
        name="account"
        options={{ title: t('navigation.account') }}
      />
      <Drawer.Screen name="terms" options={{ title: t('navigation.terms') }} />
      <Drawer.Screen
        name="privacy"
        options={{ title: t('navigation.privacy') }}
      />
    </Drawer>
  );
}
