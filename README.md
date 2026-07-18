# PlusOnePlay Tonight

![PlusOnePlay amber and charcoal mark](assets/plusone-mark-amber-charcoal.png)

PlusOnePlay Tonight is a Decky companion for answering one question: **what
should I play tonight?**

The planned plugin will use your PlusOnePlay taste profile, the Steam library
already loaded on your device, your current mood, and the time you have
available to return one owned game rather than another feed or filtering
workbench.

## Project status

**Early development prototype — not ready for installation or release.**

The current repository contains a working Decky React/Python development
scaffold. It has been built on macOS and deployed to Bazzite running Decky
Loader v3.2.6. The stock frontend, controller navigation, TypeScript-to-Python
call, Python-to-TypeScript event, loader reload, and remote log-inspection loop
have been verified on that hardware.

The current prototype does **not** inspect your Steam library, contact the
PlusOnePlay API, create an account, store a device token, or upload any data.
Those features will be added only after the local-only diagnostic works on real
hardware and the Decky Loader maintainers confirm in writing that the disclosed
hosted architecture is eligible for Store review.

## Planned v1 experience

The intended first release is deliberately small:

1. Detect the active local Steam account and enumerate eligible owned games.
2. Explain exactly what data would be shared and ask for explicit consent.
3. Open Steam/OpenID confirmation so the server can verify the Steam identity
   instead of trusting a client-provided SteamID.
4. Sync the validated Steam AppIDs and playtime needed for ranking.
5. Let the player choose a mood: Comfort, Balanced, or Surprise.
6. Let the player choose Any, Short, Medium, or Long for the available session.
7. Return one owned game with a cover, expected length, score, and concise
   reasons.
8. Open the game's Steam library page so Steam remains responsible for
   installation, downloads, launch options, and errors.
9. Keep the latest successful picks available when the network is unavailable.

“Not tonight” will exclude the current result only for the active session. It
will not silently change long-term ratings or taste history.

The first release will not include library management, ratings, Gamer DNA,
discovery feeds, notifications, non-Steam games, direct game launching, a
background daemon, root runtime access, or custom native binaries.

## Why this is different

PlusOnePlay Tonight is not intended to be a random game button or a large set
of local filters. Its focus is:

- one answer instead of a recommendation workbench;
- mood and available-time context;
- taste learned across the PlusOnePlay website and Decky companion;
- private-profile onboarding without asking users to paste a Steam Web API key;
- a short explanation of why the game fits tonight.

## Architecture

The plugin is a thin client for the same hosted recommendation service used by
[plusoneplay.com](https://plusoneplay.com).

```mermaid
flowchart LR
    A["Steam runtime"] --> B["Human-written React UI"]
    B --> C["Standard Decky Python backend"]
    C --> D["PlusOnePlay device API"]
    D --> E["Deterministic recommendation engine"]
```

The responsibilities are intentionally separated:

- **TypeScript/React** reads feature-detected Steam runtime fields and renders
  the controller-friendly interface.
- **Python** performs HTTPS requests and will own the opaque device token and
  atomic last-good cache files under Decky's settings directory.
- **PlusOnePlay's hosted API** verifies account identity, validates the bounded
  library snapshot, and returns an owned recommendation.
- **Steam** owns authentication confirmation and the final library-page action.

The frontend will not persist credentials in `localStorage`, call the hosted
API directly, decode Steam's opaque library-bootstrap protobuf, or extract
Steam cookies and session secrets. The Python backend is Decky's standard
backend mechanism; this project does not ship Docker, a background service, a
custom binary, or a root runtime flag.

## Data and privacy

No library data is uploaded by the current prototype.

For the planned connected version, the consent screen will appear before any
library sync. The plugin will send only the data needed to rank the owned
library:

- the verified active Steam identity;
- eligible Steam AppIDs;
- lifetime playtime minutes;
- optional two-week playtime minutes;
- the selected mood and session length;
- explicit online actions such as an “Open in Steam” attempt.

It will not send Steam credentials, cookies, pasted API keys, local files,
prompts, or user-authored text. Hidden games, family-shared games, non-Steam
shortcuts, demos, tools, DLC, soundtracks, and malformed entries are excluded
from v1.

The recommendation requested by the plugin is calculated by deterministic
application code. A separate PlusOnePlay catalog-enrichment pipeline may use
model-assisted metadata before catalog rows become available, but a Decky
request does not invoke that pipeline and a user's Steam library is not
submitted to a model.

The public privacy policy is available at
[plusoneplay.com/privacy](https://plusoneplay.com/privacy). The final README and
Store listing will document token revocation, account/device disconnection,
hosted processing, cache deletion, and offline limitations before release.

## Offline and failure behavior

The planned cache stores only the latest successful pick for each requested
mood/length combination. A timeout, malformed response, revoked token, rate
limit, or server failure must never overwrite a valid cached card with an empty
or failed result.

Offline v1 will allow viewing a saved recommendation and opening its Steam
library page. Refresh, “Not tonight,” and telemetry will be disabled until the
connection returns. A first run without connectivity will show an explicit
connect-once message rather than an empty library or invented recommendation.

If the active Steam user changes, the old cache will lock immediately. The
plugin will require a new pairing before exposing recommendations for the new
account and will revoke the old device when connectivity returns.

## Development requirements

- Node.js 22 LTS
- Corepack
- pnpm 9.15.9, pinned by `packageManager`
- A Decky development target for runtime testing
- Key-based SSH for remote deployment and logs

The project does not require Docker because it uses Decky's standard Python
backend rather than a compiled backend.

## Build locally

Clone the repository, then run:

```bash
corepack pnpm install --frozen-lockfile
corepack pnpm run build
```

The frontend bundle is written to `dist/`. Decky loads `dist/index.js` together
with `main.py`, `package.json`, and `plugin.json`.

The lockfile uses pnpm lockfile format v9. Do not regenerate it with a different
pnpm major version.

## Deploy to a development device

Device addresses, usernames, passwords, tokens, and private keys must not be
committed. Configure the target outside the repository:

```bash
export DECKY_SSH_TARGET="user@decky-device.local"
export DECKY_PLUGIN_PATH="/home/user/homebrew/plugins/plusoneplay-decky"
```

After creating that development directory with the appropriate ownership, a
routine frontend/backend sync can use:

```bash
rsync -az --delete dist/ "$DECKY_SSH_TARGET:$DECKY_PLUGIN_PATH/dist/"
rsync -az main.py package.json LICENSE "$DECKY_SSH_TARGET:$DECKY_PLUGIN_PATH/"
```

Reload the plugin from Decky's menu after deployment. Inspect recent loader
logs with:

```bash
ssh "$DECKY_SSH_TARGET" \
  journalctl -u plugin_loader -n 200 --no-pager
```

Decky protects `plugin.json` as a root-owned file after installation. Do not
weaken the entire plugin directory to work around that protection. Manifest
changes should be installed through an explicit privileged development step or
a packaged Decky install.

The repository also includes editor tasks for install, build, watch, key-based
deployment, and log inspection. They intentionally contain no hostnames,
passwords, or device tokens.

## Repository layout

```text
assets/             Project artwork
src/index.tsx       Decky React entry point and panel UI
main.py             Standard Decky Python backend
plugin.json         Decky identity and publication metadata
package.json        JavaScript toolchain and dependency metadata
pnpm-lock.yaml      Reproducible pnpm 9 dependency lock
rollup.config.js    Frontend build configuration
```

## Testing and release gates

Development follows this hardware ladder:

1. Bazzite mini PC for fast deployment and loader logs.
2. Legion Go S running SteamOS for handheld controls, viewport, suspend, and
   network transitions.
3. Independent reports from real Steam Deck hardware before Store submission.

Before production API work begins, the project must first prove a local-only
diagnostic that uploads nothing. The diagnostic will show only the detected
account, eligible/installed counts, and several sanitized AppIDs while treating
an unavailable or malformed Steam library as an explicit error.

After that diagnostic works, the full architecture—including the hosted
deterministic service and the separate model-assisted catalog-enrichment
boundary—will be disclosed to Decky maintainers. Store-specific work proceeds
only after written acceptance. A rejection will not be worked around through
obscured wording; a separate decision would be made about a clearly disclosed
manual-install release.

## License and acknowledgements

This project is licensed under the BSD 3-Clause License. See [LICENSE](LICENSE).

It is derived from the official
[SteamDeckHomebrew Decky plugin template](https://github.com/SteamDeckHomebrew/decky-plugin-template).
The template's original Steam Deck Homebrew copyright notice is retained in the
license file as required.
