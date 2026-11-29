<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useEventStore } from '../stores/event'

const router = useRouter()
const eventStore = useEventStore()
const provinces = [
  { name: '华北', cities: ['北京', '天津'] },
  { name: '华东', cities: ['上海', '嘉兴', '杭州'] },
  { name: '西北', cities: ['新疆', '西安'] },
  { name: '华中', cities: ['武汉', '长沙'] },
  { name: '华南', cities: ['广州', '深圳'] },
  { name: '西南', cities: ['成都', '重庆'] },
]
const eventScopes = {
  1919: { province: '华北', city: '北京' },
  1921: { province: '华东', city: '上海' },
  1949: { province: '华北', city: '北京' },
  1964: { province: '西北', city: '新疆' },
  1978: { province: '华北', city: '北京' },
  2020: { province: '华北', city: '北京' },
}
const selectedProvince = ref('华北')
const selectedCity = ref('北京')
const activeId = ref('1919')
const cities = computed(() => provinces.find((province) => province.name === selectedProvince.value)?.cities || [])
const mapEvents = computed(() => {
  const offsets = new Map()
  return eventStore.events.map((event) => {
    const scope = eventScopes[event.id]
    const key = `${scope.province}-${scope.city}`
    const index = offsets.get(key) || 0
    offsets.set(key, index + 1)
    const angle = (index * Math.PI * 2) / 4 - Math.PI / 2
    const offset = index === 0 ? 0 : 4.5
    return {
      ...event,
      scope,
      x: 9 + ((event.location.lng - 73) / 62) * 82 + Math.cos(angle) * offset,
      y: 8 + ((54 - event.location.lat) / 36) * 78 + Math.sin(angle) * offset,
    }
  })
})
const cityEvents = computed(() => mapEvents.value.filter((event) => event.scope.province === selectedProvince.value && event.scope.city === selectedCity.value))
const activeEvent = computed(() => mapEvents.value.find((event) => event.id === activeId.value) || mapEvents.value[0])

function selectProvince() {
  selectedCity.value = cities.value[0]
  const first = cityEvents.value[0]
  if (first) activeId.value = first.id
}

function selectCity() {
  const first = cityEvents.value[0]
  if (first) activeId.value = first.id
}

function selectMarker(event) {
  activeId.value = event.id
  selectedProvince.value = event.scope.province
  selectedCity.value = event.scope.city
}

function openEvent(id) {
  router.push(`/event/${id}`)
}
</script>

<template>
  <section class="page map-page" aria-labelledby="map-title">
    <header class="map-heading">
      <div>
        <p class="eyebrow">THREE-SCOPE MAP / 山河坐标</p>
        <h1 id="map-title">从全国，到一省，<br /><em>再到一座城。</em></h1>
      </div>
      <p>选择省份与城市，查看六段历史发生的地理坐标。地图为项目自制的三维示意轮廓，不用于测绘或边界判断。</p>
    </header>

    <div class="map-layout">
      <div class="map-stage" aria-label="中国三维示意地图与六个事件标记">
        <div class="map-grid" aria-hidden="true"></div>
        <div class="map-plane">
          <svg viewBox="0 0 800 520" role="img" aria-label="中国示意轮廓">
            <defs>
              <linearGradient id="chinaFill" x1="0" y1="0" x2="1" y2="1">
                <stop stop-color="#315873" />
                <stop offset="1" stop-color="#102a40" />
              </linearGradient>
              <filter id="chinaGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="8" result="blur" />
                <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
            <path class="china-shadow" d="M120 150L170 110L230 120L260 80L320 95L350 60L410 85L450 55L500 90L550 80L590 120L650 110L690 150L730 190L700 230L740 270L710 310L670 300L650 350L610 390L570 420L530 400L500 430L460 410L420 440L380 420L340 450L300 420L260 430L230 390L190 380L170 340L130 320L110 270L80 240L100 200Z" />
            <path class="china-shape" filter="url(#chinaGlow)" d="M120 150L170 110L230 120L260 80L320 95L350 60L410 85L450 55L500 90L550 80L590 120L650 110L690 150L730 190L700 230L740 270L710 310L670 300L650 350L610 390L570 420L530 400L500 430L460 410L420 440L380 420L340 450L300 420L260 430L230 390L190 380L170 340L130 320L110 270L80 240L100 200Z" />
            <path class="china-contour" d="M150 180L280 150L390 210L520 160L660 220M190 300L340 260L470 320L620 280M280 390L410 350L550 390" />
          </svg>
          <button
            v-for="event in mapEvents"
            :key="event.id"
            class="map-marker"
            :class="{ 'is-active': event.id === activeId }"
            :style="{ left: `${event.x}%`, top: `${event.y}%` }"
            type="button"
            :aria-label="`${event.year} ${event.title}，${event.location.name}`"
            :aria-pressed="event.id === activeId"
            @click="selectMarker(event)"
          >
            <span>{{ event.year }}</span>
          </button>
        </div>
        <p class="map-attribution">示意地图 · Time Archive 自制 · 非测绘数据</p>
      </div>

      <aside class="map-scope" aria-label="省市下钻与事件详情">
        <div class="scope-selectors">
          <label>
            省份
            <select v-model="selectedProvince" @change="selectProvince">
              <option v-for="province in provinces" :key="province.name" :value="province.name">{{ province.name }}</option>
            </select>
          </label>
          <label>
            城市
            <select v-model="selectedCity" @change="selectCity">
              <option v-for="city in cities" :key="city" :value="city">{{ city }}</option>
            </select>
          </label>
        </div>

        <div class="scope-count">
          <span>{{ selectedProvince }} / {{ selectedCity }}</span>
          <strong>{{ cityEvents.length }} 份档案</strong>
        </div>

        <div v-if="cityEvents.length" class="scope-events">
          <button
            v-for="event in cityEvents"
            :key="event.id"
            class="scope-event"
            :class="{ 'is-active': event.id === activeId }"
            type="button"
            @click="selectMarker(event)"
          >
            <span>{{ event.year }}</span>
            <strong>{{ event.title }}</strong>
            <small>{{ event.location.name }}</small>
          </button>
        </div>
        <p v-else class="scope-empty">这一层暂无档案。可切换省份继续下钻。</p>

        <article v-if="activeEvent" class="scope-detail">
          <p class="eyebrow">ACTIVE ARCHIVE / {{ activeEvent.year }}</p>
          <h2>{{ activeEvent.title }} · {{ activeEvent.subtitle }}</h2>
          <p>{{ activeEvent.summary }}</p>
          <dl>
            <div><dt>坐标</dt><dd>{{ activeEvent.location.lng.toFixed(4) }}° E / {{ activeEvent.location.lat.toFixed(4) }}° N</dd></div>
            <div><dt>现场</dt><dd>{{ activeEvent.location.name }}</dd></div>
          </dl>
          <button class="button button-primary" type="button" @click="openEvent(activeEvent.id)">打开 {{ activeEvent.year }} 档案</button>
        </article>
      </aside>
    </div>
  </section>
</template>
