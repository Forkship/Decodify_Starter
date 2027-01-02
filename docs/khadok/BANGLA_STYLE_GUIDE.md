# Bangla style guide

**Current identity update:** Khadok is the player-facing game identity. Starter provenance belongs in separate credits acknowledgments/license notices. Nearby lines are brief, expire and dismiss on leaving; challenge instructions explain the immediate action and retry. Normal rhythm uses three rounds with Bangla counts. The latest caption pass uses familiar Bangladeshi phrasing; native editorial acceptance remains open.

Khadok opens in Bangla. Use standard Bangla for instructions and short natural Bangladeshi speech for encounters. Use familiar verbs and speak directly. Narration uses third person, Mimo's thoughts are playful and food-minded, Saiful uses familiar তুই in conversation, and the local cat is gently deadpan.

| Concept | Player-facing Bangla |
|---|---|
| Chapter 1 | গন্ধের টানে |
| Resume | যেখানে থেমেছিলে |
| Scent Gate | গন্ধের ফটক |
| Echo Meow | প্রতিধ্বনির ডাক |
| Checkpoint save | এখান পর্যন্ত সেভ হয়েছে। |
| Difficulty | সহজ / স্বাভাবিক / কঠিন |

Edit the matching keys in `src/khadok/locales/bn.json` and `en.json`. Keep interpolation markers consistent across both files. Keep physical keys like A/D, E and Q as printed on keyboards. Use Bangla digits for inserted counts. Keep the Decodify and Forkship names for branding and attribution.

Noto Sans Bengali is bundled locally through the Fontsource Bengali variable subset. The full OFL notice ships under `public/noto-sans-bengali-OFL.txt`. Check conjuncts such as অধ্যায় and প্রতিধ্বনি, pre-base vowels, numerals and portrait dialogue wrapping at DPR 1 and touch DPR. A native-language editorial acceptance pass remains open. [Fontsource Noto Sans Bengali](https://fontsource.org/fonts/noto-sans-bengali/about)
