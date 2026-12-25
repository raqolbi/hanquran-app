/**
 * Bootstrap shell native Capacitor (StatusBar, Splash, Back).
 * No-op di web/PWA — docs/32 §3.4 / A2.
 */

import { App } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar } from '@capacitor/status-bar';

import {
  EXIT_CONFIRM_WINDOW_MS,
  resolveAndroidBackAction,
  shouldExitOnBack,
} from '@/lib/android-back';
import { dismissAppToast, showAppToast } from '@/lib/app-toast';
import { closeTopBackLayer } from '@/lib/back-layers';
import { getLocalePair } from '@/lib/locale-text';
import { attachNativeBackgroundAudioKeepAlive } from '@/lib/native-background-audio';
import { cancelCrossSurahNavigation } from '@/lib/murotal-pending-play';
import { isNativePlatform } from '@/lib/platform';
import { routes } from '@/lib/routes';
import { syncStatusBarIcons } from '@/lib/status-bar-style';
import {
  dismissOrphanPlaybackIfNeeded,
  isPlaybackPathname,
  stopPlaybackSession,
} from '@/lib/stop-playback-on-leave';



let backListenerAttached = false;
/** Waktu Back pertama di Beranda (Back 2× untuk keluar). */
let lastHomeBackAt: number | null = null;

function pressBackAgainText(): string {
  const pair = getLocalePair('common', 'pressBackAgain');
  return document.documentElement.getAttribute('data-app-locale') === 'en' ? pair.en : pair.id;
}

async function applyStatusBar(): Promise<void> {
  // Warna & ikon TIDAK diset di sini: tiap pindah halaman di APK memuat ulang halaman,
  // dan warna awal hijau membuat status bar berkedip hijau sebelum
  // syncStatusBarIcons memasang warna halaman (uji nova 5T).
  // Warna status bar tetap dari halaman sebelumnya / tema splash sampai sync.
  try {
    await StatusBar.setOverlaysWebView({ overlay: false });
  } catch {
    // ignore
  }
}

async function hideSplash(): Promise<void> {
  try {
    await SplashScreen.hide({ fadeOutDuration: 250 });
  } catch {
    // ignore
  }
}

function attachBackButton(): void {
  if (backListenerAttached) return;
  backListenerAttached = true;

  void App.addListener('backButton', ({ canGoBack }) => {
    // Dialog/drawer/menu terbuka: Back menutupnya dulu, halaman tidak berpindah.
    if (closeTopBackLayer()) return;

    // Di APK, `canGoBack` native selalu false (navigasi .html static export),
    // padahal riwayat WebView ada, sehingga Back selalu ke Beranda. Navigation
    // API (Chrome 102+) melihat riwayat yang sebenarnya.
    const nav = (window as Window & { navigation?: { canGoBack?: boolean } }).navigation;
    const action = resolveAndroidBackAction({
      pathname: window.location.pathname,
      canGoBack: canGoBack || nav?.canGoBack === true,
    });

    switch (action) {
      case 'history_back':
        // Hard/history back dari surat|fokus: hentikan sesi sebelum halaman hilang.
        if (isPlaybackPathname(window.location.pathname)) {
          cancelCrossSurahNavigation();
          stopPlaybackSession();
        }
        window.history.back();
        break;
      case 'go_home':
        cancelCrossSurahNavigation();
        stopPlaybackSession();
        window.location.assign(routes.home());
        break;
      case 'exit_app': {
        const now = Date.now();
        if (shouldExitOnBack(lastHomeBackAt, now)) {
          lastHomeBackAt = null;
          dismissAppToast();
          void App.exitApp();
        } else {
          lastHomeBackAt = now;
          showAppToast(pressBackAgainText(), EXIT_CONFIRM_WINDOW_MS);
        }
        break;
      }
      default:
        break;
    }
  });
}

/** Panggil sekali setelah app siap (client). */
export async function initNativeShell(): Promise<void> {
  if (!isNativePlatform()) {
    return;
  }

  // Hard nav ke Beranda/settings meninggalkan notifikasi FGS yatim — bersihkan.
  dismissOrphanPlaybackIfNeeded();

  await applyStatusBar();
  await syncStatusBarIcons(window.location.pathname);
  attachBackButton();
  attachNativeBackgroundAudioKeepAlive();
  await hideSplash();
}
