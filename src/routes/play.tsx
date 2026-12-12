import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { BriefingPanel } from "@/components/play/BriefingPanel";
import { ChatPanel } from "@/components/play/ChatPanel";
import { ControlsBar } from "@/components/play/ControlsBar";
import { EvidenceBoard } from "@/components/play/EvidenceBoard";
import { FamilyNight } from "@/components/play/FamilyNight";
import { SolutionGate } from "@/components/play/SolutionGate";
import { VictoryModal } from "@/components/play/VictoryModal";
import { getScenario } from "@/data/scenarios";
import { useDeducto } from "@/state/DeductoProvider";
import { createGame } from "@/state/gameLogic";

const description =
  "Play a live Deducto mystery: question the witness, spend Energy wisely, unlock clue cards and prove what really happened.";

export const Route = createFileRoute("/play")({
  head: () => ({
    meta: [
      { title: "Kid's Play Console — Deducto" },
      { name: "description", content: description },
      { property: "og:title", content: "Kid's Play Console — Deducto" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PlayConsole,
});

function PlayConsole() {
  const { state } = useDeducto();
  const [resultsOpen, setResultsOpen] = useState(false);
  const scenario = getScenario(state.activeScenarioId);
  const game = state.games[scenario.id] ?? createGame(scenario);

  return (
    <div data-skin={state.skin} className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6">
      <h1 className="sr-only">Kid's Play Console</h1>
      <ControlsBar />
      {state.mode === "family" && <FamilyNight />}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,21rem)_minmax(0,1fr)_minmax(0,19rem)]">
        <div className="flex flex-col gap-4">
          <BriefingPanel scenario={scenario} game={game} />
          <EvidenceBoard scenario={scenario} game={game} />
        </div>
        {/* Keyed by case so the draft question and the accusation form reset when the case changes or restarts. */}
        <ChatPanel key={`chat-${scenario.id}-${state.resetCount}`} scenario={scenario} game={game} skin={state.skin} />
        <div className="lg:col-span-2 xl:col-span-1">
          <SolutionGate
            key={`gate-${scenario.id}-${state.resetCount}`}
            scenario={scenario}
            game={game}
            onShowResults={() => setResultsOpen(true)}
          />
        </div>
      </div>

      <VictoryModal open={resultsOpen && game.solved} onOpenChange={setResultsOpen} scenario={scenario} game={game} />
    </div>
  );
}
