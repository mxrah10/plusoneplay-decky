export type SteamLibraryGame = {
  steamAppId: number;
  playtimeMinutes: number;
  recentPlaytimeMinutes?: number;
  installed: boolean;
};

export type SteamLibraryExclusions = {
  hidden: number;
  borrowed: number;
  nonGame: number;
  unsubscribed: number;
  invisible: number;
};

export type SteamLibrarySnapshot =
  | {
      status: "ready";
      scanComplete: true;
      scannedCount: number;
      excludedCount: number;
      exclusions: SteamLibraryExclusions;
      eligibleCount: number;
      installedCount: number;
      sampleAppIds: number[];
      games: SteamLibraryGame[];
    }
  | {
      status: "unsupported";
      reason: string;
    };

const MAX_LIBRARY_APPS = 10_000;
const MAX_RUNTIME_APP_ID = 4_294_967_295;
const MAX_STEAM_APP_ID = 2_147_483_647;

type UnknownRecord = Record<string, unknown>;
type RuntimeMethod = (...args: unknown[]) => unknown;

function isRecord(value: unknown): value is UnknownRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isRuntimeMethod(value: unknown): value is RuntimeMethod {
  return typeof value === "function";
}

function readNonNegativeInteger(value: unknown): number | undefined {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0
  ) {
    return undefined;
  }

  return value;
}

function readRuntimeAppId(value: unknown): number | undefined {
  const appId = readNonNegativeInteger(value);

  if (
    appId === undefined ||
    appId === 0 ||
    appId > MAX_RUNTIME_APP_ID
  ) {
    return undefined;
  }

  return appId;
}

function readSteamAppId(value: unknown): number | undefined {
  const appId = readRuntimeAppId(value);

  if (
    appId === undefined ||
    appId > MAX_STEAM_APP_ID
  ) {
    return undefined;
  }

  return appId;
}

export function readSteamLibrary(): SteamLibrarySnapshot {
  // Steam injects these stores at runtime; neither is a stable browser API.
  const steamWindow = window as unknown as {
    appStore?: unknown;
    collectionStore?: unknown;
  };

  if (!isRecord(steamWindow.appStore)) {
    return {
      status: "unsupported",
      reason: "Steam's application store is unavailable.",
    };
  }

  if (!isRecord(steamWindow.collectionStore)) {
    return {
      status: "unsupported",
      reason: "Steam's collection store is unavailable.",
    };
  }

  const appStore = steamWindow.appStore;
  const collectionStore = steamWindow.collectionStore;

  const getOverview = appStore.GetAppOverviewByAppID;
  const isHidden = collectionStore.BIsHidden;

  if (!isRuntimeMethod(getOverview)) {
    return {
      status: "unsupported",
      reason: "Steam cannot resolve application details.",
    };
  }

  if (!isRuntimeMethod(isHidden)) {
    return {
      status: "unsupported",
      reason: "Steam cannot determine hidden games.",
    };
  }

  let allApps: unknown;

  try {
    allApps = appStore.allApps;
  } catch {
    return {
      status: "unsupported",
      reason: "Steam's library could not be read.",
    };
  }

  if (!Array.isArray(allApps)) {
    return {
      status: "unsupported",
      reason: "Steam returned an unsupported library format.",
    };
  }

  if (allApps.length === 0) {
    return {
      status: "unsupported",
      reason: "Steam's library is empty or has not finished loading.",
    };
  }

  if (allApps.length > MAX_LIBRARY_APPS) {
    return {
      status: "unsupported",
      reason: "The Steam library exceeds the supported size.",
    };
  }

  const games: SteamLibraryGame[] = [];
  const seenAppIds = new Set<number>();
  let excludedCount = 0;
  const exclusions: SteamLibraryExclusions = {
    hidden: 0,
    borrowed: 0,
    nonGame: 0,
    unsubscribed: 0,
    invisible: 0,
  };

  for (const rawApp of allApps) {
    if (!isRecord(rawApp)) {
      return {
        status: "unsupported",
        reason: "Steam returned a malformed library entry.",
      };
    }

    const appId = readRuntimeAppId(rawApp.appid);

    if (!appId) {
      return {
        status: "unsupported",
        reason: "Steam returned a malformed AppID.",
      };
    }

    if (seenAppIds.has(appId)) {
      return {
        status: "unsupported",
        reason: "Steam returned a duplicate AppID.",
      };
    }

    seenAppIds.add(appId);

    let overview: unknown;

    try {
      // Preserve Steam's `this` binding because the method reads its internal map.
      overview = getOverview.call(appStore, appId);
    } catch {
      return {
        status: "unsupported",
        reason: "Steam could not resolve the complete library.",
      };
    }

    if (!isRecord(overview)) {
      return {
        status: "unsupported",
        reason: "Steam's library changed during the scan.",
      };
    }

    if (readRuntimeAppId(overview.appid) !== appId) {
      return {
        status: "unsupported",
        reason: "Steam returned mismatched application details.",
      };
    }

    let hidden: unknown;

    try {
      hidden = isHidden.call(collectionStore, appId);
    } catch {
      return {
        status: "unsupported",
        reason: "Steam could not check hidden games.",
      };
    }

    if (typeof hidden !== "boolean") {
      return {
        status: "unsupported",
        reason: "Steam's hidden-games collection is not ready.",
      };
    }

    const isBorrowed =
      overview.owner_account_id !== undefined &&
      overview.owner_account_id !== 0;

    // Count one primary reason so the breakdown equals excludedCount.
    let exclusionReason: keyof SteamLibraryExclusions | undefined;

    if (hidden) {
      exclusionReason = "hidden";
    } else if (isBorrowed) {
      exclusionReason = "borrowed";
    } else if (overview.app_type !== 1) {
      exclusionReason = "nonGame";
    } else if (overview.subscribed_to !== true) {
      exclusionReason = "unsubscribed";
    } else if (overview.visible_in_game_list !== true) {
      exclusionReason = "invisible";
    }

    if (exclusionReason) {
      exclusions[exclusionReason] += 1;
      excludedCount += 1;
      continue;
    }

    const steamAppId = readSteamAppId(overview.appid);

    if (!steamAppId) {
      return {
        status: "unsupported",
        reason: "Steam returned an invalid owned-game AppID.",
      };
    }

    const playtimeMinutes = readNonNegativeInteger(
      overview.minutes_playtime_forever
    );

    if (playtimeMinutes === undefined) {
      return {
        status: "unsupported",
        reason: `Steam returned invalid playtime for AppID ${steamAppId}.`,
      };
    }

    const recentValue = overview.minutes_playtime_last_two_weeks;
    let recentPlaytimeMinutes: number | undefined;

    if (recentValue !== undefined) {
      recentPlaytimeMinutes = readNonNegativeInteger(recentValue);

      if (recentPlaytimeMinutes === undefined) {
        return {
          status: "unsupported",
          reason: `Steam returned invalid recent playtime for AppID ${steamAppId}.`,
        };
      }
    }

    const localClientData = overview.local_per_client_data;
    const installed =
      isRecord(localClientData) &&
      localClientData.installed === true;

    games.push({
      steamAppId,
      playtimeMinutes,
      recentPlaytimeMinutes,
      installed,
    });
  }

  if (games.length === 0) {
    return {
      status: "unsupported",
      reason: "No eligible owned Steam games could be validated.",
    };
  }

  games.sort((left, right) => {
    return left.steamAppId - right.steamAppId;
  });

  const installedCount = games.filter((game) => {
    return game.installed;
  }).length;

  return {
    status: "ready",
    scanComplete: true,
    scannedCount: allApps.length,
    excludedCount,
    exclusions,
    eligibleCount: games.length,
    installedCount,
    sampleAppIds: games.slice(0, 5).map((game) => game.steamAppId),
    games,
  };
}
