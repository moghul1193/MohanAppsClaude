import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import BottomNav from "@/components/BottomNav";
import ServiceWorkerRegistrar from "@/components/ServiceWorkerRegistrar";
import ToastHost from "@/components/Toast";
import InstallPrompt from "@/components/InstallPrompt";

export const metadata: Metadata = {
  title: "MyGym",
  description: "Personal gym, diet, and journal tracker.",
  manifest: "/manifest.json",
  applicationName: "MyGym",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "MyGym"
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" }
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }]
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#0a0a0b"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-dvh bg-bg text-ink font-sans antialiased">
        <AppProvider>
          <ServiceWorkerRegistrar />
          <main className="mx-auto max-w-md min-h-dvh pb-24 safe-pl safe-pr">
            {children}
          </main>
          <BottomNav />
          <ToastHost />
          <InstallPrompt />
        </AppProvider>
      </body>
    </html>
  );
}
