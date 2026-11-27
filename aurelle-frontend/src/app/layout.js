import {
  Inter,
  Manrope,
  Hind_Siliguri,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

import Script from "next/script";
import PageTracker from "@/components/Analytics/PageTracker";
import { CartDrawerProvider } from "@/context/CartDrawerContext";
import FloatingCart from "@/components/Cart/FloatingCart";
// import AiAssistantWidget from "@/components/AiAssistant/AiAssistantWidget";
// import WelcomeAudioPlayer from "@/components/AiAssistant/WelcomeAudioPlayer";
import PromotionalPopup from "@/components/Shared/PromotionalPopup";
import ThemeColorInjector from "@/components/Shared/ThemeColorInjector";
import ScrollToTop from "@/components/Shared/ScrollToTop";

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-NHMQHJNC";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://aurellejewellery.online";

export async function generateMetadata() {
  let faviconUrl = "/logo";
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const res = await fetch(`${apiUrl}/api/store-settings`, {
      next: { revalidate: 30 },
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.data?.favicon) {
        faviconUrl = data.data.favicon;
      }
    }
  } catch (e) {
    // fallback to /logo
  }

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: "Aurelle Jewellery | Elegance That Lasts — Fine Jewellery in Bangladesh",
      template: "%s | Aurelle Jewellery",
    },
    description:
      "Aurelle Jewellery is Bangladesh's premier destination for luxury gold-plated, pearl, bridal, and everyday statement jewellery with cash on delivery and nationwide shipping.",
    keywords: [
      "aurelle jewellery",
      "aurelle jewellery bd",
      "aurellejewellery.online",
      "gold plated jewellery bangladesh",
      "bridal jewellery dhaka",
      "earrings necklace bracelet bangladesh",
      "luxury jewellery online bd",
      "pearl jewellery bangladesh",
      "cash on delivery jewellery",
      "fast delivery bangladesh",
    ],
    authors: [{ name: "Aurelle Jewellery", url: SITE_URL }],
    creator: "Ahmed Siyan",
    publisher: "Aurelle Jewellery",
    alternates: {
      canonical: SITE_URL,
    },
    robots: {
      index: true,
      follow: true,
      nocache: false,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      type: "website",
      locale: "en_BD",
      url: SITE_URL,
      siteName: "Aurelle Jewellery",
      title: "Aurelle Jewellery | Elegance That Lasts",
      description:
        "Discover timeless gold-plated necklaces, earrings, rings, and handcrafted bridal jewellery with express nationwide delivery across Bangladesh.",
      images: [
        {
          url: "/logo",
          width: 1200,
          height: 630,
          alt: "Aurelle Jewellery - Elegance That Lasts",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Aurelle Jewellery | Elegance That Lasts",
      description:
        "Discover timeless gold-plated necklaces, earrings, rings, and handcrafted bridal jewellery with express nationwide delivery across Bangladesh.",
      images: ["/logo"],
    },
    icons: {
      icon: faviconUrl,
      shortcut: faviconUrl,
      apple: faviconUrl,
    },
  };
}

export default async function RootLayout({ children }) {
  let dynamicGtmId = GTM_ID;
  let dynamicPixelId = process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID || "";
  let dynamicTestEventCode = "";
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const res = await fetch(`${apiUrl}/api/store-settings`, {
      next: { revalidate: 30 },
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.data?.gtmId?.trim()) {
        dynamicGtmId = data.data.gtmId.trim();
      }
      if (data?.data?.pixelId?.trim()) {
        dynamicPixelId = data.data.pixelId.trim();
      }
      if (data?.data?.pixelTestEventCode?.trim()) {
        dynamicTestEventCode = data.data.pixelTestEventCode.trim();
      }
    }
  } catch (_) {}
  const organizationSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "Aurelle Jewellery | Elegance That Lasts",
        description:
          "Aurelle Jewellery is Bangladesh's premier destination for timeless gold-plated, pearl, bridal, and everyday statement jewellery.",
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Aurelle Jewellery",
        url: SITE_URL,
        logo: `${SITE_URL}/logo`,
        sameAs: ["https://www.facebook.com/aurelleofficial"],
      },
    ],
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${plusJakartaSans.variable} ${inter.variable} ${manrope.variable} ${hindSiliguri.variable} antialiased min-h-screen flex flex-col bg-white text-slate-800`}
      >
        <Script
          id="google-tag-manager"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${dynamicGtmId}');`,
          }}
        />
        <script
          id="ld-json"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${dynamicGtmId}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {/* Dynamic Meta Pixel - Configured via Admin Branding Settings */}
        {dynamicPixelId ? (
          <>
            <Script
              id="meta-pixel-dynamic"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${dynamicPixelId}');
window.__AURELLE_PIXEL_TEST_CODE__ = ${JSON.stringify(dynamicTestEventCode)};
${dynamicTestEventCode ? `fbq('track', 'PageView', {}, { test_event_code: ${JSON.stringify(dynamicTestEventCode)} });` : `fbq('track', 'PageView');`}`,
              }}
            />
            <noscript>
              <img
                height="1"
                width="1"
                style={{ display: "none" }}
                src={`https://www.facebook.com/tr?id=${dynamicPixelId}&ev=PageView&noscript=1`}
                alt=""
              />
            </noscript>
          </>
        ) : null}
        <PageTracker />
        <ThemeColorInjector />
        <CartDrawerProvider>
          {children}
          <FloatingCart />
          {/* <WelcomeAudioPlayer /> */}
          {/* <AiAssistantWidget /> */}
          <PromotionalPopup />
          <ScrollToTop />
        </CartDrawerProvider>
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
