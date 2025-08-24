import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.nextn.app',
  appName: 'nextn',
  server: {
    url: 'https://astronum.fun', // Replace with your deployed URL
    cleartext: true
  }
};

export default config;
