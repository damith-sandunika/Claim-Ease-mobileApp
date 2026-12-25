import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { notificationApi } from '../api';

export const ANDROID_CHANNEL_ID = 'claimease-alerts';

// Show real heads-up notification banner + sound even while app is open in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function setupPushNotifications() {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
        name: 'ClaimEase Claim Alerts',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#032b56',
        sound: 'default',
        enableVibrate: true,
        showBadge: true,
      });
    }

    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;
    if (existing !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      return { granted: false, token: null };
    }

    // Attempt to fetch Expo Push Token (works in EAS APK / Dev Builds; silently skipped in Expo Go if no projectId)
    let expoToken = null;
    if (Device.isDevice) {
      try {
        const projectId =
          Constants?.expoConfig?.extra?.eas?.projectId ||
          Constants?.easConfig?.projectId;
        const tokenResp = projectId
          ? await Notifications.getExpoPushTokenAsync({ projectId })
          : await Notifications.getExpoPushTokenAsync();
        expoToken = tokenResp?.data || null;
        if (expoToken) {
          await notificationApi.registerPushToken(expoToken).catch(() => {});
        }
      } catch {
        // Local system banners still work 100% in Expo Go & APK without remote token
      }
    }

    return { granted: true, token: expoToken };
  } catch {
    return { granted: false, token: null };
  }
}

export async function showLocalPushBanner({ title, body, claimId = null }) {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: title || 'ClaimEase Alert',
        body: body || 'You have a new claim update.',
        sound: 'default',
        data: claimId ? { claimId } : {},
      },
      trigger: null, // fire immediately
    });
  } catch {
    // ignore if permissions denied
  }
}

export function subscribeNotificationTap(onTap) {
  const sub = Notifications.addNotificationResponseReceivedListener((response) => {
    const claimId = response?.notification?.request?.content?.data?.claimId;
    if (onTap) onTap(claimId);
  });
  return () => sub.remove();
}
