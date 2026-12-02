import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.merlinflow.schoolerp",
  appName: "MERLINFLOW School ERP",
  webDir: "dist/client",
  server: {
    androidScheme: "https",
  },
  android: {
    allowMixedContent: false,
    backgroundColor: "#0B2A6B",
  },
  plugins: {
    StatusBar: {
      style: "DARK",
      backgroundColor: "#0B2A6B",
    },
    SplashScreen: {
      launchShowDuration: 1500,
      backgroundColor: "#0B2A6B",
      showSpinner: false,
    },
  },
};

export default config;