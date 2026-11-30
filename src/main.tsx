import { Capacitor } from "@capacitor/core";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// ثبت سرویس‌ورکر فقط برای نسخه وب (PWA).
// در اپلیکیشن اندروید (Capacitor) همه فایل‌ها داخل APK قرار دارند و بدون اینترنت
// بارگذاری می‌شوند؛ بنابراین سرویس‌ورکر لازم نیست و ثبت نمی‌شود.
if (!Capacitor.isNativePlatform() && "serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").catch(() => {
      /* در محیط‌های بدون سرویس‌ورکر بی‌صدا رد می‌شویم */
    });
  });
}
