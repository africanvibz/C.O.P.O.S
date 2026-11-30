import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "ke.co.counter.offlinepos",
  appName: "Counter Offline POS",
  webDir: "dist",
  server: {
    androidScheme: "https"
  }
};

export default config;
