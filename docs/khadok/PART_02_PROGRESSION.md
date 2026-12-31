# Continuous campaign: Part II storage contract

Part I retains five authored chapter maps and all prior completion fields. The owner has replaced the old unimplemented Chapter 6–10 outline with a single duo runner and finale. Internal route sections are not player-facing chapters.

`khadok.progress.v1` adds an optional `partTwo` object with its own `version: 1`, plus a durable optional `campaignCleared: true`. Old archives/records remain valid. Runner access is earned only after the existing Chapter 5 rooftop completion. `beginPartTwo()` saves the destination before the scene import; guarded menu/rooftop entry prevents duplicate initialization. Continue prioritizes the latest Part II checkpoint when present.

The nested record stores story stage (`montage`, `intro`, `chase`, `rescue`, `finale`, `ending`), bounded cinematic clock, route elapsed milliseconds, deterministic seed, selected lane, fish, pressure, last processed row, boss phase/partial targets, montage completion and meal mission state. Optional bounded cooldowns preserve Echo/Pounce/Slide Punch/Vanish recovery. Active bursts, jumps and ducks are cancelled on restoration, with a short grace period for the next decision. Companion motion is reconstructed beside Mimo and cannot independently fail the run.

Collected row IDs prevent retry farming while retaining fish across a failed stretch. Resolved ability rows also persist, so a sound gate or magical seal cannot unexpectedly return while the ability is recharging. Runner fish remain separate from Chapter 1's authored eleven-fish collection; the runner HUD displays the earlier collection plus current chase fish. It does not turn fish into money or consumable ammunition.

Retries return to a 45-second route anchor and preserve fish. Final arena retries preserve major phase and correct targets. The scene writes progress every second, at pause/visibility interruption, phase changes, entry/exit and before ending rewards. It uses the existing storage failure/session fallback and portable three-record save archive. Imports intentionally become the resume point while retaining an exportable previous backup and monotonic earned Part I abilities/completion.

The kitchen's saved story never awarded the chicken. `meat: rumour` represents the unfinished mission, not an invented inventory award. Only a completed three-phase finale can set `meat: shared`, `bossPhase: 3`, stage `ending` and durable campaign completion. Unknown/future schemas, invalid lanes, nonfinite clocks, duplicate/unbounded collection IDs and invalid cooldowns are rejected.

The desktop renderer remains **http://localhost:5210/?renderer=canvas**. Browser saves are origin-specific; keep that address consistent. Existing local export/import can move progress between ports without deleting prior records.
