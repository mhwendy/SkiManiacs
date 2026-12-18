import type { ComponentType, ReactNode } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import {
  ExternalLink,
  Globe,
  Mail,
  Phone,
  UserRound,
} from 'lucide-react-native';
import { SocialIcon } from '@/components/brand/SocialIcons';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import {
  CLUB_EMAIL,
  CLUB_WEBSITE,
  COORDINATORS,
  SOCIAL_LINKS,
  telUrl,
} from '@/content/contacts';
import { radius } from '@/theme/tokens';
import { useAppTheme, useLayout } from '@/theme/useAppTheme';

type Icon = ComponentType<{ size?: number; color?: string }>;

export default function ContactsScreen() {
  const { t } = useTranslation();
  const theme = useAppTheme();
  const { wide } = useLayout();

  return (
    <Screen
      title={t('contact.title')}
      subtitle={t('contact.subtitle')}
      maxWidth={1024}
    >
      <View style={[styles.columns, wide && styles.columnsWide]}>
        <View style={[styles.column, wide && styles.flex]}>
          <Card>
            <ContactRow
              icon={Mail}
              label={t('contact.email')}
              value={CLUB_EMAIL}
              url={`mailto:${CLUB_EMAIL}`}
            />
            <ContactRow
              icon={Globe}
              label={t('contact.website')}
              value={CLUB_WEBSITE.label}
              url={CLUB_WEBSITE.url}
              divider
            />
          </Card>
          <Card>
            <AppText variant="h3">{t('contact.coordinators')}</AppText>
            {COORDINATORS.map((coordinator, index) => (
              <ContactRow
                key={coordinator.phone}
                icon={UserRound}
                label={coordinator.name}
                value={coordinator.phone}
                url={telUrl(coordinator.phone)}
                actionIcon={Phone}
                divider={index > 0}
              />
            ))}
          </Card>
        </View>
        <View style={[styles.column, wide && styles.flex]}>
          <Card>
            <AppText variant="h3">{t('contact.social')}</AppText>
            {SOCIAL_LINKS.map((link, index) => (
              <ContactRow
                key={link.label}
                brandIcon={
                  <SocialIcon
                    network={link.network}
                    color={theme.textPrimary}
                  />
                }
                label={link.label}
                value={link.value}
                url={link.url}
                divider={index > 0}
              />
            ))}
          </Card>
        </View>
      </View>
    </Screen>
  );
}

function ContactRow({
  icon: Icon,
  brandIcon,
  label,
  value,
  url,
  actionIcon: ActionIcon = ExternalLink,
  divider = false,
}: {
  icon?: Icon;
  brandIcon?: ReactNode;
  label: string;
  value: string;
  url: string;
  actionIcon?: Icon;
  divider?: boolean;
}) {
  const theme = useAppTheme();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${label}: ${value}`}
      onPress={() => void Linking.openURL(url)}
      style={({ pressed }) => [
        styles.row,
        divider && {
          borderTopWidth: 1,
          borderTopColor: theme.border,
          paddingTop: 16,
        },
        pressed && { opacity: 0.7 },
      ]}
    >
      <View style={[styles.rowIcon, { backgroundColor: theme.surfaceMuted }]}>
        {brandIcon ?? (Icon && <Icon size={18} color={theme.sky} />)}
      </View>
      <View style={styles.rowText}>
        <AppText variant="caption" tone="muted">
          {label}
        </AppText>
        <AppText variant="bodyStrong">{value}</AppText>
      </View>
      <ActionIcon size={16} color={theme.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  columns: { gap: 20 },
  columnsWide: { flexDirection: 'row', alignItems: 'flex-start' },
  column: { gap: 20 },
  flex: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 48,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1, gap: 2 },
});
