
/**
 * Utility for browser-level system notifications
 */
export async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    console.warn('This browser does not support desktop notification');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
}

export function sendNotification(title: string, options?: NotificationOptions) {
  if (!('Notification' in window)) return;

  // Only show notifications if the document is not focused
  if (document.hasFocus()) return;

  if (Notification.permission === 'granted') {
    return new Notification(title, {
      icon: '/logo.png', // Fallback, update if there's a better one
      ...options
    });
  }
}
