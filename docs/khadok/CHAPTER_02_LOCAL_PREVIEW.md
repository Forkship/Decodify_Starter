# Opening Chapter 2 locally

Canonical local development address: **http://localhost:5210/?renderer=canvas**.

1. Finish the required Chapter 1 objectives and reach its ending portal. Completion and Echo Meow save together with the Chapter 2 handoff intent. The brief title transition automatically starts the approved Chapter 2 introduction at its portal-side entrance.
2. Or choose **অধ্যায় নির্বাচন → দ্বিতীয় অধ্যায় খেলো** once Echo Meow is earned.
3. Or choose **যেখানে থেমেছিলে** when a valid Chapter 2 checkpoint is saved. With Chapter 1 complete and no active street replay, Continue opens Chapter 2's introduction.

Keep the same browser profile and exact origin. `localhost:4318`, `localhost:5210`, `127.0.0.1:4318` and another browser each have separate localStorage. A chapter cleared in one is not unlocked in another. Existing valid lobby checkpoints can repair a missing older completion summary. The new optional position field restores a validated standing surface and preserves earlier checkpoints without positions. A reload during portal loading resumes Chapter 2 through its saved handoff intent. Unknown future save versions are left intact.

## Windows launch

```powershell
Set-Location -LiteralPath 'F:\Memo game\Decodify_Starter'
npm.cmd run local
```

Node and npm are available through the normal Windows PATH. `npm.cmd` avoids PowerShell policy issues with `npm.ps1`. The launcher reuses an existing Khadok Vite server on 5210. A different application on that port produces a clear conflict message instead of silently moving to a new origin. No dependency installation, global PATH edit or process termination is part of this command. Both Vite development and preview defaults use strict localhost port 5210; automated QA may override its own temporary port.

## Recover progress from an older local address

No real browser save was cleared or moved automatically. In the same browser profile that holds the old save:

1. Open the old origin with the updated game. If its server is no longer running, temporarily run `npm.cmd run dev -- --port 4318 --strictPort` for an old 4318 save (substitute its actual old port). Keep the normal daily address at 5210.
2. In **সেটিংস ও সহায়তা → সেভ অন্য ঠিকানায় নাও**, choose **সেভের ফাইল নামাও**.
3. Open the canonical 5210 address and choose **খাদকের সেভ ফাইল আনো** in the same settings section. Select the downloaded JSON file, return to the title and Continue.
4. The destination retains earned unlocks, the better fish total and story credit. A supplied checkpoint intentionally becomes the resume point. **আগের সেভের ব্যাকআপ নামাও** downloads the pre-import state; timestamped local backups are retained.

The file includes only the Khadok campaign and Chapter 1/2 checkpoints, not other applications or private references. Existing destination audio/accessibility preferences remain untouched. Unsupported/malformed files are rejected before campaign writes. A rollback journal recovers an interrupted multi-key import; a pre-import backup is written first. Do not delete localStorage to troubleshoot access. Browser-isolated export/import verification does not modify the owner's actual profile.

## Development-only preview

The existing local Vite development server is at port **5210**. Open:

**http://localhost:5210/?renderer=canvas&khadok-preview=chapter-two**

There is **no development preview button in the player-facing menu**. The URL above is an internal test utility only. It supplies the prerequisite in memory and stores campaign/lobby progress in memory. It does not grant rewards or replace the owner's saved campaign/checkpoint. Reload starts a fresh preview. Mix/language/accessibility preferences remain the usual shared user preferences. Remove the query to return to normal campaign gating.

To start that server when it is not running:

```powershell
npm.cmd run local
```

`import.meta.env.DEV` removes this internal launch utility from ordinary production and e2e builds. Adding the same query to an ordinary production preview cannot unlock Chapter 2. The isolated browser audit verifies real preview play, owner-save preservation and fresh reload behavior.

Canvas is recommended on this host. AUTO/WebGL compatibility is tested separately; Chromium selects SwiftShader software graphics here. Physical GPU/mobile performance remains a separate review.

Chapter 3 is upcoming. Chapter 2's ending has replay, practice-again and return-to-menu choices; it has no nonfunctional next-chapter button.
