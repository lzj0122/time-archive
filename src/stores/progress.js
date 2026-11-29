import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'

const STORAGE_KEY = 'time-archive:progress:v1'
const YEARS = ['1919', '1921', '1949', '1964', '1978', '2020']

function readList(value) {
  return [...new Set((Array.isArray(value) ? value : []).map(String).filter((year) => YEARS.includes(year)))]
}

function readStoredProgress() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    return {
      readEvents: readList(value.readEvents),
      askedEvents: readList(value.askedEvents),
      completedEvents: readList(value.completedEvents),
    }
  } catch {
    return { readEvents: [], askedEvents: [], completedEvents: [] }
  }
}

export const useProgressStore = defineStore('progress', () => {
  const stored = readStoredProgress()
  const readEvents = ref(stored.readEvents)
  const askedEvents = ref(stored.askedEvents)
  const completedEvents = ref(stored.completedEvents)
  const summitUnlocked = computed(() => completedEvents.value.length === YEARS.length)
  const nextIncompleteYear = computed(() => YEARS.find((year) => !completedEvents.value.includes(year)) || null)

  function markRead(year) {
    const id = String(year)
    if (YEARS.includes(id) && !readEvents.value.includes(id)) readEvents.value.push(id)
  }

  function markAsked(year) {
    const id = String(year)
    if (YEARS.includes(id) && !askedEvents.value.includes(id)) askedEvents.value.push(id)
  }

  function canComplete(year) {
    const id = String(year)
    return readEvents.value.includes(id) && askedEvents.value.includes(id)
  }

  function markCompleted(year) {
    const id = String(year)
    if (canComplete(id) && !completedEvents.value.includes(id)) completedEvents.value.push(id)
  }

  watch([readEvents, askedEvents, completedEvents], () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        readEvents: readEvents.value,
        askedEvents: askedEvents.value,
        completedEvents: completedEvents.value,
      }))
    } catch {
      return
    }
  }, { deep: true })

  return {
    readEvents,
    askedEvents,
    completedEvents,
    summitUnlocked,
    nextIncompleteYear,
    markRead,
    markAsked,
    canComplete,
    markCompleted,
  }
})
