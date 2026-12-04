import { useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Maximize2, X, ZoomIn, ZoomOut } from "lucide-react";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useLanguage } from "@/i18n/useLanguage.js";

export default function HomeScreenshot({ title, image, alt, width, height }) {
  const { t } = useLanguage();
  const [zoomed, setZoomed] = useState(false);
  const closeRef = useRef(null);
  const ZoomIcon = zoomed ? ZoomOut : ZoomIn;
  const zoomLabel = t(zoomed ? "home.screenshot.zoomOut" : "home.screenshot.zoomIn");
  const closeLabel = t("home.screenshot.close");

  return (
    <Dialog.Root onOpenChange={(open) => { if (!open) setZoomed(false); }}>
      <Dialog.Trigger className="home-screenshot" aria-label={t("home.screenshot.open", { title })}>
        <img src={image} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
        <span className="home-screenshot__expand" aria-hidden="true"><Maximize2 size={15} /></span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="home-lightbox__backdrop" />
        <Dialog.Popup
          className="home-lightbox"
          initialFocus={closeRef}
          style={{ "--screenshot-width": `${width}px`, "--screenshot-ratio": width / height }}
        >
          <Dialog.Title className="sr-only">{t("home.screenshot.dialog", { title })}</Dialog.Title>
          <div className="home-lightbox__toolbar">
            <LanguageToggle />
            <button type="button" onClick={() => setZoomed(!zoomed)} aria-label={zoomLabel} title={zoomLabel}>
              <ZoomIcon size={20} aria-hidden="true" />
            </button>
            <Dialog.Close ref={closeRef} aria-label={closeLabel} title={closeLabel}>
              <X size={22} aria-hidden="true" />
            </Dialog.Close>
          </div>
          <div
            className="home-lightbox__image"
            data-zoomed={zoomed}
            tabIndex={zoomed ? 0 : undefined}
            role={zoomed ? "region" : undefined}
            aria-label={zoomed ? t("home.screenshot.pan") : undefined}
          >
            <img src={image} alt={alt} width={width} height={height} decoding="async" />
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
