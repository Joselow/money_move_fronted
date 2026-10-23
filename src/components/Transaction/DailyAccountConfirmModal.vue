<script setup lang="ts">
import ModalBase from '@/commons/ModalBase.vue'

defineProps<{
  accountName: string
}>()

const show = defineModel<boolean>({ default: false })

const emit = defineEmits<{
  confirm: []
}>()

function onConfirm() {
  emit('confirm')
  show.value = false
}
</script>

<template>
  <ModalBase v-model="show" max-width="md">
    <div
      class="relative overflow-hidden bg-neutral-900 border border-neutral-700/80 rounded-2xl shadow-2xl"
    >
      <div
        class="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-amber-500/80 via-amber-400 to-amber-600/80"
        aria-hidden="true"
      />

      <div class="p-8 sm:p-10 text-center">
        <div
          class="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-500/35 shadow-inner"
        >
          <i class="pi pi-exclamation-triangle text-4xl text-amber-400" aria-hidden="true" />
        </div>

        <h2 class="text-3xl sm:text-4xl font-bold tracking-wide text-amber-400 mb-8">
          Espera
        </h2>

        <p class="text-base sm:text-lg text-neutral-300 leading-relaxed mb-6 max-w-md mx-auto">
          La cuenta en la que estás registrando es
        </p>

        <div
          class="rounded-2xl border-2 border-neutral-700 bg-neutral-950/90 py-8 sm:py-10 px-6 mb-10 shadow-inner ring-1 ring-amber-500/20 max-w-lg mx-auto"
        >
          <p
            class="text-4xl sm:text-5xl font-bold text-amber-400 tracking-tight break-words leading-tight"
          >
            {{ accountName }}
          </p>
        </div>

        <div class="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
          <button
            type="button"
            class="flex-1 py-4 rounded-xl border-2 border-red-600 bg-red-600 text-white text-lg font-semibold hover:bg-red-700 hover:border-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:ring-offset-2 focus:ring-offset-neutral-900"
            @click="show = false"
          >
            Cancelar
          </button>
          <button
            type="button"
            class="flex-1 py-4 rounded-xl border-2 border-indigo-500 bg-indigo-500 text-white text-lg font-semibold hover:bg-indigo-600 hover:border-indigo-600 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:ring-offset-2 focus:ring-offset-neutral-900"
            @click="onConfirm"
          >
            Sí, confirmar
          </button>
        </div>
      </div>
    </div>
  </ModalBase>
</template>
