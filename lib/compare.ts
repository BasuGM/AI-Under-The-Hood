export type RouteName = "Express" | "Local" | "Detour";

export type CompareInput = {
  roadClosed: boolean;
  allowRoadCheck: boolean;
  constraintAwareEngine: boolean;
};

export type ColumnResult = {
  title: string;
  request: string;
  seesClosure: boolean;
  roadStatus: string;
  permission: string;
  tool: string | null;
  observation: string | null;
  proposal: RouteName;
  revised: RouteName | null;
  explanation: string;
};

export type CompareResult = {
  request: string;
  isolated: ColumnResult;
  harness: ColumnResult;
};

const DESTINATION_REQUEST = "Drive to Bengaluru";
const CONSTRAINT_REQUEST = "Avoid tolls and arrive by 16:30";

export function compareSystems(input: CompareInput): CompareResult {
  const request = input.constraintAwareEngine ? CONSTRAINT_REQUEST : DESTINATION_REQUEST;
  const isolatedProposal: RouteName = input.constraintAwareEngine ? "Local" : "Express";

  const isolated: ColumnResult = {
    title: "Model alone",
    request,
    seesClosure: false,
    roadStatus: "Road status unknown",
    permission: "No tool permission is in play. The model only sees the supplied timetable.",
    tool: null,
    observation: null,
    proposal: isolatedProposal,
    revised: null,
    explanation: input.constraintAwareEngine
      ? "This engine can apply two supplied constraints and proposes Local from the timetable. It still cannot see whether a road is closed."
      : "This engine proposes the fastest supplied route, Express. It cannot check the road, so a closure stays hidden.",
  };

  if (!input.allowRoadCheck) {
    return {
      request,
      isolated,
      harness: {
        title: "Model with harness",
        request,
        seesClosure: false,
        roadStatus: "Road status unknown",
        permission: "Permission denied. The harness refused the road-check tool.",
        tool: "Road check requested, then blocked.",
        observation: null,
        proposal: isolatedProposal,
        revised: null,
        explanation:
          "The harness can run tools, but this session does not allow a road check. It keeps the timetable proposal and does not invent a closure.",
      },
    };
  }

  if (!input.roadClosed) {
    return {
      request,
      isolated,
      harness: {
        title: "Model with harness",
        request,
        seesClosure: false,
        roadStatus: "Express is open",
        permission: "Permission granted for a simulated road check.",
        tool: "Checked the simulated road service.",
        observation: "Express is open.",
        proposal: isolatedProposal,
        revised: isolatedProposal,
        explanation: input.constraintAwareEngine
          ? "The harness checked the road, found Express open, and still kept Local because the request avoids tolls and needs arrival by 16:30."
          : "The harness checked the road, found Express open, and kept the fastest route.",
      },
    };
  }

  if (input.constraintAwareEngine) {
    return {
      request,
      isolated,
      harness: {
        title: "Model with harness",
        request,
        seesClosure: true,
        roadStatus: "Express is closed",
        permission: "Permission granted for a simulated road check.",
        tool: "Checked the simulated road service.",
        observation: "Express is closed. Local remains open.",
        proposal: "Local",
        revised: "Local",
        explanation:
          "The isolated model never saw the closure. The harness checked, learned that Express is closed, and kept Local because it already satisfied the two constraints.",
      },
    };
  }

  return {
    request,
    isolated,
    harness: {
      title: "Model with harness",
      request,
      seesClosure: true,
      roadStatus: "Express is closed",
      permission: "Permission granted for a simulated road check.",
      tool: "Checked the simulated road service.",
      observation: "Express is closed.",
      proposal: "Express",
      revised: "Local",
      explanation:
        "The harness checked the road, received the closure, and revised the proposal from Express to Local. The isolated model still shows Express because it never received that observation.",
    },
  };
}
