import Hero from "@/components/Hero";

export default function Home() {
  return (
    <main>
      <Hero />

      {/* Built in step 4 */}
      <section id="work" className="shell min-h-svh border-t border-line pt-32">
        <h2 className="label text-muted">Work</h2>
      </section>

      {/* Built in step 5 */}
      <section id="contact" className="shell min-h-svh border-t border-line pt-32">
        <h2 className="label text-muted">Contact</h2>
      </section>
    </main>
  );
}
