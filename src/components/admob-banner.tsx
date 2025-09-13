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
         adId: 'ca-app-pub-3940256099942544/6300978111', // Test Ad ID
         adSize: BannerAdSize.ADAPTIVE_BANNER,
         position: BannerAdPosition.BOTTOM_CENTER,
         margin: 0,
         isTesting: true,
       };
       await AdMob.showBanner(options);
     } catch (e) {
       console.error('Error showing banner Ad', e);
     }
   };

    showBanner();
  }, []);

  return null; 
};

export default AdMobBanner;
