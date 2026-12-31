import fs from 'node:fs/promises';
const entries={
 liftEventSway:['A little wobble! Hold the rail · Space / tap','একটু দুলছে! রেলিংটা ধরো · Space / ছোঁও'],
 liftEventSignal:['Tanjo: Signal buffering! Tap to say “We can hear you!”','তানজো: সিগন্যাল আটকাল! “শুনছি রে!” বলো · ছোঁও'],
 liftEventCatcam:['Cat-cam moment! Give Tanisha a paw wave · Space / tap','ক্যাট-ক্যাম চালু! তানিশাকে থাবা নেড়ে দাও · Space / ছোঁও'],
 liftEventTea:['Someone upstairs called “Cha hobe?” Reply · Space / tap','ওপর থেকে ডাক: “চা হবে?” উত্তর দাও · Space / ছোঁও'],
 liftEventSafe:['Tanisha: All good! Take your time.','তানিশা: ঠিক আছে রে! আরামে যা।'],
 liftHelp:['Board with Tanisha, enjoy the little lift surprises, then answer three questions. Space / tap reacts to events; 1/2/3 answers. Hints and wrong answers are safe.','তানিশার সঙ্গে ওঠো। পথে ছোট্ট চমক, তারপর তিনটে প্রশ্ন। Space / ছোঁয়ায় সাড়া দাও, 1/2/3-এ উত্তর। ভুল হলে ক্ষতি নেই, ইশারাও পাবি।'],
 quizLiftWelcome:['Tanisha: Come on, Mimo! Tanjo has mixed our lift adda with a few quiz questions. Hold the rail if it wobbles—no rush.','তানিশা: আয় মিমো! তানজো আড্ডার ফাঁকে কুইজ ধরবে। একটু দুললে রেলিং ধরিস—তাড়া নেই।'],
 saifulAfter:['Saiful · “Shutter unlocked! No premium subscription required.”','সাইফুল · “শাটার খোলা! প্রিমিয়াম সাবস্ক্রিপশন লাগবে না।”'],
 iftiAmbient:['Ifti · “Your parcel tracking is faster than our group-chat replies!”','ইফতি · “তোর পার্সেল ট্র্যাকিং তো আমাদের গ্রুপের রিপ্লাইয়ের চেয়েও দ্রুত!”'],
 bossWon:['Shaon: Fine, you win! Save the screenshot—no spoilers in the group! Slide Punch is yours. The lift is ringing.','শাওন: আচ্ছা, তুই জিতেছিস! স্ক্রিনশট রাখ, গ্রুপে স্পয়লার দিস না! স্লাইড পাঞ্চ তোর। লিফটের ঘণ্টা বাজছে।'],
};
for(const [i,lang]of ['en','bn'].entries()){const p=`src/khadok/locales/${lang}.json`,json=JSON.parse(await fs.readFile(p,'utf8'));for(const[k,v]of Object.entries(entries))json[k]=v[i];await fs.writeFile(p,JSON.stringify(json,null,2)+'\n');}
