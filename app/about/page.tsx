import type { Metadata } from "next";
import AboutPage from "@/components/AboutPage";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "About — Nahin Bin Monir",
  description: "About Nahin Bin Monir, developer and CS student in Cyberjaya, Malaysia.",
};

export default function About() {
  return (
    <div id="page-top">
      <main>
        <AboutPage />
      </main>
      <Footer topHref="#page-top" />
    </div>
  );
}
