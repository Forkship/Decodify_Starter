import fs from 'node:fs';
const messages={
  earnedFish:['Fish from Chapter 1 · {count}','প্রথম অধ্যায়ের মাছ · {count}'],
  fishFire:['Fire fish · J / E','মাছ ছোড়ো · J / E'],
  fishReturning:['Fish returning…','মাছ ফিরে আসছে…'],
  fishBossDodge:['Stone incoming! Jump with Space / ↑.','পাথর আসছে! Space / ↑ চেপে লাফ দাও।'],
  fishBossFire:['Hold J or tap Fire fish. Keep jumping over stones.','J ধরে রাখো বা মাছ ছোড়ো ছোঁও। পাথর এলে লাফ দাও।'],
  fishBossIntro:['Shaon: Made it! Jump over my stones. Let’s see those fish fly! Your collected fish stay saved.','শাওন: উঠে পড়লি! এবার পাথর এড়িয়ে দেখ। তোর মাছগুলো ছুড়ে মার তো! জমানো মাছ হারাবে না।'],
  fishBossLoan:['Shaon: No fish? Here, borrow a practice fish. Jump and throw!','শাওন: মাছ নেই? এই নে, একটা ধার দিলাম। লাফ দিয়ে ছুড়ে মার!'],
  fishBossGoal:['Jump to dodge. Hold J / press E / tap Fire fish to hit Shaon.','লাফ দিয়ে পাথর এড়াও। J ধরে রাখো, E চাপো বা মাছ ছোড়ো ছুঁয়ে শাওনকে মারো।'],
  fishSummitGoal:['Climb to Shaon. The fight starts when you reach the top.','শাওনের কাছে ওঠো। ওপরে পৌঁছালেই লড়াই শুরু।'],
  stairsFinal:['Climb to Shaon at the top. The ring and bell are optional practice.','একেবারে ওপরে শাওনের কাছে ওঠো। বলয় আর ঘণ্টা চাইলে অনুশীলন করতে পারো।'],
  stairsHelp:['Climb the steps with jump and Pounce. At the summit, jump over stones and fire fish with J / E or touch.','লাফ আর ঝাঁপ দিয়ে সিঁড়ি বেয়ে ওঠো। ওপরে পাথর এড়াতে লাফ দাও, J / E বা ছুঁয়ে মাছ ছোড়ো।'],
  bossIntro:['Jump over Shaon’s stones and fire fish with J / E or the touch button. Fish recharge without reducing your collection.','শাওনের পাথর ডিঙিয়ে লাফ দাও, J / E বা বোতাম ছুঁয়ে মাছ ছোড়ো। একটু পরেই আবার ছুড়তে পারবে; জমানো মাছ কমবে না।'],
  bossHit:['Fish hit! Keep dodging.','লেগেছে! এবার পাথরটা এড়া।'],
  bossHurt:['Oof! Jump as the stone approaches.','উফ্! পাথর কাছে এলেই লাফ দে।'],
  bossRetryLine:['Your climb and collected fish are saved. Retry with three hearts.','ওঠার পথ আর জমানো মাছ সেভ আছে। তিনটে হার্ট নিয়ে আবার চেষ্টা করো।'],
  bossWon:['Shaon: All right, you win! Here’s Slide Punch. The lift is ahead.','শাওন: আচ্ছা বাবা, তুই জিতেছিস! এই নে স্লাইড পাঞ্চ। সামনে লিফট, যা এবার।'],
  bossCompleteReward:['Slide Punch unlocked · F / touch. Your Chapter 1 fish are still saved.','স্লাইড পাঞ্চ শিখেছ · F / ছুঁয়ে দাও। প্রথম অধ্যায়ের মাছও সেভ আছে।'],
  chapterFourGo:['To the Chapter 4 entrance','চতুর্থ অধ্যায়ের দরজায় যাও'],
  returnReward:['Back to the reward','পুরস্কারের পর্দায় ফেরো'],
  chapterFourArrival:['Chapter 4 · At the lift','অধ্যায় ৪ · লিফটের সামনে'],
  chapterFourBoundary:['Mimo reaches the lift with Slide Punch and all collected fish. Progress saved. Chapter 4 gameplay is not available in this review build.','স্লাইড পাঞ্চ আর জমানো মাছ নিয়ে মিমো লিফটের সামনে পৌঁছেছে। অগ্রগতি সেভ হয়েছে। এই রিভিউ বিল্ডে চতুর্থ অধ্যায়ের খেলা এখনো তৈরি হয়নি।'],
};
for(const [lang,index] of [['en',0],['bn',1]]){
 const file=`src/khadok/locales/${lang}.json`;
 const data=JSON.parse(fs.readFileSync(file,'utf8'));
 for(const [key,values] of Object.entries(messages))data[key]=values[index];
 fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');
}
