import {chromium} from '@playwright/test';import fs from 'node:fs/promises';
const directory=process.argv[3]??'docs/khadok/chapter-two-edition-qa',browser=await chromium.launch();
try{
 const page=await browser.newPage(),assets=[];
 for(const file of ['src/khadok/art/lobby-definitive.webp','src/khadok/art/lobby-edition-hd.webp','src/khadok/art/keeper-identity-body.webp','src/khadok/art/ifti-identity-body.webp','src/khadok/art/keeper-edition-hd.webp','src/khadok/art/ifti-edition-hd.webp','src/khadok/art/mimo-chapter-one-hd.webp']){
  const bytes=await fs.readFile(file),metadata=await page.evaluate(async data=>{const image=new Image();image.src='data:image/webp;base64,'+data;await image.decode();return {width:image.width,height:image.height,estimatedRgbaMiB:image.width*image.height*4/1048576};},bytes.toString('base64'));
  assets.push({file,bytes:bytes.length,...metadata});
 }
 await page.addInitScript(()=>localStorage.setItem('khadok.progress.v1',JSON.stringify({version:1,chapterOneCleared:true,bestFish:0,story:{helpedLocalCat:false}})));
 await page.goto((process.argv[2]??'http://localhost:4318')+'/?renderer=canvas&lang=en');await page.getByRole('button',{name:'Continue',exact:true}).click();await page.getByRole('button',{name:'Enter the lobby'}).click();
 const live=await page.evaluate(()=>{const g=window.__DECODIFY__,s=g.scene.getScene('KhadokLobby');return {logicalCanvas:[g.canvas.width,g.canvas.height],cssCanvas:[g.canvas.clientWidth,g.canvas.clientHeight],dpr:devicePixelRatio,pixelArt:g.config.pixelArt,antialias:g.config.antialias,cameraRoundPixels:s.cameras.main.roundPixels,cssSampling:getComputedStyle(g.canvas).imageRendering,smoothing:g.renderer.currentContext?.imageSmoothingEnabled,mimo:{frame:[s.cat.frame.width,s.cat.frame.height],scale:s.cat.scaleX,alpha:s.cat.alpha,filter:s.cat.frame.source.scaleMode},npcs:s.npcs.map(n=>({frame:[n.frame.width,n.frame.height],scale:n.scaleX,alpha:n.alpha})),environment:{sourceWidth:s.chamber.width,displayWidth:s.chamber.displayWidth,displayHeight:s.chamber.displayHeight}};});
 await fs.writeFile(`${directory}/asset-audit.json`,JSON.stringify({assets,live},null,2)+'\n');console.log(JSON.stringify({assets:assets.length,live}));
}finally{await browser.close();}
