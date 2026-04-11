import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import Chat from "@/components/Chat";

export default function Home() {
  return (
    <main className="flex flex-col h-screen overflow-hidden">
      <Hero />
      <Projects />
      <Chat />
    </main>
  );
}
