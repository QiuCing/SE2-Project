import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const globalLoading = ref(false)

  function setLoading(loading: boolean) {
    globalLoading.value = loading
  }

  return { globalLoading, setLoading }
})
