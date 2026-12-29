import fs from 'node:fs/promises';
const file='src/khadok/locales/bn.json',bn=JSON.parse(await fs.readFile(file,'utf8'));
Object.assign(bn,{
 keeperPaperwork:'মামা: বাহ, দুই লাফেই পার! যা, ঘণ্টাটা বাজিয়ে ভেতরে ঢোক।',
 formApproved:'ডানে পিতলের ঘণ্টার কাছে E চাপো। Q দিয়েও ডাক দিতে পারো।',
 formHint:'মামা: ওই যে থাবার দাগ! হলুদ ঘরটায় চাপো। ভুল হলে কিছু যায় আসে না।',
 inspectionIntro:'ইফতি: বাহ রে, সব গুছিয়ে ফেলছিস! কোনটা কোথায় রাখলি, একবার দেখিয়ে দে।',
 lobbyInspect:'ডানে ইফতির ডেস্কে যাও। E চেপে গুছানো জিনিসগুলো দেখাও।',
 lobbyBell:'ডানে পিতলের ঘণ্টার কাছে E বা Q চাপো।',
 lobbyOpeningOne:'মামা: আরে মিমো! রান্নার গন্ধে হাজির? আয়, আগে দুই ঘর এক্কাদোক্কা হয়ে যাক।',
 lobbyOpeningTwo:'ইফতি: চা-টা সাবধানে রাখিস রে। বাকি বাক্সগুলো চিহ্ন মিলিয়ে রাখলেই হবে।',
 lobbyAmbient:'মামা: ধীরে-সুস্থে যা। এখানে তোকে কেউ তাড়া দিচ্ছে না!',
 iftiAmbient:'ইফতি: তোর জন্য একটু মাংস তুলে রাখছি। আগে কাপটা সামলে রাখিস!',
 lobbyOpeningThought:'মিমোর মনে: চায়ের গন্ধ না, মাংসের গন্ধটাই বেশি ভালো!',
});
await fs.writeFile(file,JSON.stringify(bn,null,2)+'\n');
const enFile='src/khadok/locales/en.json',en=JSON.parse(await fs.readFile(enFile,'utf8'));
Object.assign(en,{
 keeperPaperwork:'Mama: Two hops and you are through! Give the bell a call on your way in.',
 formHint:'Follow the pawprint on the yellow square. Wrong turns are free; try again.',
 formApproved:'Go right to the brass bell. Press E, tap its action, or use Q to call.',
 lobbyIntro:'The smell leads into the lobby. Mama has chalked a tiny hopscotch board; the household parcels need tidying.',
});
await fs.writeFile(enFile,JSON.stringify(en,null,2)+'\n');
for(const root of ['tests/e2e','scripts'])for(const name of await fs.readdir(root)){
 if(!/\.(ts|mjs)$/.test(name)||name==='apply-homely-copy.mjs')continue;
 const path=root+'/'+name,old=await fs.readFile(path,'utf8');
 const text=old.replaceAll('Four paws · cat form','Square 4').replaceAll('Two feet · visitor form','Square 2').replaceAll('Match the parcel and shelf labels','Square 1').replaceAll('Open every parcel','Square 6')
 .replaceAll('চার থাবা · বিড়ালের ফরম','ঘর ৪').replaceAll('চার পা · বিড়ালের ফরম','ঘর ৪').replaceAll('পার্সেল আর তাকের নাম মিলিয়ে রাখব','ঘর ১');
 if(text!==old)await fs.writeFile(path,text);
}
