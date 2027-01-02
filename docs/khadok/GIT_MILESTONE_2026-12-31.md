# Khadok campaign milestone

The owner authorized committing and pushing this completed local work on 31 December 2026. Delivery branch: feature/khadok, in iamomor/Decodify_Starter. The owner will review and merge to main. No merge to main or deployment is part of this delivery.

This milestone includes Chapters 3?5, the rooftop handoff, Part II montage and three-lane chase, flight and helicopter pursuit, the final arena and beach ending, plus earlier-chapter progression, input, respawn, accessibility, audio and presentation fixes. Derived runtime artwork and supplied runtime music are included. Local reference photos, private source masters, QA captures, node_modules and build output remain excluded by the existing ignore rules.

Validation immediately before this milestone: five level maps, TypeScript, 212 unit tests and production build passed; 155 full browser cases and 10 focused follow-up checks passed (156 distinct scenarios). Desktop Chromium and emulated mobile layouts were checked. Physical-device and new hardware-WebGL coverage are not claimed. The existing Vite chunk-size warning remains. Detailed evidence and limitations are documented in ROOFTOP_HANDOFF_REVIEW_2026-12-31.md.

Launch locally with npm.cmd run dev -- --host localhost --port 5210 --strictPort, then open http://localhost:5210/?renderer=canvas .
