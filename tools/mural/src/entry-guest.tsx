import { createRoot } from "react-dom/client";
import { GuestForm } from "@/components/guest/GuestForm";
import { boot } from "@/lib/constants";

function GuestPage() {
  const ev = boot();
  return (
    <main className="paper min-h-dvh px-4 pb-12 pt-10 sm:pt-16">
      <div className="mx-auto w-full max-w-md">
        <header className="animate-fade-in mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-gold/60 font-display text-2xl text-gold-dark">
            {ev.brideName.charAt(0)}
          </div>
          <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-gold-dark">Mural do Casamento</p>
          <h1 className="font-script mt-1 text-6xl leading-tight text-ink sm:text-7xl">{ev.brideName}</h1>
          <div className="gold-rule mx-auto mt-3 w-40" />
          <p className="font-display mx-auto mt-4 max-w-xs text-lg italic text-muted">{ev.intro}</p>
        </header>

        <GuestForm slug={ev.slug} brideName={ev.brideName} />

        <p className="mt-8 text-center text-xs text-muted/70">
          Feito com amor para a {ev.brideName} · <a href={ev.wallUrl} className="underline-offset-2 hover:underline">ver telão</a>
        </p>
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<GuestPage />);
