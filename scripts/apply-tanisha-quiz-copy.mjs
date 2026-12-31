import fs from 'node:fs';
const copy={
 quizLiftWelcome:['Tanisha: Let’s ride together, Mimo. Tanjo’s on the lift speaker—three little questions on the way up!','তানিশা: চল মিমো, একসঙ্গে উঠি। লিফটের স্পিকারে তানজো—ওঠার পথে ছোট্ট তিনটে প্রশ্ন!'],
 quizBoardTogether:['Ride with Tanisha','তানিশার সঙ্গে লিফটে ওঠো'],
 quizTanishaBoarding:['Tanisha: Come in, little fish collector. I’ll hold the door!','তানিশা: আয় মাছের ব্যাপারী, দরজাটা ধরে রাখছি!'],
 quizArrivedTogether:['Tanisha: Fifth floor! See, a little adda makes the ride fly by. Mimo: Now let’s find that kitchen.','তানিশা: পাঁচতলা! একটু আড্ডায় পথ কেমন কেটে গেল, দেখলি? মিমো: এবার রান্নাঘরটা খুঁজি।'],
 quizReplay:['Ride again · new questions','আবার ওঠো · নতুন প্রশ্ন'],
 quizRideGoal:['Ride with Tanisha · {count} / 3 answers. No timer.','তানিশার সঙ্গে লিফটে · {count} / ৩ উত্তর। সময়ের তাড়া নেই।'],
 quizHost:['Tanjo · lift speaker','তানজো · লিফটের স্পিকার'],
 quizCount:['Question {count} / {total}','প্রশ্ন {count} / {total}'],
 quizFloorStop:['Floor {count} · quiz stop','{count} তলা · আড্ডার বিরতি'],
 quizFloorUp:['Going up · floor {count}','উঠছে · {count} তলা'],
 quizUntimed:['Choose an answer · 1 / 2 / 3 or touch','উত্তর বেছে নাও · 1 / 2 / 3 বা ছুঁয়ে দাও'],
 quizTanishaHint:['Ask Tanisha for a hint','তানিশার কাছে ইশারা চাও'],
 quizHintSpeaker:['Tanisha:','তানিশা:'],
 quizTryAgain:['Tanjo: Almost! Try another one. No rush.','তানজো: আরেকটা ভেবে দেখ! তাড়া নেই।'],
 quizCorrect:['Tanjo: That’s right! Up we go!','তানজো: ঠিক ধরেছিস! চল, আরও ওপরে।'],
 liftArrival:['Mimo and Tanisha take the lift together. Tanjo has a few Bangladeshi questions for the journey.','মিমো আর তানিশা একসঙ্গে লিফটে উঠবে। পথে তানজোর কয়েকটা বাংলাদেশি প্রশ্নের আড্ডা।'],
 liftHelp:['Board with Tanisha, watch the doors close, then answer three untimed questions. Tanisha can give hints.','তানিশার সঙ্গে ওঠো, দরজা বন্ধ হবে, তারপর তিনটে প্রশ্নের উত্তর দাও। তানিশা ইশারা দিতে পারবে।'],
 bossCompleteReward:['Slide Punch earned · F / touch. Your fish and progress are saved.','স্লাইড পাঞ্চ পেয়েছ · F / ছুঁয়ে দাও। মাছ আর অগ্রগতি সেভ আছে।'],
};
for(const [lang,i]of [['en',0],['bn',1]]){const file=`src/khadok/locales/${lang}.json`;const data=JSON.parse(fs.readFileSync(file,'utf8'));for(const[key,values]of Object.entries(copy))data[key]=values[i];fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');}
