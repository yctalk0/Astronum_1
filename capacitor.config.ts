import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.nextn.app',
  appName: 'nextn',
  server: {
    url: 'http://10.0.2.2:9003', // For Android emulator: maps to host machine (Next dev server)
    cleartext: true
  }
};

export default config;
