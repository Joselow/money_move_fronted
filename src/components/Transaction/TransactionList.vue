<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { lastRoute } from '@/router';

import CommonLoader from '@/commons/CommonLoader.vue';
import EmptyRecords from '@/commons/EmptyRecords.vue';

import { exportTransactionsToExcel } from '@/helpers/exportExcel';
import { copyTransactionsToClipboard } from '@/helpers/exportTsv';
import { toast } from 'vue-sonner';
import { currentDate, formatOnlyHours, formatFullDateText, formatDate, dateSeparateBy, addDays } from '@/utils/date';
import { formatCurrency } from '@/utils/format';

import { useTransaction } from '@/composables/useTransaction';
import { useConfig   } from '@/composables/useConfig';


import { TRANSACTION_TYPE } from '@/constants/transaction';
import type { TransactionItem } from '@/interfaces';

const { config } = useConfig()

const { transactions, getTransactions, reloadTransactions, filters, 
    loadingTransactions, getTransactionsToExport } = useTransaction()


const router = useRouter()

start()


/*COMENTADO PORQUE NO SE USA */
// const handleUpdateFilters = (newFilters: Partial<typeof filters>) => {
//     Object.assign(filters, newFilters)
//     reloadTransactions()
// }

// const handleClearFilters = () => {
//     clearFilters()
//     reloadTransactions()
// }


// Helper function to get transaction type styling
const getTransactionTypeStyle = (type: string) => {
    return type === TRANSACTION_TYPE.INFLOW ? 'text-emerald-600' : 'text-red-500'
}

// Helper function to get category icon (you can customize this based on your categories)
const getCategoryIcon = (category: string) => {
    const icons: Record<string, string> = {
        'comida': '🍽️',
        'transporte': '🚗',
        'entretenimiento': '🎬',
        'compras': '🛍️',
        'salud': '🏥',
        'educacion': '📚',
        'salario': '💼',
    }
    return icons[category?.toLowerCase()] || '📋'
}


const dateInput = ref<HTMLInputElement | null>(null)
const dateEndInput = ref<HTMLInputElement | null>(null)

const changeDate = async () => {
  if (!dateInput.value) return
  dateInput.value.showPicker()
}

const handleChangeDate = async (e: Event) => {
  const target = e.target as HTMLInputElement

  if (!target.value) {
    filters.startDate = currentDate()
  }

  reloadForDateFilter()
}

const handleChangeEndDate = async () => {
    reloadForDateFilter()
}

const changeEndDate = async () => {
  if (!dateEndInput.value) return
  dateEndInput.value.showPicker()
}

const handleLoadMore = () => {  
    if (filters.offset !== undefined && filters.limit !== undefined) {
        filters.offset += filters.limit
    }
    getTransactions()
}

const editTransaction = (transaction: TransactionItem) => {
    localStorage.setItem('LOCAL_STORAGE_SAVE_TRANSAC_ITEM', JSON.stringify(transaction))

    const isDiferentDate = filters.startDate !== currentDate()
    
    router.push({
        name: transaction.type === TRANSACTION_TYPE.INFLOW ? 'Inflow' : 'Outflow', 
        params: { id: transaction.id }, 
        // si esdiferente incluir este query param, sino nada
        query: isDiferentDate ? { date: filters.startDate } : {}
    })
}


function getDateFromForwardQueryParams () {
    console.log({lastRoute});
    
    if (!lastRoute) return null

    const url = new URL(lastRoute as string, window.location.origin);
    const date = url.searchParams.get('date');

   return date
}

function start () {
    const date = getDateFromForwardQueryParams()
    filters.startDate = date ?? currentDate()
    filters.offset = 0
    getTransactions()
}

const handleExportExcel = async () => {
    const transactions = await getTransactionsToExport()
    const fileName = buildFileName()
    exportTransactionsToExcel(transactions, fileName)
}

const handleCopyTsv = async () => {
    const exportTransactions = await getTransactionsToExport()

    if (!exportTransactions.length) {
        toast.error('No hay transacciones para copiar')
        return
    }

    try {
        const copied = await copyTransactionsToClipboard(exportTransactions)
        if (copied) {
            toast.success('TSV copiado al portapapeles')
        } else {
            toast.error('No se pudo copiar al portapapeles')
        }
    } catch {
        toast.error('No se pudo copiar al portapapeles')
    }
}

const buildFileName = () => {
    let dateText = ''
    if (filters.startDate && filters.endDate) {
        dateText = `${dateSeparateBy(filters.startDate)}_${dateSeparateBy(filters.endDate)}`
    } else {
        dateText = `${dateSeparateBy(filters.startDate ?? currentDate)}`  
    }

    return `Money_move_Transactions_${dateText}`
}

/*COMENTADO PORQUE NO SE USA */
// const renderAdvancedFilter = ref(false)

// const toogleAdvancedFilters = async () => {
//     renderAdvancedFilter.value = !renderAdvancedFilter.value

//     if (categories.value.length < 1) {
//         getCategories()
//     }

//     if (renderAdvancedFilter.value) {
//         document.body.style.overflow = 'hidden';
//     } else {
//         document.body.style.overflow = 'auto';
//     }
// }

const formatTransactionDate = (transaction: TransactionItem) => {
    if (filters.startDate && filters.endDate) {
        return `${formatDate(transaction.date)} ${formatOnlyHours(transaction.createdAt)}`
    }
    return formatOnlyHours(transaction.createdAt)
}

const formatFilterDate = (date: string, prefijo: string = '') => {
    if (filters.startDate && filters.endDate) {
        return   `${prefijo} ${formatDate(date)}`
    }
    return formatFullDateText(date)
}

const removeFilterEndDate = async () => {
    filters.endDate = null
    reloadForDateFilter()
}

function reloadForDateFilter() {
    filters.offset = 0
    transactions.value = []
    getTransactions()
}

function shiftStartDate(days: number) {
    filters.startDate = addDays(filters.startDate, days)
    reloadForDateFilter()
}

function shiftEndDate(days: number) {
    const base = filters.endDate ?? filters.startDate
    filters.endDate = addDays(base, days)
    reloadForDateFilter()
}

const dateNavButtonClass =
    'inline-flex shrink-0 items-center justify-center w-8 h-8 rounded-full border border-neutral-700/35 bg-neutral-900/30 text-neutral-500 hover:text-neutral-300 hover:bg-neutral-800/50 hover:border-neutral-600/40 transition-colors cursor-pointer'

const dateNavIconClass = 'text-[10px] leading-none'



</script>

<template>
    <CommonLoader v-if="loadingTransactions"/>

    <!-- COMENTADO PORQUE NO SE USA LOS FILTROS AVANZADOS -->
    <!-- <TransactionFilters v-if="renderAdvancedFilter" 
        :categories="categories"
        :filters="filters"
        @clearFilters="handleClearFilters"
        @update-filters="handleUpdateFilters"
    >
        <template #actions>
            <button
                @click="toogleAdvancedFilters"
                class="cursor-pointer px-6 py-2 text-md bg-red-500  rounded-xl hover:bg-red-600 transition-colors"
            >
                <i class="pi pi-times"></i>
                CERRAR 
            </button>
        </template>

    </TransactionFilters> -->
    <div class="min-h-screen">
        <!-- Sticky Header Section -->
        <div class="sticky top-0 z-10 bg-neutral-950  shadow-lg border-neutral-950">
            <!-- Transactions Title -->
            <h1 class="text-xl font-bold tracking-wider mb-2 text-white">Transacciones</h1>
            
            <!-- Date Header Card -->
            <section class="shadow-lg rounded-xl py-2 text-white shadow-lg">
                <div class="flex justify-between items-center">
                    <div class="w-full leading-none flex gap-5 flex justify-between ">
                        <div class="flex gap-3 flex-wrap">
                            <div class="flex items-center gap-1">
                                <button
                                    type="button"
                                    :class="dateNavButtonClass"
                                    title="Día anterior"
                                    @click="shiftStartDate(-1)"
                                >
                                    <i class="pi pi-chevron-left" :class="dateNavIconClass" />
                                </button>
                                <input ref="dateInput" class="text-sm hidden" type="date" v-model="filters.startDate"
                                    @change="handleChangeDate"
                                >
                                <div
                                    @click="changeDate"
                                >
                                    <span class="inline-block text-sm cursor-pointer hover:bg-neutral-600 bg-neutral-700/50 rounded-full px-3 py-2 min-w-[7rem] text-center"
                                    >
                                        {{ formatFilterDate(filters.startDate, 'Del ') }}
                                        <i class="ml-1 pi pi-pencil"></i>
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    :class="dateNavButtonClass"
                                    title="Día siguiente"
                                    @click="shiftStartDate(1)"
                                >
                                    <i class="pi pi-chevron-right" :class="dateNavIconClass" />
                                </button>
                            </div>
                            <div class="flex items-center gap-1">
                                <button
                                    v-if="filters.endDate"
                                    type="button"
                                    :class="dateNavButtonClass"
                                    title="Día anterior"
                                    @click="shiftEndDate(-1)"
                                >
                                    <i class="pi pi-chevron-left" :class="dateNavIconClass" />
                                </button>
                                <input ref="dateEndInput" class="text-sm hidden" type="date" v-model="filters.endDate"
                                    @change="handleChangeEndDate"
                                >
                                <div @click="changeEndDate">
                                    <template v-if="filters.endDate">
                                        <span class="inline-block text-sm cursor-pointer hover:bg-indigo-800 bg-indigo-800/70 rounded-full px-3 py-2 min-w-[7rem] text-center">
                                            {{ formatFilterDate(filters.endDate, 'Al ') }}
                                            <i class="ml-1 pi pi-pencil"></i>
                                        </span>
                                    </template>
                                    <template v-else>
                                        <span class="cursor-pointer text-indigo-400 inline-flex items-center justify-center hover:bg-indigo-600/60 rounded-full px-3 py-2 min-w-[7rem] min-h-[2.25rem]">
                                            <i class="pi pi-calendar-plus text-lg"></i>
                                        </span>
                                    </template>
                                </div>
                                <button
                                    v-if="filters.endDate"
                                    type="button"
                                    :class="dateNavButtonClass"
                                    title="Día siguiente"
                                    @click="shiftEndDate(1)"
                                >
                                    <i class="pi pi-chevron-right" :class="dateNavIconClass" />
                                </button>
                                <button
                                    v-if="filters.endDate"
                                    type="button"
                                    title="Borrar fecha"
                                    class="inline-flex shrink-0 items-center justify-center w-9 h-9 rounded-lg cursor-pointer hover:bg-red-900/60 hover:text-white text-red-500 border border-red-600/60 transition-colors"
                                    @click="removeFilterEndDate"
                                >
                                    <i class="pi pi-calendar-times text-lg" />
                                </button>
                            </div>
                        </div>
                        <!-- <div>
                            <span class="inline-block px-3 py-2"
                                @click="toogleAdvancedFilters"
                            >
                                <i class="pi pi-cog"></i>
                            </span>
                        </div> -->
                    </div>
                </div>
            </section>
        </div>
        <div class="my-3 flex justify-between gap-2">
            <button class="me-2 text-xs cursor-pointer border border-blue-600 bg-blue-900/80 text-white font-bold hover:bg-blue-600/50 shadow-lg 
                px-6 py-1 rounded-lg  transition-colors font-medium"
                @click="reloadTransactions"
            >
                <i class="pi pi-refresh"></i>  RECARGAR
            </button>
            <div class="flex gap-2">
                <button class="text-xs cursor-pointer border border-green-600 text-white font-bold hover:bg-green-600/50 shadow-lg 
                    px-4 py-1 rounded-lg transition-colors font-medium"
                    @click="handleExportExcel"
                >
                    <i class="pi pi-file-excel"></i> EXCEL
                </button>
                <button class="text-xs cursor-pointer border border-indigo-600 text-white font-bold hover:bg-indigo-600/50 shadow-lg 
                    px-4 py-1 rounded-lg transition-colors font-medium"
                    @click="handleCopyTsv"
                >
                    <i class="pi pi-copy"></i> Copiar TSV
                </button>
            </div>
        </div>

        <!-- Content Area -->
        <div class="space-y-4" v-if="transactions.length">
            <!-- Transaction Cards Grid -->
            <div class="grid gap-2">
                <div 
                    v-for="transaction in transactions" 
                    :key="transaction.id"
                    @click="editTransaction(transaction)"
                    class=" rounded-xl shadow-md border border-2 border-gray-600 py-2 px-4 hover:shadow-lg transition-all duration-200 hover:border-gray-300 group"
                >
                    <!-- Transaction Header -->
                    <div class="flex items-center justify-between">
                        <div class="flex items-center  space-x-3">
                            <div class="text-center bg-white rounded-full w-7 h-7 transition-colors">
                                <span class="text-lg">{{ getCategoryIcon(transaction.categoryName) }}</span>
                            </div>
                            <div>
                                <p class="text-xs text-gray-500">
                                    {{ transaction.categoryName || 'Sin categoría' }}
                                </p>
                            </div>
                        </div>
                        <div class="text-right">
                            <p 
                                class="font-bold text-lg"
                                :class="getTransactionTypeStyle(transaction.type)"
                            >
                               {{ config.account?.currency ?? '$' }} {{ transaction.type === TRANSACTION_TYPE.INFLOW ? '' : '-' }} {{ formatCurrency(Math.abs(transaction.amount)) }}
                            </p>
                        </div>
                    </div>

                    <!-- Transaction Details -->
                    <div class="mt-1">
                        <div class="flex justify-between items-center text-sm"
                            v-if="transaction.description"
                        >
                            <span class="text-gray-white font-medium">
                                {{ transaction.description }}
                            </span>
                        </div>
                        
                        <!-- Transaction Type Badge -->
                        <div class="leading-none flex justify-between items-center">                        
                            <!-- Action Menu (Optional) -->
                            <div class="pt-1 leading-none text-sm font-bold text-gray-400">
                                <!-- {{ formatDate(transaction.date) }}  -->
                                {{ formatTransactionDate(transaction) }}
                             </div>
                            <!-- <button class="cursor-pointer text-md text-gray-400 mb-0 pb-0 hover:text-white px-3 rounded-full hover:scale-105 transition-colors"
                             @click="editTransaction(transaction)"
                            >
                                <i class="pi pi-external-link"></i>
                            </button> -->
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Empty State -->
        <div v-else class="mt-10">
            <EmptyRecords message="No hay movimientos para esta fecha"/>
        </div>
        
        <!-- load more-->
        <div class="text-center mt-2 mb-18">
            <button class="cursor-pointer border border-gray-600 text-white font-bold hover:bg-gray-600/50 shadow-lg 
                px-6 py-2 rounded-lg  transition-colors font-medium"
                @click="handleLoadMore"
            >
                <!-- <i class="pi pi-refresh"></i>  -->
                Cargar mas...
            </button>
        </div>
      
    </div>
</template>

<style scoped>
</style>