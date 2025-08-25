"use client";

import { useEffect } from 'react';
import { AdMob, BannerAdOptions, BannerAdSize, BannerAdPosition } from '@capacitor-community/admob';

const AdMobBanner = () => {
  useEffect(() => {
    const showBanner = async () => {
      try {
       await AdMob.initialize({});
       const options: BannerAdOptions = {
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
