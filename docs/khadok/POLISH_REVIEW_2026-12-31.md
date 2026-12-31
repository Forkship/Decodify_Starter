# Local polish review

## Landing, pause, quiz and replay polish

The shared fixed-step world now detects landed drops exceeding 360 logical pixels. Ordinary jumps, initial placement and abrupt teleports do not damage the player. A live stair test verifies one heart lost on landing, no repeat loss while standing and no loss after a normal jump. Stair, street, lift and kitchen damage hooks use existing recovery logic. The jump is still Chapter 2 Pounce, required for the climb. Slide Punch is Shaon's victory reward and Vanish remains Tuktuki's rescue skill.

Pause cards include a short randomly chosen Mimo fact, avoiding the previous choice. Runner pause adds retry checkpoint and full replay. The completed ending also offers full run replay. Fish collected in the run resets on full replay while earned campaign rewards stay intact. Checkpoint retry retains run fish.

Stair wall plates now explicitly use the full __BASE frame. This prevents the marble platform subframe from becoming a stretched background after replay. Shaon's first encounter includes a one-second roof drop, soft impact sound, dust and floor cracks. The camera shakes only when reduced effects are off. Saved encounters resume without repeating the drop.

New rides select three of nine original current-humor questions, excluding the immediately preceding ride. IDs from previous decks remain supported for saved rides. The topics include district travel maps, traffic games, food reels, AI paws, sponsored fish reviews and nostalgic memes. Correct answers are shuffled. Bangla text remains the default. Portrait answers stack vertically. Desktop, portrait and landscape quiz and pause screenshots have no page errors.

Lady Don's replacement assets derive from the newly supplied face/outfit reference. The kitchen, arena and running sequence use matching generated art. Her reward pose also uses the updated likeness. The beach uses a subtle sand-contact patch below the cats, grounded shadows and a softer reflection.

Sources used for tone research were the supplied Parade sarcastic-quotes collection (https://parade.com/1079501/stephanieosmanski/sarcastic-quotes/), The Daily Star's 2026 internet-trends roundup (https://www.thedailystar.net/life-living/news/7-internet-trends-took-over-bangladesh-2026-4373656), and TBS's meme-marketing coverage (https://www.tbsnews.net/features/panorama/i-have-meme-can-low-cost-promotional-tool-replace-traditional-ads-1257531). Questions and dialogue are original writing. No third-party quote list or memes were copied.

The production check passed with 212 unit tests. Forty targeted chapter, runner, quiz and Shaon browser tests passed. The first run had 39 passes and one test locator using an outdated restart label, which was corrected. The repeat run passed all 40. Review images and logs are under boli-qa/polish-final-*. Mobile checks use emulation. Artwork remains generated 2D sprites, not a complete 3D reconstruction. No commit, push or deployment.

The shared kitchen, respawn and runner-cinema run passed 22 of 23 cases initially. The only failure was an asset-failure test still targeting the old Lady Don filename. Its route was corrected to target the new action atlas. Reduced motion also suppresses the roof-drop travel as well as the camera shake. Final verification is recorded in polish-release-check.log and polish-corrections.log.

Final correction run passed all three cases, including actual missing-art recovery and mobile Shaon combat. Final production check passed with 212 unit tests. Across the two browser groups, all 63 distinct cases passed after the outdated asset route was corrected. No remaining failed case in the scoped verification.
