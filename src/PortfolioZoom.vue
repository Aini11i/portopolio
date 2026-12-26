<script setup>
import {ref,watch,onMounted,onUnmounted} from 'vue'
import {lang} from './i18n.js'
const canvas=ref(null)
let p=0
const clamp=n=>Math.max(0,Math.min(1,n))
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)}
function draw(next=p){
  p=next
  const c=canvas.value;if(!c)return
  const W=c.clientWidth,H=c.clientHeight,d=Math.min(devicePixelRatio,2)
  if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}
  const g=c.getContext('2d'),css=getComputedStyle(c)
  g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H)
  const word=lang.value==='id'?'PORTOFOLIO':'PORTFOLIO',target=word.length-4
  const size=Math.min(W*.13,240),track=-size*.035
  g.font='900 '+size+'px '+css.fontFamily;g.textBaseline='alphabetic';g.fillStyle=css.color
  const widths=[...word].map(l=>g.measureText(l).width)
  const total=widths.reduce((a,b)=>a+b+track,-track)
  const o=g.measureText('O'),top=-o.actualBoundingBoxAscent,bottom=o.actualBoundingBoxDescent
  const left=widths.slice(0,target).reduce((a,b)=>a+b+track,0)
  const hx=left+widths[target]/2,hy=(top+bottom)/2
  const ow=(o.actualBoundingBoxRight+o.actualBoundingBoxLeft)/2,oh=(bottom-top)/2
  const rx=ow*.43,ry=oh*.55
  /* skala akhir: seluruh layar masuk ke dalam lubang huruf O */
  const end=Math.hypot(W/2/rx,H/2/ry)*1.06
  const s=Math.exp(smooth(p/.92)*Math.log(end)),q=smooth(p/.45)
  const sx=W/2+(hx-total/2)*(1-q),sy=H/2
  g.translate(sx,sy);g.scale(s,s);g.translate(-hx,-hy)
  let x=0
  ;[...word].forEach((letter,i)=>{
    const a=sx+(x-hx)*s,b=sx+(x+widths[i]-hx)*s
    if(b>-50&&a<W+50){
      if(i===target){g.beginPath();g.ellipse(hx,hy,ow,oh,0,0,Math.PI*2);g.ellipse(hx,hy,rx,ry,0,0,Math.PI*2);g.fill('evenodd')}
      else g.fillText(letter,x,0)
    }
    x+=widths[i]+track
  })
}
const redraw=()=>draw()
watch(lang,redraw)
onMounted(()=>{redraw();document.fonts?.ready.then(redraw);window.addEventListener('resize',redraw)})
onUnmounted(()=>window.removeEventListener('resize',redraw))
defineExpose({draw})
</script>
<template><canvas ref="canvas" class="zoom-canvas"></canvas></template>
