// Adapter for Steam's undocumented current-user runtime data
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

function readNonEmptyString(value: unknown): string | undefined {
    if (typeof value !== "string"){
        return undefined;
    }

    const trimmed = value.trim();
    if (trimmed.length === 0){
        return undefined;
    }

    return trimmed;
}

// keep SteamID64 as a string because 17-digit IDs exceed 
// JS's safe integer range
function readSteamId(value: unknown): string | undefined {
    const steamId = readNonEmptyString(value);

    if (!steamId || !/^\d{17}$/.test(steamId)) {
        return undefined;
    }

    return steamId;
}

export function readCurrentSteamUser(): CurrentSteamUser {
  // Steam injects App at runtime, so its shape must be validated before use.
  const steamWindow = window as unknown as {
    App?: unknown;
  };

  if (!isRecord(steamWindow.App)) {
    return {
      status: "unsupported",
      reason: "Steam account information is unavailable.",
    };
  }

  const currentUser = steamWindow.App.m_CurrentUser;

  if (!isRecord(currentUser)) {
    return {
      status: "unsupported",
      reason: "No active Steam user was detected.",
    };
  }

  const steamId = readSteamId(currentUser.strSteamID);

  if (!steamId) {
    return {
      status: "unsupported",
      reason: "The active Steam account has an invalid SteamID.",
    };
  }

  const displayName =
    readNonEmptyString(currentUser.strPersonaName) ??
    readNonEmptyString(currentUser.strAccountName);

  if (!displayName) {
    return {
      status: "unsupported",
      reason: "The active Steam account name is unavailable.",
    };
  }

  return {
    status: "ready",
    steamId,
    displayName,
  };
}





