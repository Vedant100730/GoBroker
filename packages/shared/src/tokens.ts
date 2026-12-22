export const designTokens = {
  color: {
    primary: '#155EEF',
    secondary: '#12B886',
    navy: '#102A56',
    background: '#F3F5F9',
    surface: '#FFFFFF',
    text: '#101828',
    muted: '#667085',
    border: '#D0D5DD',
    divider: '#EAECF0',
    warning: '#F79009',
    purple: '#7A5AF8',
    danger: '#F04438',
  },
  font: { family: 'Inter', weights: [400, 500, 600, 700] as const },
  radius: { control: 8, card: 14, auth: 20 },
  height: { control: 48, header: 72 },
  shadow: {
    auth: '0 16px 40px rgba(16,42,86,.14)',
    dashboard: '0 6px 20px rgba(16,42,86,.07)',
  },
  fontSize: {
    hero: 52,
    pageTitle: 28,
    authTitle: 26,
    section: 17,
    body: 14,
    label: 13,
    caption: 12,
  },
} as const;

export const heroClaims = [
  {
    title: 'Zero Brokerage',
    description: 'Deal directly with owners',
    icon: 'indian-rupee',
  },
  {
    title: 'Verified Listings',
    description: 'Genuine & trusted properties',
    icon: 'shield-check',
  },
  {
    title: 'Faster & Easier',
    description: 'Search, connect and move in faster',
    icon: 'zap',
  },
] as const;
