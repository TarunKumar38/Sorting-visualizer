import { useEffect, useState } from "react";
import { AlgorithmPicker, InputPanel, StatsPanel } from "./components/ControlsPanel";
import { Header } from "./components/Header";
import { InfoPanel, PseudocodePanel } from "./components/LearnPanels";
import { Kbd } from "./components/primitives";
import { RaceStage } from "./components/RaceStage";
import { ShortcutsDialog } from "./components/ShortcutsDialog";
import { SingleStage } from "./components/SingleStage";
import { Transport } from "./components/Transport";
import { useServices, useSnapshot } from "./services";
import { handleShortcut } from "./shortcuts";

export function App() {
  const services = useServices();
  const race = useSnapshot().config.mode === "race";
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (helpOpen) return;
      if (e.key === "?") {
        setHelpOpen(true);
        e.preventDefault();
      } else if (handleShortcut(services, e)) {
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [services, helpOpen]);

  return (
    <>
      <div className="backdrop" aria-hidden />
      <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-4 py-5 sm:px-6 lg:py-7">
        <Header onShowShortcuts={() => setHelpOpen(true)} />

        {/* Mobile order: stage, controls, learning panels. Desktop: controls in a right column. */}
        <main className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="flex min-w-0 flex-col gap-5">
            {race ? <RaceStage /> : <SingleStage />}
            <Transport />
          </div>
          <aside className="flex flex-col gap-5 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <AlgorithmPicker />
            <InputPanel />
            {!race && <StatsPanel />}
          </aside>
          {!race && (
            <div className="grid min-w-0 gap-5 lg:col-start-1 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
              <PseudocodePanel />
              <InfoPanel />
            </div>
          )}
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-muted">
          <span>
            Made by Tarun Kumar · the 2021 original lives in{" "}
            <code className="font-mono">legacy/</code>
          </span>
          <span className="flex items-center gap-1.5">
            Press <Kbd>?</Kbd> for keyboard shortcuts
          </span>
        </footer>
      </div>
      <ShortcutsDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
    </>
  );
}
