
import React, { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';

const AdBanner: React.FC = () => {
  const { user } = useStore();
  const adContainerRef = useRef<HTMLDivElement>(null);
  const pushedRef = useRef(false);

  /**
   * IMPORTANT:
   * Replace 'ca-pub-XXXXXXXXXXXXXXXX' and 'XXXXXXXXXX' with your actual 
   * Google AdSense Client ID and Slot ID.
   */
  const ADSENSE_CLIENT_ID = "ca-pub-XXXXXXXXXXXXXXXX"; 
  const ADSENSE_SLOT_ID = "XXXXXXXXXX"; 

  useEffect(() => {
    // Only attempt to initialize if ads are enabled for the user
    if (!user.tier.hasAds) return;

    let timeoutId: number;

    const initializeAd = () => {
      // Prevent double-pushing the same ad slot
      if (pushedRef.current) return;

      const container = adContainerRef.current;
      
      // AdSense requires a non-zero width/height at push time for responsive ads
      if (container && container.offsetWidth > 0 && container.offsetHeight > 0) {
        try {
          // @ts-expect-error AdSense global
          (window.adsbygoogle = window.adsbygoogle || []).push({});
          pushedRef.current = true;
        } catch (e) {
          console.error("AdSense Error:", e);
        }
      } else {
        // Retry if layout hasn't settled yet
        timeoutId = window.setTimeout(initializeAd, 300);
      }
    };

    // Small initial delay to ensure DOM is ready and layout is calculated
    timeoutId = window.setTimeout(initializeAd, 200);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [user.tier.hasAds]);

  if (!user.tier.hasAds) return null;

  return (
    <section 
      ref={adContainerRef}
      className="shrink-0 bg-black z-40 h-[20vh] border-t border-slate-900 flex items-center justify-center overflow-hidden"
    >
      <ins
        className="adsbygoogle"
        style={{ 
          display: 'block', 
          width: '100%', 
          height: '100%',
          minHeight: '100px'
        }}
        data-ad-client={ADSENSE_CLIENT_ID}
        data-ad-slot={ADSENSE_SLOT_ID}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </section>
  );
};

export default AdBanner;
