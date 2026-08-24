import {
  ButtonItem,
  PanelSection,
  PanelSectionRow,
  staticClasses
} from "@decky/ui";
import {
  definePlugin,
  toaster,
} from "@decky/api"
import { FaGamepad } from "react-icons/fa";

function Content() {
  const handleContinue = () => {
    toaster.toast({
      title: "Connection not enabled yet",
      body: "This checkpoint does not send any data."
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
            Continuing will open Steam confirmation. With your permission,
            PlusOnePlay receives your Steam account ID, owned game IDs, and
            playtime. It never receives your Steam password or cookies.
          </div>
        </PanelSectionRow>

        <PanelSectionRow>
          <ButtonItem
            layout="below"
            onClick={handleContinue}
          >
            Continue with Steam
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
