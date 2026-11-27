import sharp from 'sharp';
import * as fontkit from 'fontkit';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

// Deterministic derivatives of the owner's PNG. No redraw or artificial effects.
const source = 'public/assets/kuta-logo-source.png';
const out = 'public/brand';
mkdirSync(out, {recursive: true});
const {data, info} = await sharp(source).ensureAlpha().raw().toBuffer({resolveWithObject: true});
const light = Buffer.from(data);
let left=info.width, right=0, top=info.height, bottom=0, recolored=0;
const occupied=[];
function green(r,g,b) {
  const max=Math.max(r,g,b), min=Math.min(r,g,b), delta=max-min;
  if (!delta || !max || delta/max<.15) return false;
  let hue=max===r ? ((g-b)/delta)%6 : max===g ? (b-r)/delta+2 : (r-g)/delta+4;
  hue=(hue*60+360)%360;
  return hue>=100 && hue<180;
}
for (let y=0;y<info.height;y++) {
  let count=0;
  for (let x=0;x<info.width;x++) {
    const i=(y*info.width+x)*4;
    if (!data[i+3]) continue;
    count++; left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
    if (green(data[i],data[i+1],data[i+2])) {light[i]=242;light[i+1]=250;light[i+2]=245;recolored++;}
  }
  occupied[y]=count>0;
}
// The only substantial empty horizontal band inside this source separates mark and lettering.
const gaps=[];
for (let y=top;y<=bottom;y++) if (!occupied[y]) {const start=y;while(y<=bottom&&!occupied[y])y++;if(y-start>20&&y<=bottom)gaps.push({start,end:y});}
if (gaps.length!==1) throw new Error('Source geometry changed: review the lettering crop before rebuilding.');
const full={left,top,width:right-left+1,height:bottom-top+1};
const mark={...full,height:gaps[0].start-top};
const input=buffer=>sharp(buffer,{raw:info});
const rawFull=await input(data).extract(full).png().toBuffer();
const rawLight=await input(light).extract(full).png().toBuffer();
const rawMark=await input(data).extract(mark).png().toBuffer();
const rawMarkLight=await input(light).extract(mark).png().toBuffer();
const assets={};
for (const [name,buffer,width] of [['kuta-full',rawFull,320],['kuta-full-light',rawLight,320],['kuta-mark',rawMark,88],['kuta-mark-light',rawMarkLight,88]]) {
  for (const scale of [1,2]) {
    const path=`${out}/${name}${scale===2?'@2x':''}.webp`;
    const {data:pixels,info:resized}=await sharp(buffer).resize({width:width*scale}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    // Unpremultiplication can quantize almost-transparent ivory edges to green.
    // Remove that fringe after resizing too, preserving the alpha coverage.
    if(name.endsWith('-light'))for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]&&green(pixels[i],pixels[i+1],pixels[i+2])){pixels[i]=242;pixels[i+1]=250;pixels[i+2]=245;}
    const {data:bytes,info:meta}=await sharp(pixels,{raw:resized}).webp({lossless:true,effort:6}).toBuffer({resolveWithObject:true});
    writeFileSync(path,bytes);assets[path]={width:meta.width,height:meta.height};
  }
}
async function icon(size) {
  const inner=Math.round(size*.78);
  const image=await sharp(rawMark).resize(inner,inner,{fit:'contain',background:'#0000'}).png().toBuffer();
  const tile=Buffer.from(`<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${size*.16}" fill="white"/></svg>`);
  return sharp(tile).composite([{input:image,gravity:'centre'}]).png({compressionLevel:9}).toBuffer();
}
for (const [name,size] of [['icon',512],['apple-icon',180]]) {
  for (const scale of [1,2]) writeFileSync(`${out}/${name}${scale===2?'@2x':''}.png`,await icon(size*scale));
  writeFileSync(`app/${name}.png`,await icon(size));
}
const sizes=[16,32,48],frames=await Promise.all(sizes.map(icon));
const directory=Buffer.alloc(6+sizes.length*16);directory.writeUInt16LE(1,2);directory.writeUInt16LE(sizes.length,4);
let offset=directory.length;
frames.forEach((frame,i)=>{const entry=6+i*16;directory[entry]=sizes[i];directory[entry+1]=sizes[i];directory.writeUInt16LE(1,entry+4);directory.writeUInt16LE(32,entry+6);directory.writeUInt32LE(frame.length,entry+8);directory.writeUInt32LE(offset,entry+12);offset+=frame.length;writeFileSync(`${out}/favicon-${sizes[i]}.png`,frame);});
const ico=Buffer.concat([directory,...frames]);writeFileSync(`${out}/favicon.ico`,ico);writeFileSync('app/favicon.ico',ico);
// Outline the bundled Inter font so generation never depends on system fonts or a network font.
const font=fontkit.create(readFileSync('public/assets/inter-2.woff2'));
const text='SLSU Gumaca Research Archive',run=font.layout(text),scale=40/font.unitsPerEm;
let x=(1200-run.positions.reduce((sum,p)=>sum+p.xAdvance,0)*scale)/2;
const paths=run.glyphs.map((glyph,i)=>{const pos=run.positions[i],path=`<path d="${glyph.path.toSVG()}" transform="translate(${x+pos.xOffset*scale},${470-pos.yOffset*scale}) scale(${scale},${-scale})"/>`;x+=pos.xAdvance*scale;return path;}).join('');
const caption=Buffer.from(`<svg width="1200" height="630"><g fill="#F2FAF5">${paths}</g></svg>`);
const ogLogo=await sharp(rawLight).resize({height:300}).png().toBuffer();
const og=await sharp({create:{width:1200,height:630,channels:4,background:'#0b1a12'}}).composite([{input:ogLogo,top:75,left:Math.round((1200-(await sharp(ogLogo).metadata()).width)/2)},{input:caption}]).png({compressionLevel:9}).toBuffer();
writeFileSync('app/opengraph-image.png',og);writeFileSync(`${out}/opengraph-image.png`,og);
writeFileSync(`${out}/logo-manifest.json`,JSON.stringify({source,sourceSha256:createHash('sha256').update(readFileSync(source)).digest('hex'),fullCrop:full,markCrop:mark,capBandSourcePixels:262,recoloredPixels:recolored,greenReplacement:'#F2FAF5',webp:'lossless',captionFont:font.fullName,assets},null,2)+'\n');
console.log('Built original/light logos at 1x/2x, white-tile icons, and Inter Open Graph image.');
