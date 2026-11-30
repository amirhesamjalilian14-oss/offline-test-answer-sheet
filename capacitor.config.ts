import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.testanswersheet.app",
  appName: "پاسخ‌برگ تستی",
  webDir: "dist",
  android: {
    allowMixedContent: false,
    backgroundColor: "#FAFAF7",
    webContentsDebuggingEnabled: false,
  },
};

export default config;
