import fs from 'node:fs/promises';
const copy={
 quizLiftWelcome:['Skeleton Tanisha: Come on, Mimo! Tanjo’s on the speaker with his adda questions. No exam, promise.','স্কেলেটন তানিশা: আয় মিমো! তানজো স্পিকারে আড্ডা জমাবে। পরীক্ষা না রে, টেনশন নিস না।'],
 quizBoardTogether:['Ride with Skeleton Tanisha','স্কেলেটন তানিশার সঙ্গে ওঠো'],
 quizTanishaBoarding:['Skeleton Tanisha: Come in, fish boss. I’ve got the door!','স্কেলেটন তানিশা: আয় মাছের বস, দরজা ধরে আছি!'],
 quizArrivedTogether:['Skeleton Tanisha: Fifth floor already! Told you, adda makes it fly. Mimo: Wait… is that food I smell?','স্কেলেটন তানিশা: আরে, পাঁচতলা এসে গেল! আড্ডায় টেরই পেলি না, তাই না? মিমো: দাঁড়া… খাবারের গন্ধ না?'],
 quizRideGoal:['Lift adda · {count} / 3 replies. Take your time.','লিফটের আড্ডা · {count} / ৩টা জবাব। ধীরেসুস্থে দে।'],
 quizHost:['Tanjo’s adda','তানজোর আড্ডা'],
 quizCount:['{count} / {total}','{count} / {total}'],
 quizUntimed:['Pick your reply · 1 / 2 / 3 or tap','জবাব দে · 1 / 2 / 3 বা ছোঁও'],
 quizTanishaHint:['Skeleton Tanisha, a hint?','স্কেলেটন তানিশা, একটু হেল্প?'],
 quizHintSpeaker:['Skeleton Tanisha:','স্কেলেটন তানিশা:'],
 quizTryAgain:['Tanjo: Ha! Nice try. Which reply fits the joke?','তানজো: হা হা, চেষ্টা ভালো! আরেকটা মজার জবাব আছে কিন্তু।'],
 quizCorrect:['Tanjo: Exactly! You know the vibe. Up we go!','তানজো: এই তো, ধরে ফেলছিস! চল, ওপরে যাই।'],
 liftHelp:['Three little adda questions. Pick the reply that fits the joke; 1/2/3 or tap. Ask Skeleton Tanisha if you get stuck. Lift surprises are optional.','আড্ডার তিনটা প্রশ্ন। মজার সঙ্গে যে জবাবটা মেলে, সেটা দে—1/2/3 বা ছোঁও। আটকে গেলে স্কেলেটন তানিশাকে জিজ্ঞেস কর। পথের চমকগুলো চাইলে খেলিস।'],
 liftEventSafe:['Skeleton Tanisha: All good, Mimo. We’re here for the adda!','স্কেলেটন তানিশা: ঠিক আছে মিমো, আরাম কর। আড্ডা চলুক!'],
 liftExploreGoal:['Fifth-floor save ready. Try G / Scent Sense, or return to Chapters.','পাঁচতলায় সেভ হয়ে গেছে। G দিয়ে গন্ধের হদিস দেখ, চাইলে অধ্যায় বাছাইয়ে ফিরতে পারিস।'],
 liftScentClue:['Mimo: Hot spices… someone’s cooking nearby! The next chapter is still to come.','মিমো: গরম মসলার গন্ধ… কাছেই কেউ রান্না করছে! পরের গল্পটা এখান থেকেই হবে।'],
 liftArrival:['Mimo rides with Skeleton Tanisha. Tanjo’s got a few adda questions for the trip.','মিমো আর স্কেলেটন তানিশা একসঙ্গে উঠবে। তানজো পথে একটু আড্ডা জমাবে।'],
 bossClimb:['Shaon: I’m right upstairs, Mimo! Come on up. The flags and bells are just for practice if you fancy it.','শাওন: আমি একদম ওপরে রে মিমো! উঠে আয়। পতাকা-ঘণ্টা নিয়ে চাইলে একটু প্র্যাকটিস করে নিস।'],
 stairsHostLine:['Shaon: Here for the food? Come upstairs first! Have a go at the flags and bells if you like. No rush.','শাওন: খেতে আসছিস? আগে ওপরে আয়! ইচ্ছা হলে পথে পতাকা আর ঘণ্টাগুলো নিয়ে খেলিস। তাড়া নাই।'],
 chapterFourBoundary:['The lift is ready. Mimo keeps his fish and Slide Punch for the ride with Skeleton Tanisha.','লিফট তৈরি। জমানো মাছ আর স্লাইড পাঞ্চ নিয়েই স্কেলেটন তানিশার সঙ্গে উঠবে মিমো।'],
 liftIntercom:['Tanjo · intercom','তানজো · ইন্টারকম'],
 saifulExplains:['Saiful: See those marks on the shutter? Match the things from left to right. Easy, take your time.','সাইফুল: শাটারের দাগগুলো দেখছিস? বাঁ থেকে ডানে জিনিসগুলো মিলিয়ে দে। আরামে কর, তাড়া নাই।'],
 inspectionIntro:['Ifti: Look at that, all tidy! Show me where everything went.','ইফতি: আরে বাহ, সব গুছিয়ে ফেলছিস! কোনটা কোথায় রাখলি, একটু দেখা তো।'],
 inspectorLine:['Ifti: Four paws, three parcels—perfect! Here’s your Khadok stamp.','ইফতি: চার পা, তিন পার্সেল—হিসাব একদম ফিট! নে, তোর খাদক সিল।'],
};
for(const [i,lang]of ['en','bn'].entries()){
 const p=`src/khadok/locales/${lang}.json`,json=JSON.parse(await fs.readFile(p,'utf8'));
 for(const key of Object.keys(json))json[key]=json[key].replaceAll('Skeleton Tanisha','Tanisha').replaceAll('স্কেলেটন তানিশা','তানিশা').replaceAll('Tanisha','Skeleton Tanisha').replaceAll('তানিশা','স্কেলেটন তানিশা');
 for(const[k,v]of Object.entries(copy))json[k]=v[i];
 await fs.writeFile(p,JSON.stringify(json,null,2)+'\n');
}
