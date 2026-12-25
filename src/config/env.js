import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra || {};

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  extra.apiBaseUrl ||
  'https://claimease-rg-ggb0c8fwapfhf3bs.centralindia-01.azurewebsites.net/api/v1';

export const WEB_BASE_URL =
  process.env.EXPO_PUBLIC_WEB_URL ||
  extra.webBaseUrl ||
  'https://claim.dsrzone.com';

export const GOOGLE_CLIENT_ID = (process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || extra.googleClientId || '').trim();
export const GOOGLE_ANDROID_CLIENT_ID = (
  process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || extra.googleAndroidClientId || ''
).trim();
export const GOOGLE_IOS_CLIENT_ID = (
  process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || extra.googleIosClientId || ''
).trim();

export const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1\/?$/, '');

export function resolveFileUrl(url) {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
}
