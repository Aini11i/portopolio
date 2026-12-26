<script setup>
import {ref,onMounted,onUnmounted} from 'vue'
const canvas=ref(null);let raf,ctx,w,h,px=-1000,py=-1000,last=0,points=[]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const spacing=39
function resize(){if(!canvas.value)return;w=innerWidth;h=innerHeight;const d=Math.min(devicePixelRatio,2);canvas.value.width=w*d;canvas.value.height=h*d;ctx=canvas.value.getContext('2d');ctx.setTransform(d,0,0,d,0,0);points=[];for(let y=spacing/2;y<h+spacing;y+=spacing)for(let x=spacing/2;x<w+spacing;x+=spacing)points.push({x,y,dx:0,dy:0,seed:Math.sin(x*12.9898+y*78.233)})}
function move(e){if(e.pointerType==='touch')return;px=e.clientX;py=e.clientY}
function leave(){px=py=-1000}
function draw(t){if(!ctx)return;if(t-last<30&&!reduced.matches){raf=requestAnimationFrame(draw);return}last=t;ctx.clearRect(0,0,w,h);for(const a of points){const x=px-a.x,y=py-a.y,dist=Math.hypot(x,y),mag=!reduced.matches&&dist<135?Math.pow(1-dist/135,2)*17:0;const tx=dist?x/dist*mag:0,ty=dist?y/dist*mag:0;a.dx+=(tx-a.dx)*.13;a.dy+=(ty-a.dy)*.13;ctx.beginPath();ctx.fillStyle='rgba(81,93,135,'+(.08+Math.abs(a.seed)*.055+mag*.012)+')';ctx.arc(a.x+a.dx,a.y+a.dy,1.05+mag*.035,0,Math.PI*2);ctx.fill()}if(!reduced.matches)raf=requestAnimationFrame(draw)}
onMounted(()=>{resize();window.addEventListener('resize',resize);window.addEventListener('pointermove',move,{passive:true});document.addEventListener('pointerleave',leave);draw(0)})
onUnmounted(()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',move);document.removeEventListener('pointerleave',leave)})
</script>
<template><canvas ref="canvas" class="star-field" aria-hidden="true"></canvas></template>
