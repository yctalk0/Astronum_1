"use client";

import { useEffect } from 'react';
import { AdMob, BannerAdOptions, BannerAdSize, BannerAdPosition } from '@capacitor-community/admob';

const AdMobBanner = () => {
  useEffect(() => {
    const showBanner = async () => {
      try {
       await AdMob.initialize({});
       // BannerAdOptions type from the Capacitor plugin can be a namespace in some builds.
       // Use a looser local type here to avoid TS conflicts with the plugin typings.
       const options: any = {
         adId: 'ca-app-pub-5614674834657815/3159458565',
         adSize: BannerAdSize.ADAPTIVE_BANNER,
         position: BannerAdPosition.BOTTOM_CENTER,
         margin: 0,
         isTesting: false,
       };
       await AdMob.showBanner(options);
     } catch (e) {
       console.error('Error showing banner Ad', e);
     }
   };

    showBanner();
  }, []);

  return (
    <div className="w-full h-14 bg-card rounded-lg flex items-center justify-center border border-border">
      <p className="text-muted-foreground text-sm">Ad loading...</p>
    </div>
  );
};

export default AdMobBanner;
