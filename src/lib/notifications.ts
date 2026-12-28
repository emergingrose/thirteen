import * as Notifications from "expo-notifications";
import { deadline, type BurnMode, type Ritual } from "./ritual";

const CHANNEL = "burns";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

function planNotifications(ritual: Ritual, mode: BurnMode) {
  const last = ritual.times.length - 1;
  if (last < 0) return [];

  const finale = {
    title: "The twelfth intention has burned",
    body: "One intention is left, and it’s yours to carry. Open the app to read it.",
  };

  if (mode === "self") {
    return ritual.times.map((time, i) =>
      i === last
        ? { time, ...finale }
        : {
            time,
            title: "An intention has burned",
            body: `${last - i} left to burn.`,
          },
    );
  }

  return [
    ...ritual.times.map((time) => ({
      time,
      title: "An intention is ready to burn",
      body: "Open the app and hold it to burn it. Otherwise it burns automatically at midnight.",
    })),
    { time: deadline(ritual.times[last]), ...finale },
  ];
}

async function replaceScheduled(ritual: Ritual | null, mode: BurnMode) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!ritual) return;
  const now = Date.now();
  for (const { time, title, body } of planNotifications(ritual, mode)) {
    if (time <= now) continue;
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: time,
        channelId: CHANNEL,
      },
    });
  }
}

let queue = Promise.resolve();

/** Runs one at a time, so a quick second change can't interleave with the first. */
export function syncNotifications(ritual: Ritual | null, mode: BurnMode) {
  queue = queue
    .then(() => replaceScheduled(ritual, mode))
    .catch((error) => console.warn("Could not schedule notifications", error));
}

export async function notificationsAllowed() {
  return (await Notifications.getPermissionsAsync()).granted;
}

export async function askForNotifications() {
  // Android 13+ only shows the permission prompt once a channel exists.
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: "Burning intentions",
    importance: Notifications.AndroidImportance.DEFAULT,
  });
  return Notifications.requestPermissionsAsync();
}
