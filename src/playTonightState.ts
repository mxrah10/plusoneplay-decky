export type Mood =
  | "balanced"
  | "comfort"
  | "surprise";

export type SessionLength =
  | "any"
  | "short"
  | "medium"
  | "long";

export type GamePick = {
  pickId: string;
  igdbId: number;
  steamAppId: number;
  title: string;
  coverUrl: string | null;
  hours: number | null;
  score: number;
  reasons: string[];
  generatedAt: string;
  lengthWidened: boolean;
};

export type PlayTonightState =
  | {
      status: "disconnected";
    }
  | {
      status: "pairing";
      userCode: string;
      expiresAt: string;
    }
  | {
      status: "working";
      stage: "syncing" | "building";
    }
  | {
      status: "ready";
      pick: GamePick;
      offline: false;
    }
  | {
      status: "unavailable";
      message: string;
      cachedPick?: GamePick;
    };

export const INITIAL_PLAY_TONIGHT_STATE: PlayTonightState = {
  status: "disconnected",
};