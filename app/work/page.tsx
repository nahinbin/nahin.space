import type { Metadata } from "next";
import Nav from "@/components/Nav";
import WorkIndex from "@/components/WorkIndex";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Work — Nahin Bin Monir",
  description: "Every project by Nahin Bin Monir, developer and CS student.",
};

export default function WorkPage() {
  return (
    <div id="page-top">
      <Nav href="/" />
      <main>
        <WorkIndex />
      </main>
      <Footer topHref="#page-top" />
    </div>
  );
}
