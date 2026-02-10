import type { Metadata, Viewport } from "next";
import { Dancing_Script, Courier_Prime, Kalam, Caveat, Indie_Flower, Shadows_Into_Light, Permanent_Marker, Gochi_Hand, Nanum_Pen_Script } from "next/font/google";
import "./globals.css";

const dancingScript = Dancing_Script({ 
  subsets: ["latin"], 
  weight: ["400", "600", "700"],
  variable: "--font-dancing-script",
});

const courierPrime = Courier_Prime({ 
  subsets: ["latin"], 
  weight: ["400", "700"],
  variable: "--font-courier-prime",
});

const kalam = Kalam({ 
  subsets: ["latin"], 
  weight: ["400", "700"],
  variable: "--font-kalam",
});

const caveat = Caveat({ 
  subsets: ["latin"], 
  weight: ["400", "600", "700"],
  variable: "--font-caveat",
});

const indieFlower = Indie_Flower({ 
  subsets: ["latin"], 
  weight: ["400"],
  variable: "--font-indie-flower",
});

const shadowsIntoLight = Shadows_Into_Light({ 
  subsets: ["latin"], 
  weight: ["400"],
  variable: "--font-shadows-into-light",
});

const permanentMarker = Permanent_Marker({ 
  subsets: ["latin"], 
  weight: ["400"],
  variable: "--font-permanent-marker",
});

const gochiHand = Gochi_Hand({ 
  subsets: ["latin"], 
  weight: ["400"],
  variable: "--font-gochi-hand",
});

const nanumPenScript = Nanum_Pen_Script({ 
  subsets: ["latin"], 
  weight: ["400"],
  variable: "--font-nanum-pen-script",
});

export const metadata: Metadata = {
  title: "Birthday Card for Leo-Romain",
  description: "A special birthday card",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${dancingScript.variable} ${courierPrime.variable} ${kalam.variable} ${caveat.variable} ${indieFlower.variable} ${shadowsIntoLight.variable} ${permanentMarker.variable} ${gochiHand.variable} ${nanumPenScript.variable}`}>
        {children}
      </body>
    </html>
  );
}
