import { readContent } from "@/lib/content";
import { isAdmin } from "@/lib/auth";
import { EditProvider } from "@/components/Edit";
import Nav from "@/components/Nav";
import Journey from "@/components/Journey";
import Principles from "@/components/Principles";
import Clients from "@/components/Clients";
import PlaneCursor from "@/components/PlaneCursor";
import CommandPalette from "@/components/CommandPalette";
import Motion from "@/components/Motion";
import AdminBar from "@/components/AdminBar";
import { About, Capabilities, Company, Contact, Experience, Hero, Stats } from "@/components/Sections";

export default async function Home() {
  const [content, editing] = await Promise.all([readContent(), isAdmin()]);
  return (
    <EditProvider initial={content} editing={editing}>
      <div className="ambient" />
      <Nav />
      <main id="top">
        <Hero c={content} />
        <Stats c={content} />
        <About c={content} />
        <Company c={content} />
        <Clients />
        <Journey />
        <Experience c={content} />
        <Principles />
        <Capabilities c={content} />
        <Contact c={content} />
      </main>
      <CommandPalette />
      <PlaneCursor />
      <Motion />
      {editing && <AdminBar />}
    </EditProvider>
  );
}
