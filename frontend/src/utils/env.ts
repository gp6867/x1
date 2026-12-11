// Detects if the user is inside Facebook or Instagram's in-app browser
export const isInAppBrowser = (): boolean => {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || navigator.vendor || (window as any).opera;
  return /FBAN|FBAV|FB_IAB|Instagram|Messenger/i.test(ua);
};
