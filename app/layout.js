import { Onest } from "next/font/google";

// Global styles load first so modules can override them
import "@/styles/main.scss";

// Components
import Shell from "@/components/Shell";

const sans = Onest({ subsets: ["latin", "latin-ext"], variable: "--font-sans" });

export const metadata = {
  title: "Storebeat",
  description: "Ratings, reviews and releases of your apps on the App Store and Google Play",
  robots: { index: false, follow: false },
};

const RootLayout = ({ children }) => (
  <html lang="en" className={sans.variable}>
    <body>
      <Shell>{children}</Shell>
    </body>
  </html>
);

export default RootLayout;
