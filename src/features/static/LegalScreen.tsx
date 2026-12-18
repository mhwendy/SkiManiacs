import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import legal from '@/content/legal.json';
import type { Language } from '@/domain/types';
import { useLanguageStore } from '@/state/languageStore';
import { useAppTheme } from '@/theme/useAppTheme';

type LegalDocument = (typeof legal)['terms'][Language];

export function LegalScreen({ kind }: { kind: 'terms' | 'privacy' }) {
  const language = useLanguageStore((state) => state.language);
  const theme = useAppTheme();
  const doc: LegalDocument = legal[kind][language];

  return (
    <Screen
      title={doc.title}
      kicker={doc.updated !== '' ? doc.updated : undefined}
      maxWidth={768}
    >
      {doc.sections.map((section) => (
        <Card key={section.heading} style={styles.section}>
          <AppText variant="h3" accessibilityRole="header">
            {section.heading}
          </AppText>
          {section.blocks.map((block, index) =>
            block.type === 'li' ? (
              <View key={index} style={styles.listItem}>
                <View style={[styles.bullet, { backgroundColor: theme.sky }]} />
                <AppText variant="body" tone="secondary" style={styles.flex}>
                  {block.text}
                </AppText>
              </View>
            ) : (
              <AppText key={index} variant="body" tone="secondary">
                {block.text}
              </AppText>
            ),
          )}
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  listItem: { flexDirection: 'row', gap: 10 },
  bullet: { width: 6, height: 6, borderRadius: 3, marginTop: 9 },
  flex: { flex: 1 },
});
