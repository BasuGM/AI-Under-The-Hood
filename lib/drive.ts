export type RouteId = "express" | "local" | "detour";

export type DriveScenario = "somewhere" | "bengaluru" | "constraints";

export type Closures = {
  express: boolean;
  local: boolean;
  detour: boolean;
};

export type RouteInfo = {
  id: RouteId;
  name: string;
  hours: number;
  toll: boolean;
  arrival: string;
};

export const DEPARTURE = "08:00";

export const ROUTES: Record<RouteId, RouteInfo> = {
  express: { id: "express", name: "Express", hours: 6, toll: true, arrival: "14:00" },
  local: { id: "local", name: "Local", hours: 8, toll: false, arrival: "16:00" },
  detour: { id: "detour", name: "Detour", hours: 9, toll: false, arrival: "17:00" },
};

export const RELAX_OPTIONS = [
  { id: "allow-tolls", label: "Allow tolls" },
  { id: "arrive-later", label: "Arrive after 16:30" },
] as const;

export type RelaxId = (typeof RELAX_OPTIONS)[number]["id"];

export type DrivePlan = {
  scenario: DriveScenario;
  parked: boolean;
  selected: RouteId | null;
  fastestDefault: boolean;
  impossible: boolean;
  explanation: string;
  announcement: string;
};

function openRoutes(closures: Closures): RouteInfo[] {
  return (Object.values(ROUTES) as RouteInfo[]).filter((route) => !closures[route.id]);
}

function fastest(routes: RouteInfo[]): RouteInfo | null {
  return routes.slice().sort((a, b) => a.hours - b.hours)[0] ?? null;
}

export function planDrive(options: {
  scenario: DriveScenario;
  roadChecks: boolean;
  closures: Closures;
  relax?: RelaxId | null;
}): DrivePlan {
  const { scenario, roadChecks, closures, relax = null } = options;

  if (scenario === "somewhere") {
    return {
      scenario,
      parked: true,
      selected: null,
      fastestDefault: false,
      impossible: false,
      explanation: "“Drive somewhere” asks for a destination. Without one, the car stays parked.",
      announcement: "The car is parked. A destination is still needed.",
    };
  }

  const visibleClosures: Closures = roadChecks
    ? closures
    : { express: false, local: false, detour: false };

  if (scenario === "bengaluru") {
    const choice = fastest(openRoutes(visibleClosures));
    if (!choice) {
      return {
        scenario,
        parked: true,
        selected: null,
        fastestDefault: true,
        impossible: true,
        explanation: "Road checks found every route closed. The car stays parked.",
        announcement: "No route to Bengaluru is available.",
      };
    }

    const defaultNote =
      "The default is the fastest available route. That default is disclosed here rather than hidden.";
    const closedNote =
      roadChecks && closures.express && choice.id !== "express"
        ? ` Express is closed, so the fastest remaining route is ${choice.name}.`
        : "";

    return {
      scenario,
      parked: false,
      selected: choice.id,
      fastestDefault: true,
      impossible: false,
      explanation: `Drive to Bengaluru picks ${choice.name}, ${choice.hours} hours, arriving ${choice.arrival}. ${defaultNote}${closedNote}`,
      announcement: `Selected ${choice.name}, arriving ${choice.arrival}.`,
    };
  }

  const localOpen = !visibleClosures.local;
  const expressOpen = !visibleClosures.express;
  const detourOpen = !visibleClosures.detour;
  const localMeets = localOpen && ROUTES.local.arrival <= "16:30" && !ROUTES.local.toll;

  if (localMeets) {
    return {
      scenario,
      parked: false,
      selected: "local",
      fastestDefault: false,
      impossible: false,
      explanation:
        "Avoid tolls and arrive by 16:30 keeps Bengaluru as the destination. Local is the only supplied route that meets both constraints, arriving at 16:00 with no toll.",
      announcement: "Selected Local, arriving 16:00, with no toll.",
    };
  }

  if (relax === "allow-tolls" && expressOpen) {
    return {
      scenario,
      parked: false,
      selected: "express",
      fastestDefault: false,
      impossible: false,
      explanation:
        "Local is closed, so no route met both constraints. You relaxed the toll rule. Express is now allowed and arrives at 14:00.",
      announcement: "Constraint relaxed. Selected Express, arriving 14:00, with a toll.",
    };
  }

  if (relax === "arrive-later" && detourOpen) {
    return {
      scenario,
      parked: false,
      selected: "detour",
      fastestDefault: false,
      impossible: false,
      explanation:
        "Local is closed, so no route met both constraints. You relaxed the arrival time. Detour avoids tolls and arrives at 17:00.",
      announcement: "Constraint relaxed. Selected Detour, arriving 17:00, with no toll.",
    };
  }

  if (relax === "allow-tolls" && !expressOpen && detourOpen) {
    return {
      scenario,
      parked: true,
      selected: null,
      fastestDefault: false,
      impossible: true,
      explanation:
        "Allowing tolls does not help while Express is also closed. Detour still arrives after 16:30.",
      announcement: "No route satisfies the relaxed toll rule.",
    };
  }

  return {
    scenario,
    parked: true,
    selected: null,
    fastestDefault: false,
    impossible: true,
    explanation:
      "Local is closed. Express uses a toll, and Detour arrives at 17:00. No supplied route avoids tolls and arrives by 16:30. Choose a constraint to relax.",
    announcement: "No route satisfies both constraints.",
  };
}

export type StepId =
  | "request"
  | "context"
  | "model"
  | "tool"
  | "observation"
  | "revised";

export type DriveStep = {
  id: StepId;
  title: string;
  detail: string;
};

export function driveSteps(plan: DrivePlan, roadChecks: boolean): DriveStep[] {
  const route = plan.selected ? ROUTES[plan.selected] : null;

  return [
    {
      id: "request",
      title: "Request",
      detail:
        plan.scenario === "somewhere"
          ? "Drive somewhere."
          : plan.scenario === "constraints"
            ? "Avoid tolls and arrive by 16:30."
            : "Drive to Bengaluru.",
    },
    {
      id: "context",
      title: "Prepare context",
      detail: "The harness gathers the timetable, departure time 08:00, and any stated constraints.",
    },
    {
      id: "model",
      title: "Model",
      detail: plan.parked && plan.scenario === "somewhere"
        ? "The model asks for a destination and does not propose a route."
        : plan.scenario === "constraints"
          ? "The model proposes Local from the supplied timetable."
          : "The model proposes Express, the fastest supplied route.",
    },
    {
      id: "tool",
      title: "Optional tool",
      detail: roadChecks
        ? "The harness runs a simulated road check."
        : "No road check is enabled, so the harness does not call the tool.",
    },
    {
      id: "observation",
      title: "Observation",
      detail: roadChecks
        ? plan.impossible
          ? "The check returns a closure that blocks the preferred route."
          : "The check returns the current road status for the candidate routes."
        : "Road status unknown. No observation returned.",
    },
    {
      id: "revised",
      title: "Revised answer",
      detail: plan.parked
        ? plan.explanation
        : `Use ${route?.name}. Arrive ${route?.arrival}. ${plan.explanation}`,
    },
  ];
}
