<script setup>
import {ref} from 'vue'
const loaded=ref(false),failed=ref(false)
defineProps({item:{type:Object,required:true},category:{type:String,default:'projects'}})
</script>
<template>
  <div :class="['preview-art',category,item.id||'']">
    <div v-if="item.image" class="preview-media" :class="{loading:!loaded&&!failed}"><img :src="item.image" :alt="item.name" :class="{loaded}" @load="loaded=true" @error="failed=true"><span v-if="failed">Image unavailable</span></div>
    <div v-else-if="category==='certificates'" class="certificate-sheet" aria-hidden="true"><div class="certificate-border"><span class="certificate-seal"></span><i>Certificate</i><span class="certificate-rule"></span><span class="certificate-rule short"></span><small>{{item.name || 'Preview sertifikat'}}</small></div></div>
    <div v-else-if="item.id==='focus'" class="project-sample focus-sample"><div class="sample-top"><b>focus.</b><span>Session</span></div><div class="sample-main"><span>TIME TO FOCUS</span><strong>25:00</strong><small>Start session</small></div></div>
    <div v-else-if="item.id==='palette'" class="project-sample palette-sample"><div class="sample-top"><b>rouge.</b><span>Color library</span></div><div class="sample-main"><b>Color study.</b><div class="sample-swatches"><i v-for="c in ['#401723','#783044','#a75a62','#d6a4a5','#f0e0da']" :key="c" :style="{background:c}"></i></div><span>From deep wine to soft blush</span></div></div>
    <div v-else-if="item.id==='notes'" class="project-sample notes-sample"><div class="sample-top"><b>my study.</b><span>Tasks</span></div><div class="sample-main"><b>Today.</b><div class="sample-task"><i></i> Review catatan</div><div class="sample-task"><i></i> Selesaikan latihan</div><div class="sample-task"><i></i> Siapkan materi</div></div></div>
    <div v-else class="preview-blank"><span>{{item.name}}</span><i></i><i></i></div>
  </div>
</template>
