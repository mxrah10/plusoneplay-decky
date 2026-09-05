import {
  ButtonItem,
  PanelSection,
  PanelSectionRow,
  staticClasses
} from "@decky/ui";
import {
  definePlugin,
} from "@decky/api"
import { useState } from "react";
import { FaGamepad } from "react-icons/fa";
import { readCurrentSteamUser } from "./steamRuntime";
import { readSteamLibrary } from "./steamLibrary";
import {
  INITIAL_PLAY_TONIGHT_STATE,
  type PlayTonightState,
} from "./playTonightState";

function Content() {
  const [viewState, setViewState] = useState<PlayTonightState>(
    INITIAL_PLAY_TONIGHT_STATE
  );
  const steamUser = readCurrentSteamUser();
  const steamLibrary = readSteamLibrary();

  const handleContinue = () => {
    if (viewState.status !== "disconnected") return;
    if (steamUser.status !== "ready" || steamLibrary.status !== "ready") return;

    // Local UI preview; real pairing will supply the code and expiry later.
    setViewState({
      status: "pairing",
      userCode: "TEST-2345",
      expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    });
  };
  return (
    <PanelSection title="Play Tonight">
      <PanelSectionRow>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            padding: "4px 0 8px",
          }}
        >
          <span 
            style={{
              color: "#ff7a1a",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "1.4px"
            }}
          >
            PLUSONEPLAY
          </span>

          <div
            style={{
              fontSize: "20px",
              fontWeight: 700,
              lineHeight: 1.2,
            }}
            >
              What should you play tonight?
            </div>
            <div
              style={{
                fontSize: "14px",
                lineHeight: 1.45,
                opacity: 0.82,
              }}
            >
              Play Tonight uses your Steam library, taste, mood, and available
              time to choose one owned game.
            </div>
          </div>
        </PanelSectionRow>

        <PanelSectionRow>
          {steamUser.status === "ready" ? (
            <div
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: "8px",
                background: "rgba(255, 255, 255, 0.06)",
                fontSize: "13px",
                lineHeight: 1.45,
              }}
            >
              <div
                style={{
                  marginBottom: "6px",
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "1px",
                  opacity: 0.7,
                }}
              >
                DETECTED STEAM ACCOUNT
              </div>

              <div
                style={{
                  fontSize: "15px",
                  fontWeight: 700,
                }}
              >
                {steamUser.displayName}
              </div>

              <div
                style={{
                  marginTop: "2px",
                  fontFamily: "monospace",
                  fontSize: "12px",
                  opacity: 0.7,
                }}
              >
                {steamUser.steamId}
              </div>

              <div
                style={{
                  marginTop: "8px",
                  fontSize: "11px",
                  opacity: 0.65,
                }}
              >
                Local diagnostic only. Nothing has been uploaded.
              </div>
            </div>
          ) : (
            <div
              style={{
                width: "100%",
                padding: "12px",
                border: "1px solid rgba(255, 122, 26, 0.4)",
                borderRadius: "8px",
                background: "rgba(255, 122, 26, 0.08)",
                fontSize: "13px",
                lineHeight: 1.45,
              }}
            >
              <div
                style={{
                  marginBottom: "4px",
                  fontWeight: 700,
                }}
              >
                Steam account unavailable
              </div>

              <div style={{ opacity: 0.8 }}>
                {steamUser.reason}
              </div>
            </div>
          )}
        </PanelSectionRow>

        <PanelSectionRow>
          {steamLibrary.status === "ready" ? (
            <div
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: "8px",
                background: "rgba(255, 255, 255, 0.06)",
                fontSize: "13px",
                lineHeight: 1.45,
              }}
            >
              <div
                style={{
                  marginBottom: "8px",
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "1px",
                  opacity: 0.7,
                }}
              >
                LOCAL STEAM LIBRARY
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "20px",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: "20px",
                      fontWeight: 700,
                    }}
                  >
                    {steamLibrary.eligibleCount}
                  </div>
                  <div style={{ fontSize: "11px", opacity: 0.7 }}>
                    Eligible
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: "20px",
                      fontWeight: 700,
                    }}
                  >
                    {steamLibrary.installedCount}
                  </div>
                  <div style={{ fontSize: "11px", opacity: 0.7 }}>
                    Installed & Eligible
                  </div>
                </div>
              </div>

              <div
                style={{
                  marginTop: "10px",
                  fontSize: "11px",
                  opacity: 0.65,
                }}
              >
                Checked {steamLibrary.scannedCount} Steam entries · Excluded{" "}
                {steamLibrary.excludedCount}
              </div>

              <div
                style={{
                  marginTop: "4px",
                  fontSize: "11px",
                  opacity: 0.65,
                }}
              >
                Hidden {steamLibrary.exclusions.hidden} · Borrowed{" "}
                {steamLibrary.exclusions.borrowed} · Non-game{" "}
                {steamLibrary.exclusions.nonGame} · Unsubscribed{" "}
                {steamLibrary.exclusions.unsubscribed} · Invisible{" "}
                {steamLibrary.exclusions.invisible}
              </div>

              <div
                style={{
                  marginTop: "6px",
                  fontFamily: "monospace",
                  fontSize: "11px",
                  opacity: 0.65,
                  overflowWrap: "anywhere",
                }}
              >
                Sample AppIDs: {steamLibrary.sampleAppIds.join(", ")}
              </div>

              <div
                style={{
                  marginTop: "8px",
                  fontSize: "11px",
                  opacity: 0.65,
                }}
              >
                Local diagnostic only. Nothing has been uploaded.
              </div>
            </div>
          ) : (
            <div
              style={{
                width: "100%",
                padding: "12px",
                border: "1px solid rgba(255, 122, 26, 0.4)",
                borderRadius: "8px",
                background: "rgba(255, 122, 26, 0.08)",
                fontSize: "13px",
                lineHeight: 1.45,
              }}
            >
              <div
                style={{
                  marginBottom: "4px",
                  fontWeight: 700,
                }}
              >
                Steam library unavailable
              </div>

              <div style={{ opacity: 0.8 }}>
                {steamLibrary.reason}
              </div>
            </div>
          )}
        </PanelSectionRow>

        <PanelSectionRow>
          <div
            style={{
              padding: "12px",
              border: "1px solid rgba(255, 122, 26, 0.35)",
              borderRadius: "8px",
              background: "rgba(255, 122, 26, 0.08)",
              fontSize: "12px",
              lineHeight: 1.45,
            }}
          >
            Interface preview only. Nothing is uploaded. In the connected
            version, Steam confirmation will create or reconnect your
            PlusOnePlay account. With your permission, PlusOnePlay will receive
            your Steam account ID, owned game IDs, and playtime. It never
            receives your Steam password or cookies.
          </div>
        </PanelSectionRow>

        {viewState.status === "pairing" && (
          <PanelSectionRow>
            <div
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: "8px",
                background: "rgba(255, 122, 26, 0.08)",
                fontSize: "13px",
                lineHeight: 1.45,
              }}
            >
              <div style={{ color: "#ff7a1a", fontWeight: 700 }}>
                PAIRING PREVIEW
              </div>
              <div>Example Steam confirmation code:</div>
              <div
                style={{
                  marginTop: "6px",
                  fontFamily: "monospace",
                  fontSize: "18px",
                  letterSpacing: "2px",
                }}
              >
                {viewState.userCode}
              </div>
              <div style={{ marginTop: "8px", fontSize: "11px", opacity: 0.7 }}>
                No browser was opened and nothing was uploaded.
              </div>
            </div>
          </PanelSectionRow>
        )}

        <PanelSectionRow>
          <ButtonItem
            layout="below"
            disabled={
              viewState.status !== "pairing" &&
              (viewState.status !== "disconnected" ||
                steamUser.status !== "ready" || steamLibrary.status !== "ready")
            }
            onClick={() => {
              if (viewState.status === "pairing") {
                setViewState(INITIAL_PLAY_TONIGHT_STATE);
                return;
              }
              handleContinue();
            }}
          >
            {viewState.status === "pairing"
              ? "Cancel pairing preview"
              : "Continue with Steam"}
          </ButtonItem>
        </PanelSectionRow>
      </PanelSection>
  );
}

export default definePlugin(() => {
  return {
    name: "Play Tonight",

    titleView: (
      <div className={staticClasses.Title}>
        Play Tonight
      </div>
    ),

    content: <Content />,

    icon: <FaGamepad />,

    onDismount() {},
  };
});
