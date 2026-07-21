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
import Svg, { Path } from 'react-native-svg';

function ArrowDownIcon({ size = 20, color = '#111111' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 1024 1024" fill={color}>
      <Path d="M512 634.88l-320-320-60.352 60.352 380.352 380.352 380.352-380.352-60.352-60.352z" />
    </Svg>
  );
}

function GlobeIcon({ size = 20, color = '#111111' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 1024 1024" fill={color}>
      <Path d="M512 108.802c-222.676 0.006-403.187 180.522-403.187 403.198 0 222.68 180.518 403.198 403.198 403.198s403.198-180.518 403.198-403.198v0c-0.262-222.578-180.629-402.942-403.184-403.198l-0.025-0zM788.544 749.242c-35.898-19.69-77.498-35.379-121.398-44.893l-3.077-0.559c11.734-51.547 18.866-111.007 19.69-171.991l0.006-0.601h192.053c-4.419 83.899-36.696 159.503-87.667 218.508l0.392-0.464zM148.181 531.198h192.054c0.83 61.622 7.97 121.117 20.802 178.463l-1.085-5.77c-46.942 10.107-88.5 25.809-126.807 46.719l2.444-1.221c-50.656-58.565-82.984-134.224-87.37-217.291l-0.038-0.899zM235.291 274.94c35.923 19.771 77.548 35.527 121.486 45.088l3.078 0.562c-11.682 51.43-18.786 110.761-19.613 171.607l-0.006 0.605h-192.054c4.411-83.815 36.625-159.35 87.504-218.33l-0.395 0.468zM626.43 696.124c-34.339-5.929-73.887-9.319-114.227-9.319-40.478 0-80.16 3.413-118.772 9.966l4.156-0.583c-11.255-49.262-18.113-106.097-18.937-164.391l-0.007-0.601h266.716c-0.83 58.872-7.683 115.685-19.968 170.445l1.040-5.516zM378.643 492.801c0.828-58.719 7.642-115.386 19.859-170.014l-1.036 5.515c34.296 6.262 73.765 9.843 114.070 9.843 0.237 0 0.474-0 0.711-0l-0.038 0c0.231 0 0.503 0 0.776 0 40.126 0 79.422-3.555 117.591-10.366l-4.023 0.595c11.169 49.092 17.977 105.735 18.799 163.825l0.007 0.602zM594.917 157.069c65.012 15.572 121.248 46.786 166.533 89.487l-0.18-0.168c-30.7 15.719-66.332 28.514-103.725 36.569l-2.901 0.524c-12.681-48.244-33.228-90.45-60.45-127.442l0.724 1.030zM616.813 291.102c-31.431 5.272-67.644 8.285-104.561 8.285-37.088 0-73.466-3.041-108.898-8.887l3.855 0.525c26.372-89.6 66.824-143.827 104.79-143.827 37.978 0 78.441 54.257 104.813 143.904zM369.379 283.409c-40.249-8.598-75.835-21.415-108.994-38.312l2.495 1.154c45.075-42.461 101.258-73.625 163.72-88.677l2.483-0.505c-26.485 35.941-47.024 78.124-59.119 123.743l-0.586 2.598zM369.528 741.061c12.68 48.038 33.163 90.058 60.277 126.898l-0.722-1.028c-64.794-15.523-120.855-46.576-166.055-89.052l0.191 0.178c30.606-15.659 66.129-28.42 103.406-36.469l2.904-0.526zM407.348 733.436c31.523-5.299 67.84-8.328 104.865-8.328 36.88 0 73.058 3.005 108.303 8.783l-3.845-0.52c-26.376 89.362-66.762 143.431-104.671 143.431-37.901 0-78.276-54.043-104.651-143.366zM654.502 740.962c40.22 8.545 75.787 21.294 108.942 38.111l-2.511-1.156c-45.039 42.372-101.155 73.474-163.534 88.508l-2.482 0.505c26.411-35.839 46.906-77.893 58.998-123.372l0.587-2.597zM683.765 492.802c-0.834-61.427-7.933-120.732-20.686-177.905l1.080 5.766c47.055-10.097 88.723-25.83 127.121-46.8l-2.44 1.22c50.408 58.49 82.571 133.971 86.94 216.82l0.038 0.899z" />
    </Svg>
  );
}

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
              <GlobeIcon size={20} color={COLORS.black} />
              <Text style={styles.languageText}>EN-AU</Text>
              <ArrowDownIcon size={16} color={COLORS.black} />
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

            <Text style={styles.bottomText}>{'© 2026. All Rights Reserved.'}</Text>

            <Image
              source={require('../../assets/images/cards.svg')}
              style={{ width: 183, height: 25 }}
              resizeMode="contain"
            />

            <View style={styles.appDownload}>
              <Text style={styles.appSubtitle}>Download our App</Text>
              {/* <Text style={styles.appTitle}>Get Exclusive Discounts!</Text> */}
              <View style={styles.appBadges}>
                <TouchableOpacity onPress={() => open('https://apps.apple.com')} accessibilityRole="link">
                  <Image source={require('../../assets/images/appstore.png')} style={{ width: 135, height: 40 }} resizeMode="contain" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => open('https://play.google.com')} accessibilityRole="link">
                  <Image source={require('../../assets/images/playstore.png')} style={{ width: 135, height: 40 }} resizeMode="contain" />
                </TouchableOpacity>
              </View>
            </View>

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
