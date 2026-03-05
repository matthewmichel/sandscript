# SandScript Distribution Checklist

## Project Config (Done)

- [x] Set `appId` to `com.sandscript.app` in `electron-builder.json5`
- [x] Set `productName` to `SandScript` in `electron-builder.json5`
- [x] Bump `version` to `1.0.0` in `package.json`
- [x] Add `hardenedRuntime`, `entitlements`, and `notarize` to mac config
- [x] Create `build/entitlements.mac.plist`
- [x] Set mac target to universal binary (Intel + Apple Silicon)

## Apple Developer Account

- [ ] Sign up for the Apple Developer Program ($99/yr) at https://developer.apple.com
- [ ] Wait for enrollment approval (can take up to 48 hours)

## Code Signing Certificate

- [ ] Open Xcode > Settings > Accounts > Manage Certificates
- [ ] Create a **Developer ID Application** certificate
- [ ] Create a **Developer ID Installer** certificate
- [ ] Verify certificates appear in Keychain Access under "My Certificates"

## Environment Variables for Building

Set these before running `pnpm build`:

- [ ] `CSC_NAME` — your certificate name, e.g. `"Developer ID Application: Your Name (TEAMID)"`
  - _Alternative:_ export your cert as `.p12` and use `CSC_LINK` (path to .p12) + `CSC_KEY_PASSWORD`

## Notarization Setup

- [ ] Go to https://appleid.apple.com > Sign-In and Security > App-Specific Passwords
- [ ] Generate an app-specific password (label it something like "SandScript Notarize")
- [ ] Set env var `APPLE_ID` — your Apple ID email
- [ ] Set env var `APPLE_APP_SPECIFIC_PASSWORD` — the generated password
- [ ] Set env var `APPLE_TEAM_ID` — your 10-character Team ID (visible in developer account membership page)

## Build & Test

- [ ] Run `pnpm build` with all env vars set
- [ ] Verify the `.dmg` is created in `release/1.0.0/`
- [ ] Open the `.dmg` on a fresh Mac (or different user account) to confirm no Gatekeeper warnings
- [ ] Test on both Intel and Apple Silicon Macs if possible

## Distribution

- [ ] Choose a distribution method:
  - Direct download from a website
  - GitHub Releases
  - Mac App Store (requires additional provisioning profiles and sandboxing — more involved)
- [ ] Set up auto-update if desired (electron-updater + GitHub Releases is the simplest path)

## Optional: CI/CD

- [ ] Store signing certs and passwords as CI secrets (e.g. GitHub Actions)
- [ ] Create a build workflow that runs `pnpm build` with the env vars injected
- [ ] Automate releases on tag push
