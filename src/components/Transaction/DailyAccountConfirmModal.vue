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
  <ModalBase v-model="show" max-width="sm">
    <div class="p-5">
      <h2 class="text-lg font-bold tracking-wider mb-2 text-gray-900 dark:text-white">
        <i class="pi pi-exclamation-triangle" /> Confirmar cuenta
      </h2>
      <p class="text-sm text-gray-600 dark:text-neutral-300 mb-3">
        ¿Estás registrando esto en la cuenta?
      </p>
      <p class="text-2xl font-bold text-center text-gray-900 dark:text-white mb-2 py-3 px-2 rounded-lg bg-gray-100 dark:bg-neutral-800">
        {{ accountName }}
      </p>
      <p class="text-sm text-gray-600 dark:text-neutral-300 mb-5 text-center">
        ¿Estás seguro?
      </p>
      <div class="flex gap-3">
        <button
          type="button"
          class="flex-1 py-2 rounded-lg border border-gray-300 dark:border-neutral-600 text-gray-700 dark:text-neutral-200 hover:bg-gray-100 dark:hover:bg-neutral-700 transition"
          @click="show = false"
        >
          Cancelar
        </button>
        <button
          type="button"
          class="flex-1 py-2 rounded-lg border border-green-600 bg-green-600 text-white hover:bg-green-700 transition"
          @click="onConfirm"
        >
          Continuar
        </button>
      </div>
    </div>
  </ModalBase>
</template>
