export const SELECTORS = ["Input", "Prompt", "Model", "Harness", "Tools"] as const;

export type SelectorId = (typeof SELECTORS)[number];

export type PartId =
  | SelectorId
  | "Body"
  | "Context"
  | "Wheels"
  | "FrontNear"
  | "FrontFar"
  | "RearNear"
  | "RearFar";

export const HIDDEN_WHEN_CLOSED: ReadonlySet<string> = new Set([
  "Input",
  "Prompt",
  "Model",
  "Tools",
]);

export const PART_COPY: Record<
  SelectorId | "Body" | "Context" | "Wheels",
  { title: string; body: string; action: string }
> = {
  Input: {
    title: "Input",
    body: "The trip details you supply, such as starting point and departure time. The lime pack is a visual container for that data, not a literal fuel tank.",
    action: "Highlight the data pack.",
  },
  Prompt: {
    title: "Prompt",
    body: "Your instruction, such as “Take me to Bengaluru and avoid tolls.” A prompt is part of the model’s input. The control unit stands for that instruction as the system receives it.",
    action: "Show the actual instruction on the control unit.",
  },
  Model: {
    title: "Engine · Model",
    body: "The engine represents the learned ability to interpret the request and propose an answer or a tool call. The same engine can sit in a chat window or inside a coding agent.",
    action: "Focus the engine.",
  },
  Harness: {
    title: "Chassis · Harness",
    body: "The chassis represents the software around the model. It provides context, checks permissions, runs tools and returns results. The model proposes; the harness decides what is allowed to happen next.",
    action: "Illuminate the connections.",
  },
  Tools: {
    title: "Sensors · Tools",
    body: "Sensors stand for capabilities such as checking a road closure. A tool returns an observation. The model can then revise its proposal using that new information.",
    action: "Show a sample observation returning to the model.",
  },
  Body: {
    title: "Body",
    body: "The body is the outer shell. Opening it reveals the engine, data pack, control unit and sensors. Closing the shell hides those internals again.",
    action: "Open or close the shell.",
  },
  Context: {
    title: "Windshield · Context",
    body: "The windshield stands for context: the information visible to the model in this call. A wider view can show more documents. It does not guarantee that every detail will be used.",
    action: "Open the context explanation.",
  },
  Wheels: {
    title: "Wheels · Execution",
    body: "Wheels carry the chassis. In this analogy they stand for actually carrying out a trip after the harness has accepted a route. A proposed route is still only an output.",
    action: "Return to the harness explanation.",
  },
};

export function isWheel(part: string): boolean {
  return (
    part === "Wheels" ||
    part === "FrontNear" ||
    part === "FrontFar" ||
    part === "RearNear" ||
    part === "RearFar"
  );
}

export function selectorForPart(part: string | null): SelectorId | null {
  if (!part) return null;
  if (part === "Input" || part === "Prompt" || part === "Model" || part === "Harness" || part === "Tools") {
    return part;
  }
  if (part === "Context") return null;
  if (isWheel(part) || part === "Harness") return "Harness";
  return null;
}

export function captionKey(part: string | null): keyof typeof PART_COPY | null {
  if (!part) return null;
  if (part in PART_COPY) return part as keyof typeof PART_COPY;
  if (isWheel(part)) return "Wheels";
  return null;
}
