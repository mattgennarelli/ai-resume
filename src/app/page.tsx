import Hero from "@/components/Hero";
import Chat from "@/components/Chat";

export default function Home() {
  return (
    <main className="flex flex-col h-screen overflow-hidden">
      <Hero />
      <Chat />
    </main>
  );
}
