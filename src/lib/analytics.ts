import mixpanel from 'mixpanel-browser';

const MIXPANEL_TOKEN = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN;

if (MIXPANEL_TOKEN) {
  mixpanel.init(MIXPANEL_TOKEN, {
    debug: process.env.NODE_ENV === 'development',
    track_pageview: true,
    persistence: 'localStorage',
  });
}

const PII_KEYS = ['email', 'phone', 'password', 'token', 'secret', 'credit_card'];

function stripPII(properties: Record<string, unknown>): Record<string, unknown> {
  const safeProperties: Record<string, unknown> = {};
  for (const key in properties) {
    if (PII_KEYS.some((pii) => key.toLowerCase().includes(pii))) {
      safeProperties[key] = '[REDACTED]';
    } else if (typeof properties[key] === 'object' && properties[key] !== null) {
      safeProperties[key] = stripPII(properties[key] as Record<string, unknown>);
    } else {
      safeProperties[key] = properties[key];
    }
  }
  return safeProperties;
}

export const analytics = {
  track: (name: string, properties: Record<string, unknown> = {}) => {
    if (!MIXPANEL_TOKEN) return;
    const safeProps = stripPII(properties);
    mixpanel.track(name, safeProps);
  },
  identify: (id: string) => {
    if (!MIXPANEL_TOKEN) return;
    mixpanel.identify(id);
  },
  reset: () => {
    if (!MIXPANEL_TOKEN) return;
    mixpanel.reset();
  },
};
