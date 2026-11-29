import { onBeforeUnmount, ref, watch } from 'vue'
import { Howl, Howler } from 'howler'

export function useAmbientAudio(media, settings) {
  const audioState = ref('ready')
  const videoPlaying = ref(false)
  let sound = null
  let unlocked = false
  let conversationDucked = false

  function updateVolume() {
    if (settings.muted) return
    sound?.volume(conversationDucked ? 0.04 : videoPlaying.value ? 0.032 : 0.16)
  }

  function createSound() {
    sound?.unload()
    sound = null
    if (!media.value?.localPath) return
    audioState.value = settings.muted ? 'muted' : 'ready'
    sound = new Howl({
      src: [media.value.localPath],
      format: ['wav'],
      loop: true,
      html5: true,
      volume: settings.muted ? 0 : 0.16,
      onplay: () => { audioState.value = settings.muted ? 'muted' : 'playing' },
      onloaderror: () => { audioState.value = 'unavailable' },
    })
    sound.mute(settings.muted)
  }

  function unlock() {
    if (!sound || unlocked) return
    unlocked = true
    if (!settings.muted) sound.play()
  }

  function toggleMuted() {
    settings.muted = !settings.muted
    sound?.mute(settings.muted)
    if (!settings.muted) unlock()
    audioState.value = settings.muted ? 'muted' : audioState.value
  }

  function duckAmbient() {
    conversationDucked = true
    unlock()
    updateVolume()
  }

  function restoreAmbient() {
    conversationDucked = false
    updateVolume()
  }

  function setVideoPlaying(playing) {
    videoPlaying.value = playing
    updateVolume()
  }

  watch(() => media.value?.localPath, createSound, { immediate: true })
  watch(() => settings.muted, (muted) => {
    sound?.mute(muted)
    audioState.value = muted ? 'muted' : audioState.value
  })
  window.addEventListener('pointerdown', unlock, { once: true })
  window.addEventListener('keydown', unlock, { once: true })
  onBeforeUnmount(() => {
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
    sound?.unload()
    Howler.unload()
  })

  return { audioState, videoPlaying, toggleMuted, duckAmbient, restoreAmbient, setVideoPlaying }
}
