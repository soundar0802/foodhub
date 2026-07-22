import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Linking,
  useWindowDimensions,
  ViewStyle,
  TextStyle,
} from 'react-native';
import Icon from '../Icon';

const FOOTER_LOGO_URL =
  'https://public.touch2success.com/static/d58dfa36edf2c5d7c7a94d434859fbaf/img/1783516398phprqlkHO.png';

const COLORS = {
  bg: '#eee',
  black: '#111111',
  bodyText: '#555555',
  mutedText: '#777777',
  red: '#c0392b',
  divider: 'rgba(0,0,0,0.12)',
};

function HygieneBadge({ onPress }: { onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityRole="link"
      accessibilityLabel="View our Food Hygiene Rating"
      style={{ alignSelf: 'flex-start' } as any}
    >
      <Image
        source={require('../../assets/images/food-hygiene-rating-scheme.png')}
        style={{ width: 140, height: 90, backgroundPosition: 'left !important', transform: [{ translateX: -5 }], filter: 'drop-shadow(0px 0px 5px rgba(0,0,0,0.2))', overflow: 'visible' } as any}
        resizeMode="contain"
      />
    </TouchableOpacity>
  );
}

function ColHeading({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.colHeadingWrap}>
      <Text style={styles.colHeading}>{children}</Text>
      <View style={styles.colHeadingUnderline} />
    </View>
  );
}

function FooterLink({ label, onPress }: { label: string; onPress: () => void }) {
  const [hovered, setHovered] = React.useState(false);
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      onPressIn={() => setHovered(true)}
      onPressOut={() => setHovered(false)}
      style={[styles.linkRow, hovered && styles.linkRowHovered]}
      accessibilityRole="link"
    >
      <Text style={[styles.linkText, hovered && styles.linkTextHovered]}>{label}</Text>
    </TouchableOpacity>
  );
}

function ContactItem({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <View style={styles.contactItem}>
      <Text style={styles.contactIcon}>{icon}</Text>
      <Text style={styles.contactText}>{children as string}</Text>
    </View>
  );
}

export interface RestaurantFooterProps {
  address?: string;
}

export default function RestaurantFooter({ address = '123 High Street\nLondon SW1A 1AA' }: RestaurantFooterProps) {
  const { width } = useWindowDimensions();
  const isTablet = width >= 601;
  const isDesktop = width >= 1024;

  const open = (url: string) => Linking.openURL(url);

  const columns = [
    {
      heading: 'Customer Services',
      links: [
        { label: 'Order Now', url: '#' },
        { label: 'Review', url: '#' },
        { label: 'Allergy Info', url: '#' },
        { label: 'Unsubscribe', url: '#' },
      ],
    },
    {
      heading: 'Legal',
      links: [
        { label: 'Terms & Conditions', url: '#' },
        { label: 'Terms of Use', url: '#' },
        { label: 'Privacy Policy', url: '#' },
      ],
    },
  ];

  const colStyle = isDesktop
    ? ({ width: '25%' } as const)
    : isTablet
    ? ({ width: '45%' } as const)
    : ({ width: '100%' } as const);

  return (
    <View style={styles.outerContainer}>
      <View style={styles.footer}>
        <View style={styles.inner}>

          {/* Top row: logo + language selector */}
          <View style={styles.topRow}>
            <View style={{ flex: 1, alignItems: 'flex-start' }}>
              <Image
                source={{ uri: FOOTER_LOGO_URL }}
                style={{ height: 40, width: 150, backgroundPosition: 'left !important' } as any}
                resizeMode="contain"
              />
            </View>
            <TouchableOpacity style={styles.languageSelector} accessibilityRole="button">
              <Icon name="globe-outline" size={20} color={COLORS.black} />
              <Text style={styles.languageText}>EN-AU</Text>
              <Icon name="chevron-down" size={16} color={COLORS.black} />
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          {/* Columns */}
          <View style={[styles.columns, !isDesktop && styles.columnsWrap]}>
            {columns.map((col) => (
              <View key={col.heading} style={[styles.col, colStyle]}>
                <ColHeading>{col.heading}</ColHeading>
                {col.links.map((link) => (
                  <FooterLink key={link.label} label={link.label} onPress={() => open(link.url)} />
                ))}
              </View>
            ))}

            <View style={[styles.col, colStyle]}>
              <ColHeading>Contact Us</ColHeading>
              <ContactItem icon="📍">{address}</ContactItem>
              <ContactItem icon="📞">+44 20 1234 5678</ContactItem>
              <ContactItem icon="✉️">info@example.co.uk</ContactItem>
            </View>

            <View style={[styles.col, colStyle]}>
              <ColHeading>Food Hygiene Rating</ColHeading>
              <View style={styles.badgeWrap}>
                <HygieneBadge onPress={() => open('https://ratings.food.gov.uk')} />
                <TouchableOpacity onPress={() => open('https://ratings.food.gov.uk')} accessibilityRole="link">
                  <Text style={styles.badgeCaption}>View our Food Hygiene Rating</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Bottom bar: copyright | app download | cards */}
        <View style={styles.bottomBar}>
          <View style={styles.bottomInner}>

            <View style={styles.appDownload}>
              <Text style={styles.appSubtitle}>Download our App</Text>
              {/* <Text style={styles.appTitle}>Get Exclusive Discounts!</Text> */}
              <View style={styles.appBadges}>
                <TouchableOpacity onPress={() => open('https://apps.apple.com')} accessibilityRole="link">
                  <Image source={require('../../assets/images/appstore.png')} style={{ width: 100, height: 40 }} resizeMode="contain" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => open('https://play.google.com')} accessibilityRole="link">
                  <Image source={require('../../assets/images/playstore.png')} style={{ width: 100, height: 40 }} resizeMode="contain" />
                </TouchableOpacity>
              </View>
            </View>
            <Image
              source={require('../../assets/images/cards.svg')}
              style={{ width: 183, height: 25 }}
              resizeMode="contain"
            />

            

            <Text style={styles.bottomText}>{'© 2026. All Rights Reserved.'}</Text>

          </View>
        </View>
      </View>
    </View>
  );
}

const styles: {
  outerContainer: ViewStyle;
  footer: ViewStyle;
  inner: ViewStyle;
  topRow: ViewStyle;
  languageSelector: ViewStyle;
  languageText: TextStyle;
  divider: ViewStyle;
  columns: ViewStyle;
  columnsWrap: ViewStyle;
  col: ViewStyle;
  colHeadingWrap: ViewStyle;
  colHeading: TextStyle;
  colHeadingUnderline: ViewStyle;
  linkRow: ViewStyle;
  linkRowHovered: ViewStyle;
  linkText: TextStyle;
  linkTextHovered: TextStyle;
  contactItem: ViewStyle;
  contactIcon: TextStyle;
  contactText: TextStyle;
  badgeWrap: ViewStyle;
  badgeCaption: TextStyle;
  bottomBar: ViewStyle;
  bottomInner: ViewStyle;
  bottomText: TextStyle;
  appDownload: ViewStyle;
  appSubtitle: TextStyle;
  appTitle: TextStyle;
  appBadges: ViewStyle;
} = StyleSheet.create({
  outerContainer: {
    backgroundColor: COLORS.bg,
  },
  footer: {
    backgroundColor: COLORS.bg,
  },
  inner: {
    maxWidth: 1320,
    alignSelf: 'center',
    width: '100%',
    paddingHorizontal: 32,
    paddingTop: 40,
    paddingBottom: 0,
  },
  topRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 32,
    gap: 24
  },
  languageSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  languageText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.black,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginBottom: 40,
  },
  columns: {
    flexDirection: 'row',
    gap: 24,
    paddingBottom: 16,
  },
  columnsWrap: {
    flexWrap: 'wrap',
  },
  col: {
    marginBottom: 16,
  },
  colHeadingWrap: {
    marginBottom: 18,
  },
  colHeading: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: COLORS.black,
    marginBottom: 8,
  },
  colHeadingUnderline: {
    width: 32,
    height: 2,
    backgroundColor: COLORS.red,
  },
  linkRow: {
    marginBottom: 10,
  },
  linkRowHovered: {
    paddingLeft: 6,
  },
  linkText: {
    fontSize: 14,
    color: COLORS.bodyText,
  },
  linkTextHovered: {
    color: COLORS.red,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
    gap: 10,
  },
  contactIcon: {
    fontSize: 16,
    marginTop: 1,
  },
  contactText: {
    fontSize: 14,
    color: COLORS.bodyText,
    lineHeight: 22,
    flexShrink: 1,
  },
  badgeWrap: {
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    gap: 8,
  },
  badgeCaption: {
    fontSize: 11,
    color: COLORS.red,
    marginTop: 4,
    letterSpacing: 0.2,
  },
  bottomBar: {
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  bottomInner: {
    maxWidth: 1320,
    alignSelf: 'center',
    width: '100%',
    paddingHorizontal: 32,
    paddingVertical: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 24,
  },
  bottomText: {
    fontSize: 13,
    color: COLORS.mutedText,
  },
  appDownload: {
    alignItems: 'flex-start',
    gap: 6,
    // display: 'none',
  },
  appSubtitle: {
    fontSize: 13,
    color: COLORS.bodyText,
  },
  appTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.black,
  },
  appBadges: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
});
