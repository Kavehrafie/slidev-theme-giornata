<script setup lang="ts">
import { computed } from 'vue'
import artworks from 'virtual:giornata-artworks'

interface Props {
  id: string
  crop?: string
  caption?: 'none' | 'short' | 'full'
}

const props = withDefaults(defineProps<Props>(), { caption: 'full' })

const entry = artworks.urls[props.id]
const art = artworks.catalog[props.id]

const src = computed(() => (props.crop ? entry?.crops?.[props.crop] : entry?.url))
const text = computed(() => {
  if (props.caption === 'none') return ''
  if (props.caption === 'short') return art?.caption_short ?? ''
  return art?.caption_full ?? ''
})
</script>

<template>
  <figure
    :id="`artwork-${props.id}${props.crop ? '-' + props.crop : ''}`"
    :data-morph-id="props.id"
    class="artwork-figure"
  >
    <img v-if="src" :src="src" :alt="art?.caption_short || props.id">
    <p v-else class="g-c-warning text-center">
      <b>Error</b>: missing uploaded image: {{ props.id }}
    </p>
    <figcaption v-if="text">
      {{ text }}<span v-if="props.crop"> ({{ props.crop }})</span>
    </figcaption>
  </figure>
</template>
