// Steam injects App at runtime, so we know what the status is before use
export type CurrentSteamUser =
  | {
      status: "ready";
      steamId: string;
      displayName: string;
    }
  | {
      status: "unsupported";
      reason: string;
    };

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
    return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value)
    );
}

