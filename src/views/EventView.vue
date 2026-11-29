<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import mediumZoom from 'medium-zoom'
import DualAgentChat from '../components/DualAgentChat.vue'
import KnowledgeGraph from '../components/KnowledgeGraph.vue'
import DataPanel from '../components/DataPanel.vue'
import mediaManifest from '../data/media.json'
import { useEventStore } from '../stores/event'
import { useSettingsStore } from '../stores/settings'
import { useProgressStore } from '../stores/progress'
import { useAmbientAudio } from '../composables/useAmbientAudio'

const route = useRoute()
const eventStore = useEventStore()
const settingsStore = useSettingsStore()
const progress = useProgressStore()
const graphRef = ref(null)
const failedMedia = ref([])
let readObserver = null
let galleryZoom = null

const eventData = computed(() => eventStore.currentEvent)

const readingMinutes = computed(() => {
  const event = eventData.value
  if (!event?.deepDive) return null
  const dive = event.deepDive
  const text = [
    event.summary,
    ...event.facts.map((fact) => fact.text),
    event.letter.body,
    ...event.data.flatMap((item) => [item.label, String(item.value), item.unit]),
    ...event.graph.nodes.flatMap((node) => [node.name, node.description]),
    ...event.sources.map((source) => source.title),
    dive.lead,
    ...dive.sections.flatMap((section) => [section.title, section.body]),
    ...dive.timeline.map((item) => item.text),
    ...dive.terms.flatMap((item) => [item.term, item.definition]),
    ...dive.questions.flatMap((item) => [item.question, item.answer]),
  ]
  return Math.round(text.join('').replace(/\s/g, '').length / 350)
})

const mediaEntries = computed(() => {
  const event = eventData.value
  if (!event) return []

  const ids = [
    event.media.hero,
    ...event.media.gallery,
    event.media.video,
    event.audio.ambient,
  ].filter(Boolean)

  return ids.map((id) => mediaManifest[event.id]?.find((item) => item.id === id) || {
    id,
    status: 'missing',
    reason: '媒体清单中不存在该引用。',
  })
})

const heroMedia = computed(() => mediaEntries.value.find((item) => item.id === eventData.value?.media.hero))
const galleryMedia = computed(() => eventData.value?.media.gallery
  .map((id) => mediaEntries.value.find((item) => item.id === id))
  .filter(Boolean))
const auxiliaryMedia = computed(() => [eventData.value?.media.video, eventData.value?.audio.ambient]
  .filter(Boolean)
  .map((id) => mediaEntries.value.find((item) => item.id === id))
  .filter(Boolean))
const ambientMedia = computed(() => auxiliaryMedia.value.find((item) => item.type === 'audio'))
const { audioState, videoPlaying, toggleMuted, duckAmbient, restoreAmbient, setVideoPlaying } = useAmbientAudio(ambientMedia, settingsStore)

function initGalleryZoom() {
  galleryZoom?.detach()
  galleryZoom = mediumZoom('.media-gallery img', {
    margin: 24,
    background: 'rgba(7, 22, 34, .92)',
    scrollOffset: 72,
  })
}

watch(
  () => route.params.id,
  async (id) => {
    failedMedia.value = []
    readObserver?.disconnect()
    eventStore.setCurrentEvent(id)
    await nextTick()
    initGalleryZoom()
    const panel = document.querySelector('.deep-dive-panel')
    if (!panel || !eventData.value) return
    readObserver = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        progress.markRead(eventData.value.id)
        readObserver?.disconnect()
      }
    }, { threshold: 0.12 })
    readObserver.observe(panel)
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  readObserver?.disconnect()
  galleryZoom?.detach()
  galleryZoom = null
})

function handleAsked() {
  if (eventData.value) progress.markAsked(eventData.value.id)
  duckAmbient()
}

function completeArchive() {
  if (eventData.value) progress.markCompleted(eventData.value.id)
}

function mediaAvailable(item) {
  return item?.status === 'ready' && item.localPath && !failedMedia.value.includes(item.id)
}

function markMediaFailed(id) {
  if (!failedMedia.value.includes(id)) failedMedia.value.push(id)
}

function scrollToSource(id) {
  const target = document.getElementById(`source-${id}`)
  target?.scrollIntoView({
    behavior: settingsStore.reducedMotion ? 'auto' : 'smooth',
    block: 'center',
  })
  target?.focus({ preventScroll: true })
}

function handleCitations(ids) {
  graphRef.value?.highlightNodes(ids)
  restoreAmbient()
}
</script>

<template>
  <section v-if="eventData" class="page event-page" aria-labelledby="event-title">
    <header class="event-heading">
      <div class="event-heading__copy">
        <p class="eyebrow">EVENT ARCHIVE / {{ eventData.year }}</p>
        <div class="event-title-row">
          <h1 id="event-title">{{ eventData.title }}</h1>
          <span class="event-subtitle">{{ eventData.subtitle }}</span>
        </div>
        <p class="page-lead">{{ eventData.summary }}</p>
      </div>
      <div class="event-heading__aside">
        <RouterLink class="button button-quiet" to="/">返回时间山脊</RouterLink>
        <span>{{ eventData.location.name }}</span>
      </div>
    </header>

    <div class="archive-grid">
      <article class="archive-panel character-panel">
        <span class="panel-index">01</span>
        <h2>现场坐标</h2>
        <p>{{ eventData.location.name }}</p>
        <small class="coordinate">{{ eventData.location.lng.toFixed(4) }}° E / {{ eventData.location.lat.toFixed(4) }}° N</small>
      </article>

      <article class="archive-panel facts-panel">
        <span class="panel-index">02</span>
        <h2>史料事实</h2>
        <ol class="fact-list">
          <li v-for="(fact, index) in eventData.facts" :key="`${fact.sourceId}-${index}`">
            <span class="fact-number">{{ String(index + 1).padStart(2, '0') }}</span>
            <p>{{ fact.text }}</p>
            <button class="fact-source" type="button" @click="scrollToSource(fact.sourceId)">
              {{ fact.sourceId }}
            </button>
          </li>
        </ol>
      </article>

      <article class="archive-panel letter-panel">
        <span class="panel-index">03</span>
        <h2>第一人称信</h2>
        <div class="letter-meta">
          <strong>{{ eventData.letter.author }}</strong>
          <span>{{ eventData.letter.role }}</span>
          <time>{{ eventData.letter.date }}</time>
        </div>
        <blockquote class="letter-body">{{ eventData.letter.body }}</blockquote>
        <p class="letter-disclaimer">{{ eventData.letter.disclaimer }}</p>
      </article>

      <article class="archive-panel media-panel">
        <span class="panel-index">04</span>
        <h2>影像与声音</h2>
        <figure v-if="mediaAvailable(heroMedia)" class="media-figure media-figure--hero">
          <img
            :src="heroMedia.localPath"
            :alt="heroMedia.caption || heroMedia.title"
            decoding="async"
            @error="markMediaFailed(heroMedia.id)"
          >
          <figcaption>{{ heroMedia.caption || heroMedia.title }}</figcaption>
          <small>{{ heroMedia.credit }} · {{ heroMedia.license }}</small>
        </figure>
        <div v-else class="media-placeholder media-placeholder--hero" role="status">
          <strong>主视觉待补</strong>
          <span>{{ heroMedia?.reason || '尚未核实可使用的公版素材。' }}</span>
        </div>

        <div class="media-gallery">
          <template v-for="item in galleryMedia" :key="item.id">
            <figure v-if="mediaAvailable(item)" class="media-figure">
              <img
                :src="item.localPath"
                :alt="item.caption || item.title"
                loading="lazy"
                decoding="async"
                @error="markMediaFailed(item.id)"
              >
              <figcaption>{{ item.caption || item.title }}</figcaption>
              <small>{{ item.credit }} · {{ item.license }}</small>
            </figure>
            <div v-else class="media-placeholder" role="status">
              <strong>{{ item.title || '史料图待补' }}</strong>
              <span>{{ item.reason || '尚未核实可使用的公版素材。' }}</span>
            </div>
          </template>
        </div>

        <ul class="media-auxiliary">
          <li v-for="item in auxiliaryMedia" :key="item.id">
            <div class="media-auxiliary__meta">
              <span>{{ item.title || item.id }}</span>
              <strong :class="{ 'is-ready': item.status === 'ready' }">{{ item.status === 'ready' ? '已就绪' : '待补' }}</strong>
            </div>
            <video
              v-if="item.type === 'video' && mediaAvailable(item)"
              :src="item.localPath"
              controls
              playsinline
              preload="none"
              @play="setVideoPlaying(true)"
              @pause="setVideoPlaying(false)"
              @ended="setVideoPlaying(false)"
              @error="markMediaFailed(item.id)"
            >
              <track kind="captions" src="/media/events/archive-captions.vtt" srclang="zh" label="中文说明" default>
            </video>
            <div v-else-if="item.type === 'audio' && mediaAvailable(item)" class="ambient-control">
              <button class="button button-quiet" type="button" @click="toggleMuted">
                {{ settingsStore.muted ? '开启环境音' : '关闭环境音' }}
              </button>
              <span role="status">{{ videoPlaying ? '视频播放中，环境音已降低' : audioState === 'playing' ? '环境音播放中' : audioState === 'muted' ? '环境音已静音' : audioState === 'unavailable' ? '环境音暂不可用' : '首次操作后播放' }}</span>
            </div>
            <a v-if="item.type === 'video' && failedMedia.includes(item.id)" :href="item.localPath">视频无法播放，请直接打开文件</a>
            <p v-if="mediaAvailable(item)" class="media-auxiliary__caption">{{ item.caption }}</p>
            <small v-if="mediaAvailable(item)">{{ item.credit }} · {{ item.license }}</small>
          </li>
        </ul>
      </article>

      <article class="archive-panel data-panel">
        <span class="panel-index">05</span>
        <h2>档案数据</h2>
        <DataPanel :data="eventData.data" :title="`${eventData.title}档案数据`" @source="scrollToSource" />
        <dl class="data-list data-list--mobile">
          <div v-for="item in eventData.data" :key="`${item.label}-${item.year}`" class="data-item">
            <dt>{{ item.label }}</dt>
            <dd>
              <strong>{{ item.value }}{{ item.unit }}</strong>
              <span>{{ item.year }}</span>
              <button class="fact-source" type="button" @click="scrollToSource(item.sourceId)">
                {{ item.sourceId }}
              </button>
            </dd>
          </div>
        </dl>
      </article>

      <article class="archive-panel graph-panel">
        <span class="panel-index">06</span>
        <div class="panel-heading">
          <div>
            <h2>知识图谱</h2>
            <p>把事件放回人物、地点与思想的连接中。</p>
          </div>
          <span class="panel-tag">{{ eventData.graph.nodes.length }} NODES</span>
        </div>
        <KnowledgeGraph ref="graphRef" :graph="eventData.graph" :title="`${eventData.title}知识图谱`" />
      </article>

      <article class="archive-panel chat-panel">
        <span class="panel-index">07</span>
        <div class="panel-heading">
          <div>
            <h2>双声档案员</h2>
            <p>先听现场，再核对史料。两种声音，不互相代替。</p>
          </div>
          <span class="panel-tag panel-tag--accent">DEMO</span>
        </div>
        <DualAgentChat :event="eventData" @cite="handleCitations" @ask="handleAsked" />
      </article>

      <article v-if="eventData.deepDive" class="archive-panel deep-dive-panel">
        <span class="panel-index">08</span>
        <div class="panel-heading">
          <div>
            <h2>细读档案</h2>
            <p>从背景、过程到影响，把事实放回可理解的历史情境。</p>
          </div>
          <span class="panel-tag">约 {{ readingMinutes }} 分钟</span>
        </div>
        <p class="deep-dive-lead">{{ eventData.deepDive.lead }}</p>

        <div class="deep-dive-sections">
          <section v-for="(section, index) in eventData.deepDive.sections" :key="section.title">
            <span class="deep-dive-number">{{ String(index + 1).padStart(2, '0') }}</span>
            <h3>{{ section.title }}</h3>
            <p>{{ section.body }}</p>
            <div class="deep-dive-citations" aria-label="本节史料引用">
              <button
                v-for="sourceId in section.sourceIds"
                :key="sourceId"
                class="fact-source"
                type="button"
                @click="scrollToSource(sourceId)"
              >
                {{ sourceId }}
              </button>
            </div>
          </section>
        </div>

        <section class="deep-dive-block" aria-labelledby="deep-dive-timeline">
          <h3 id="deep-dive-timeline">时间坐标</h3>
          <ol class="deep-dive-timeline">
            <li v-for="item in eventData.deepDive.timeline" :key="`${item.year}-${item.text}`">
              <time>{{ item.year }}</time>
              <p>{{ item.text }}</p>
              <button class="fact-source" type="button" @click="scrollToSource(item.sourceId)">{{ item.sourceId }}</button>
            </li>
          </ol>
        </section>

        <section class="deep-dive-block" aria-labelledby="deep-dive-terms">
          <h3 id="deep-dive-terms">关键词</h3>
          <dl class="deep-dive-terms">
            <div v-for="item in eventData.deepDive.terms" :key="item.term">
              <dt>{{ item.term }}</dt>
              <dd>
                {{ item.definition }}
                <button v-if="item.sourceId" class="fact-source" type="button" @click="scrollToSource(item.sourceId)">{{ item.sourceId }}</button>
              </dd>
            </div>
          </dl>
        </section>

        <section class="deep-dive-block" aria-labelledby="deep-dive-questions">
          <h3 id="deep-dive-questions">理解与回看</h3>
          <ol class="deep-dive-questions">
            <li v-for="item in eventData.deepDive.questions" :key="item.question">
              <h4>{{ item.question }}</h4>
              <p>{{ item.answer }}</p>
              <div class="deep-dive-citations" aria-label="本回答史料引用">
                <button
                  v-for="sourceId in item.sourceIds"
                  :key="sourceId"
                  class="fact-source"
                  type="button"
                  @click="scrollToSource(sourceId)"
                >
                  {{ sourceId }}
                </button>
              </div>
            </li>
          </ol>
        </section>

        <section class="completion-box" aria-labelledby="completion-title">
          <div>
            <p class="eyebrow">ARCHIVE PROGRESS</p>
            <h3 id="completion-title">为这份档案留下一盏灯</h3>
            <p>读完细读区并向两位档案员提问后，即可完成本档。六档全部完成后，山顶镜头解锁。</p>
          </div>
          <div class="completion-state">
            <span :class="{ 'is-done': progress.readEvents.includes(eventData.id) }">
              {{ progress.readEvents.includes(eventData.id) ? '已读' : '待读' }}
            </span>
            <span :class="{ 'is-done': progress.askedEvents.includes(eventData.id) }">
              {{ progress.askedEvents.includes(eventData.id) ? '已问' : '待问' }}
            </span>
            <button
              class="button button-primary"
              type="button"
              :disabled="!progress.canComplete(eventData.id) || progress.completedEvents.includes(eventData.id)"
              @click="completeArchive"
            >
              {{ progress.completedEvents.includes(eventData.id) ? '本档已完成' : '完成本档' }}
            </button>
          </div>
        </section>
      </article>

      <article class="archive-panel source-panel" :class="{ 'source-panel--wide': eventData.deepDive }">
        <span class="panel-index">{{ eventData.deepDive ? '09' : '08' }}</span>
        <h2>史料来源</h2>
        <ul class="source-list">
          <li
            v-for="source in eventData.sources"
            :id="`source-${source.id}`"
            :key="source.id"
            tabindex="-1"
          >
            <span>{{ source.id }}</span>
            <div>
              <strong>{{ source.title }}</strong>
              <small>{{ source.author }} · {{ source.publisher }} · {{ source.year }}</small>
              <a v-if="source.url" :href="source.url" target="_blank" rel="noreferrer">查看来源</a>
            </div>
          </li>
        </ul>
      </article>
    </div>
  </section>
</template>
