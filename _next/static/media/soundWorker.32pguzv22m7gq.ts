import { targetLufs } from "@/ui/entities/sound/lib/cueLoudness";
import { mastered } from "@/ui/entities/sound/lib/mastering";
import { seededRandom } from "@/ui/entities/sound/lib/randomStream";
import type { Recording, RecordingName } from "@/ui/entities/sound/lib/recordings";
import type { SoundCue } from "@/ui/entities/sound/lib/soundCues";
import { soundMix, type TakeMemory } from "@/ui/entities/sound/lib/soundMix";
import { layCue } from "@/ui/entities/sound/lib/soundRecipes";
import { buffersOf, workOrder, type WorkResult } from "@/ui/entities/sound/model/soundWork";

/** Поток видит не окно, а свою область: из неё нужны только приём и ответ. */
type WorkerScope = {
  addEventListener: (type: "message", listener: (event: MessageEvent<unknown>) => void) => void;
  postMessage: (message: WorkResult, options: { transfer: Transferable[] }) => void;
};

const scope: WorkerScope = self;

const recordings = new Map<RecordingName, Recording>();
const taken: TakeMemory = new Map();
let sampleRate = 0;

function reply(result: WorkResult, channels: readonly Float32Array[]): void {
  scope.postMessage(result, { transfer: buffersOf(channels) });
}

function freshSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0] ?? 0;
}

/** Слои одного звука: рецепт кладёт куски, громкость назначает его ступень на лестнице. */
function lay(job: number, cue: SoundCue): void {
  const random = seededRandom(freshSeed());
  const mix = soundMix(recordings, sampleRate, random, taken);
  layCue(mix, cue);
  const layered = mix.layered();
  const sends = [...layered.sends].map(([room, channels]) => ({ room, channels }));
  reply({ kind: "laid", job, dry: layered.dry, sends, lufs: targetLufs(cue, random) }, [
    ...layered.dry,
    ...sends.flatMap(({ channels }) => channels),
  ]);
}

scope.addEventListener("message", (event) => {
  const order = workOrder.parse(event.data);
  switch (order.kind) {
    case "recordings":
      sampleRate = order.sampleRate;
      for (const { name, samples } of order.recordings)
        recordings.set(name, { sampleRate, samples });
      return;
    case "lay":
      lay(order.job, order.cue);
      return;
    case "master": {
      const channels = mastered(order.mixed, sampleRate, order.lufs);
      reply({ kind: "mastered", job: order.job, channels }, channels);
    }
  }
});
