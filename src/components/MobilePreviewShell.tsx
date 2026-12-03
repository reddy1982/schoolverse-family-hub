import { useEffect, useRef, useState, type ReactNode } from "react";
import { Monitor, RotateCcw, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";

type PreviewMode = "android" | "phone" | "desktop";

const PREVIEW_STORAGE_KEY = "merlinflow_viewport_mode";
const IFRAME_NAME = "merlinflow-apk-frame";
const FRAME_PARAM = "apkFrame";
const BEZEL_BORDER_PX = 10;

const DEVICE_SPECS: Record<
  Exclude<PreviewMode, "desktop">,
  { label: string; width: number; height: number }
> = {
  android: { label: "Android (360×800)", width: 360, height: 800 },
  phone: { label: "Phone (390×844)", width: 390, height: 844 },
};

function isNativeCapacitorRuntime(): boolean {
  const cap = (window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return Boolean(cap?.isNativePlatform?.());
}

function isInsideApkPreviewFrame(): boolean {
  if (window.name === IFRAME_NAME) return true;
  return new URLSearchParams(window.location.search).get(FRAME_PARAM) === "1";
}

function buildIframeUrl(href: string): string {
  const url = new URL(href, window.location.origin);
  url.searchParams.set(FRAME_PARAM, "1");
  return `${url.pathname}${url.search}${url.hash}`;
}

function stripIframeParam(href: string): string {
  const url = new URL(href, window.location.origin);
  url.searchParams.delete(FRAME_PARAM);
  return `${url.pathname}${url.search}${url.hash}`;
}

export function MobilePreviewShell({ children }: { children: ReactNode }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [mounted, setMounted] = useState(false);
  const [skipEmulator, setSkipEmulator] = useState(false);
  const [isDesktopHost, setIsDesktopHost] = useState(false);
  const [viewportSize, setViewportSize] = useState({ width: 1280, height: 800 });
  const [mode, setMode] = useState<PreviewMode>("android");
  const [iframeSrc, setIframeSrc] = useState(`/?${FRAME_PARAM}=1`);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    const insideFrame = isInsideApkPreviewFrame();
    const nativeApp = isNativeCapacitorRuntime();
    setSkipEmulator(insideFrame || nativeApp);

    const saved = window.localStorage.getItem(PREVIEW_STORAGE_KEY);
    if (saved === "android" || saved === "phone" || saved === "desktop") {
      setMode(saved);
    }

    setIframeSrc(buildIframeUrl(window.location.href));

    const mql = window.matchMedia("(min-width: 768px)");
    const syncViewport = () => {
      setIsDesktopHost(mql.matches);
      setViewportSize({ width: window.innerWidth, height: window.innerHeight });
    };
    syncViewport();
    mql.addEventListener("change", syncViewport);
    window.addEventListener("resize", syncViewport);
    setMounted(true);

    return () => {
      mql.removeEventListener("change", syncViewport);
      window.removeEventListener("resize", syncViewport);
    };
  }, []);

  const handleModeChange = (nextMode: PreviewMode) => {
    let targetPath = stripIframeParam(window.location.href);
    try {
      const win = iframeRef.current?.contentWindow;
      if (win && win.location.origin === window.location.origin) {
        targetPath = stripIframeParam(win.location.href);
      }
    } catch {
      // Ignore cross-origin access errors
    }

    window.localStorage.setItem(PREVIEW_STORAGE_KEY, nextMode);

    if (nextMode === "desktop" && mode !== "desktop") {
      window.location.assign(targetPath || "/");
      return;
    }

    if (nextMode !== "desktop" && mode === "desktop") {
      setIframeSrc(buildIframeUrl(window.location.href));
    }

    setMode(nextMode);
  };

  const handleReloadFrame = () => {
    try {
      const win = iframeRef.current?.contentWindow;
      if (win && win.location.origin === window.location.origin) {
        setIframeSrc(buildIframeUrl(win.location.href));
      }
    } catch {
      // Ignore cross-origin access errors
    }
    setReloadNonce((n) => n + 1);
  };

  const showMobileEmulator = mounted && !skipEmulator && isDesktopHost && mode !== "desktop";

  if (!showMobileEmulator) {
    return (
      <>
        {children}
        {mounted && !skipEmulator && isDesktopHost && mode === "desktop" && (
          <button
            type="button"
            onClick={() => handleModeChange("android")}
            className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-lg ring-2 ring-brand-gold/70 transition-transform hover:scale-[1.03]"
          >
            <Smartphone className="h-4 w-4" />
            Switch to Mobile APK View
          </button>
        )}
      </>
    );
  }

  const device = DEVICE_SPECS[mode];
  const outerWidth = device.width + BEZEL_BORDER_PX * 2;
  const outerHeight = device.height + BEZEL_BORDER_PX * 2;
  const availableHeight = Math.max(320, viewportSize.height - 84);
  const availableWidth = Math.max(280, viewportSize.width - 32);
  const scale = Math.min(1, availableHeight / outerHeight, availableWidth / outerWidth);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-slate-950 text-slate-100">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/95 px-4 py-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-1 text-xs font-bold text-amber-300">
            <Smartphone className="h-3.5 w-3.5" />
            Mobile APK View
          </span>
          <span className="hidden text-xs text-slate-400 sm:inline">
            Capacitor Play Store Viewport
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["android", "phone"] as const).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => handleModeChange(preset)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                mode === preset
                  ? "bg-amber-400 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700",
              )}
            >
              {DEVICE_SPECS[preset].label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleModeChange("desktop")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:bg-slate-700"
          >
            <Monitor className="h-3.5 w-3.5" />
            Desktop Web
          </button>
          <button
            type="button"
            onClick={handleReloadFrame}
            aria-label="Reload mobile preview"
            title="Reload mobile preview"
            className="inline-flex items-center justify-center rounded-lg bg-slate-800 p-1.5 text-slate-300 transition-colors hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center overflow-hidden p-3">
        <div
          className="relative shrink-0"
          style={{
            width: `${Math.round(outerWidth * scale)}px`,
            height: `${Math.round(outerHeight * scale)}px`,
          }}
        >
          <div
            className="origin-top-left overflow-hidden rounded-[36px] border-[10px] border-slate-800 bg-background shadow-2xl ring-1 ring-white/10"
            style={{
              width: `${outerWidth}px`,
              height: `${outerHeight}px`,
              transform: `scale(${scale})`,
            }}
          >
            <iframe
              key={reloadNonce}
              name={IFRAME_NAME}
              ref={iframeRef}
              src={iframeSrc}
              title={`MERLINFLOW ${device.label}`}
              className="h-full w-full border-0 bg-background"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
