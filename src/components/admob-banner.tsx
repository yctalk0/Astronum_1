"use client";

import { useEffect } from 'react';
import { AdMob, type BannerAdOptions, BannerAdSize, BannerAdPosition } from '@capacitor-community/admob';

interface AdMobBannerProps {
  adId: string;
}

const AdMobBanner = ({ adId }: AdMobBannerProps) => {
  useEffect(() => {
    const showBanner = async () => {
      try {
       await AdMob.initialize({});
       const options: BannerAdOptions = {
         adId: adId,
         adSize: BannerAdSize.ADAPTIVE_BANNER,
         position: BannerAdPosition.BOTTOM_CENTER,
         margin: 0,
         isTesting: false, // Set to false for production ads
       };
       await AdMob.showBanner(options);
     } catch (e) {
       console.error('Error showing banner Ad', e);
     }
   };

    showBanner();

    // Hide banner on component unmount
    return () => {
        AdMob.hideBanner().catch(e => console.error("Error hiding banner", e));
    }
  }, [adId]);

  return (
    <div className="w-full h-14 bg-card rounded-lg flex items-center justify-center border border-border">
      <p className="text-muted-foreground text-sm">Ad loading...</p>
    </div>
  );
};

export default AdMobBanner;
