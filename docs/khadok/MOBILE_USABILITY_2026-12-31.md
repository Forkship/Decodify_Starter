# Mobile usability review — 2026-12-31

Improved touch controls from the opening through the beach ending. Kitchen skills share a bounded dock, portrait margins extend the existing artwork, boss cues no longer compete with dialogue, and controls respect screen cutouts and gesture space. Quiz answers have 48px minimum height. Settings scroll independently and retain their position when toggled.

Rotation releases held controls and safely pauses active platform play. Background interruptions preserve open questions. Reload is distinguished from an app switch so an unfinished parcel remains in inventory. Runner swipes respond at the movement threshold. Multiple fingers can move and attack together, and pointer cancellation releases the correct direction. Repeated viewport events are coalesced and unchanged DOM labels are retained to reduce work each frame.

Validation included Chromium touch emulation at 320×568, 568×320, 390×844, 844×390 and tablet sizes. WebKit screenshots covered opening, Shaon, kitchen, chase, arena, settings and credits at small portrait and landscape sizes. Production checks passed with 218 unit tests. The wider browser regression pass passed 56 cases and exposed a reload regression that was corrected and retested in the final focused suite.

These are browser emulation checks. Physical Android and iOS devices were not available. The existing production chunk-size advisory remains.
Final focused browser suite passed all 9 cases, including real touch scrolling, footer activation, multi-touch cancellation, safe-area layout, credits replay and parcel reload.
