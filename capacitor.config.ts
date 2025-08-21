import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.nextn.app',
  appName: 'nextn',
  server: {
    url: 'https://your-deployed-app-url.com', // Replace with your deployed URL
    cleartext: true
  }
};

export default config;
