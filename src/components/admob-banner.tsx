"use client";

import { useEffect } from 'react';
import { AdMob, BannerAdSize, BannerAdPosition } from '@capacitor-community/admob';
import { Capacitor } from '@capacitor/core';

const AdMobBanner = () => {
  useEffect(() => {
    let mounted = true;

    const showBanner = async () => {
      try {
        const platform = Capacitor.getPlatform();
        if (platform !== 'android' && platform !== 'ios') {
          // Only show ads on native platforms
          return;
        }

        await AdMob.initialize({});

        // Use a loose type to avoid TS conflicts with plugin typings in different builds
        const options: any = {
          adId: 'ca-app-pub-3940256099942544/6300978111', // Test Ad ID - replace with your real Ad Unit ID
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

    return () => {
      mounted = false;
      // attempt to hide banner when component unmounts
      (async () => {
        try {
          await AdMob.hideBanner();
        } catch (e) {
          // ignore errors during cleanup
        }
      })();
    };
  }, []);

  return null;
};

export default AdMobBanner;
