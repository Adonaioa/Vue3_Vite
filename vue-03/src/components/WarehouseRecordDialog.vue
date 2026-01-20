<template>
    <el-dialog v-model="visible" :title="dialogTitle" width="500px" @close="handleClose" :close-on-click-modal="false"
        :close-on-press-escape="false">
        <el-form ref="formRef" :model="form" :rules="formRules" label-width="120px" @submit.prevent>
            <!-- 物品选择 -->
            <el-form-item label="物品名称" prop="itemId">
                <el-select v-model="form.itemId" placeholder="请选择物品" style="width: 100%" filterable remote
                    :remote-method="handleItemSearch" :loading="itemSearching" :reserve-keyword="true"
                    @change="handleItemChange" clearable>
                    <el-option v-for="item in filteredItemOptions" :key="item.id" :label="getItemLabel(item)"
                        :value="item.id">
                        <div class="item-option">
                            <span class="item-name">{{ item.itemName }}</span>
                            <span v-if="item.specification" class="item-spec">
                                ({{ item.specification }})
                            </span>
                            <span class="item-category">{{ item.category }}</span>
                        </div>
                    </el-option>
                </el-select>
            </el-form-item>

            <!-- 数量输入 -->
            <el-form-item :label="quantityLabel" prop="quantity">
                <el-input-number v-model="form.quantity" :min="1" :max="1000" controls-position="right"
                    style="width: 100%" :disabled="!form.itemId" />
                <div v-if="form.unit" class="unit-display">
                    单位：{{ form.unit }}
                </div>
            </el-form-item>

            <!-- 日期选择 -->
            <el-form-item :label="dateLabel" prop="date">
                <el-date-picker v-model="form.date" type="date" placeholder="选择日期" style="width: 100%"
                    :format="dateFormat" :value-format="dateFormat" :disabled-date="disabledDate" />
            </el-form-item>

            <!-- 入库模式特有字段 -->
            <template v-if="isInboundMode">
                <el-form-item label="供应商" prop="supplier">
                    <el-input v-model="form.supplier" placeholder="请输入供应商名称" maxlength="100" show-word-limit />
                </el-form-item>

                <el-form-item label="备注">
                    <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注信息" maxlength="200"
                        show-word-limit />
                </el-form-item>
            </template>

            <!-- 出库模式特有字段 -->
            <template v-else>
                <el-form-item label="领用人" prop="receiver">
                    <el-select v-model="form.receiver" filterable remote placeholder="请输入领用人姓名或工号"
                        :remote-method="searchReceiver" :loading="receiverSearching" :reserve-keyword="true"
                        style="width: 100%" clearable @change="handleReceiverChange">
                        <el-option v-for="emp in receiverOptions" :key="emp.id" :value="emp.name"
                            :label="getReceiverLabel(emp)">
                            <div class="receiver-option">
                                <span class="receiver-name">{{ emp.name }}</span>
                                <span v-if="emp.workId" class="receiver-work-id">
                                    ({{ emp.workId }})
                                </span>
                                <span v-if="emp.department" class="receiver-department">
                                    - {{ emp.department }}
                                </span>
                            </div>
                        </el-option>
                    </el-select>
                </el-form-item>

                <el-form-item label="出库原因" prop="reason">
                    <el-input v-model="form.reason" placeholder="请输入出库原因" maxlength="200" show-word-limit />
                </el-form-item>
            </template>
        </el-form>

        <template #footer>
            <el-button @click="handleCancel" :disabled="submitting">
                取消
            </el-button>
            <el-button type="primary" @click="handleSubmit" :loading="submitting" :disabled="!form.itemId">
                {{ submitButtonText }}
            </el-button>
        </template>
    </el-dialog>
</template>

<script lang="ts" setup>
import {
    reactive,
    computed,
    watch,
    ref,
    nextTick,
    onUnmounted
} from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import type {
    StockOption,
    InboundAddPayload,
    OutboundAddPayload
} from '@/types/api'
import { getStockList } from '@/api/warehouse'
import { getEmployeeList } from '@/api/users'
import { debounce } from 'lodash-es'

interface ReceiverOption {
    id: string | number
    name: string
    workId?: string
    department?: string
}

const props = defineProps<{
    mode: 'inbound' | 'outbound'
    modelValue: boolean
    itemOptions: StockOption[]
}>()

const emit = defineEmits<{
    (e: 'update:modelValue', v: boolean): void
    (e: 'submit', payload: InboundAddPayload | OutboundAddPayload): void
    (e: 'close'): void
}>()

// Refs
const formRef = ref<FormInstance>()
const itemSearching = ref(false)
const receiverSearching = ref(false)
const submitting = ref(false)

// 计算属性
const visible = computed({
    get: () => props.modelValue,
    set: (v: boolean) => emit('update:modelValue', v)
})

const isInboundMode = computed(() => props.mode === 'inbound')
const dialogTitle = computed(() => isInboundMode.value ? '仓库入库' : '仓库出库')
const quantityLabel = computed(() => isInboundMode.value ? '入库数量' : '出库数量')
const dateLabel = computed(() => isInboundMode.value ? '入库日期' : '出库日期')
const submitButtonText = computed(() => isInboundMode.value ? '确认入库' : '确认出库')
const dateFormat = 'YYYY-MM-DD'

// Helpers
const formatDate = (date: Date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

// 表单数据
const form = reactive({
    itemCode: '',
    itemId: '',
    itemName: '',
    quantity: 1,
    date: formatDate(new Date()),
    category: '',
    specification: '',
    unit: '',
    // inbound
    supplier: '',
    remark: '',
    // outbound
    receiver: '',
    reason: ''
})

// 验证规则
const formRules: FormRules = {
    itemId: [
        { required: true, message: '请选择物品', trigger: 'blur' }
    ],
    quantity: [
        { required: true, message: '请输入数量', trigger: 'blur' },
        { type: 'number', min: 1, message: '数量必须大于0', trigger: 'blur' }
    ],
    date: [
        { required: true, message: '请选择日期', trigger: 'blur' }
    ],
    supplier: [
        { required: true, message: '请输入供应商', trigger: 'blur' }
    ],
    receiver: [
        { required: true, message: '请选择领用人', trigger: 'blur' }
    ],
    reason: [
        { required: true, message: '请输入出库原因', trigger: 'blur' }
    ]
}

// 数据
const filteredItemOptions = ref<StockOption[]>([])
const receiverOptions = ref<ReceiverOption[]>([])
const recentReceivers = ref<ReceiverOption[]>([])

// 防抖搜索函数
const debouncedItemSearch = debounce(async (query: string) => {
    if (!query.trim()) {
        filteredItemOptions.value = props.itemOptions
        return
    }

    try {
        const res = await getStockList({
            page: 1,
            size: 20,
            search: query.trim()
        })
        filteredItemOptions.value = res.data?.list || []
    } catch (error) {
        console.error('搜索物品失败:', error)
        // 失败时显示所有选项
        filteredItemOptions.value = props.itemOptions
    } finally {
        itemSearching.value = false
    }
}, 500)

const debouncedReceiverSearch = debounce(async (query: string) => {
    if (!query.trim()) {
        receiverOptions.value = recentReceivers.value
        return
    }

    try {
        const res = await getEmployeeList({ page: 1, size: 20, search: query.trim() })
        const mapped: ReceiverOption[] = (res.data?.list || [])
            .map((emp: any) => ({
                id: emp.id ?? emp.work_id ?? emp.workId,
                name: emp.name || emp.work_id || emp.workId,
                workId: emp.workId || emp.work_id,
                department: emp.department
            }))
            .filter((emp: ReceiverOption) => emp.id !== undefined && emp.name)

        receiverOptions.value = mapped

        mapped.forEach(emp => {
            const exists = recentReceivers.value.find(r => r.id === emp.id)
            if (!exists) {
                recentReceivers.value.unshift(emp)
            }
        })
        recentReceivers.value = recentReceivers.value.slice(0, 10)
    } catch (error) {
        console.error('搜索领用人失败:', error)
    } finally {
        receiverSearching.value = false
    }
}, 500)

// Watch
watch(() => props.modelValue, (v) => {
    if (v) {
        resetForm()
        loadInitialData()
    }
})

watch(() => props.itemOptions, (list) => {
    filteredItemOptions.value = list
}, { immediate: true })

// 方法
const resetForm = () => {
    Object.assign(form, {
        itemCode: '',
        itemId: '',
        itemName: '',
        quantity: 1,
        date: formatDate(new Date()),
        category: '',
        specification: '',
        unit: '',
        supplier: '',
        remark: '',
        receiver: '',
        reason: ''
    })

    // 重置表单验证
    nextTick(() => {
        formRef.value?.clearValidate()
    })
}

const getItemLabel = (item: StockOption): string => {
    const parts = [item.itemName]
    if (item.specification) parts.push(`(${item.specification})`)
    if (item.category) parts.push(`[${item.category}]`)
    return parts.join(' ')
}

const getReceiverLabel = (emp: ReceiverOption): string => {
    const parts = [emp.name || '']
    if (emp.workId) parts.push(`(${emp.workId})`)
    if (emp.department) parts.push(`- ${emp.department}`)
    return parts.join(' ')
}

const handleItemSearch = (query: string) => {
    itemSearching.value = true
    debouncedItemSearch(query)
}

const handleItemChange = (itemId: string) => {
    const item = (props.itemOptions.find(i => i.id === itemId)
        || filteredItemOptions.value.find(i => i.id === itemId)) as (StockOption & { currentStock?: number }) | undefined

    if (item) {
        form.itemCode = (item as any).itemCode || ''
        form.itemName = item.itemName || ''
        form.category = item.category || ''
        form.specification = item.specification || ''
        form.unit = item.unit || ''

        // 如果是出库，检查库存
        if (!isInboundMode.value) {
            checkStock(item)
        }
    } else {
        form.itemCode = ''
        form.itemName = ''
        form.category = ''
        form.specification = ''
        form.unit = ''
    }
}

const checkStock = (item: StockOption & { currentStock?: number }) => {
    // 这里可以添加库存检查逻辑
    if (typeof item.currentStock === 'number' && form.quantity > item.currentStock) {
        ElMessage.warning({
            message: `库存不足，当前库存：${item.currentStock}`,
            duration: 3000
        })
    }
}

const searchReceiver = (query: string) => {
    receiverSearching.value = true
    debouncedReceiverSearch(query)
}

const handleReceiverChange = (receiverName: string) => {
    const emp = receiverOptions.value.find(e => e.name === receiverName)
    if (emp && emp.workId) {
        // 可以记录选择的详细信息
        console.log('选择了领用人:', emp)
    }
}

const disabledDate = (time: Date) => {
    return time.getTime() > Date.now()
}

const loadInitialData = async () => {
    try {
        // 加载最近联系人
        const res = await getEmployeeList({ page: 1, size: 10 })
        recentReceivers.value = (res.data?.list || [])
            .map((emp: any) => ({
                id: emp.id ?? emp.work_id ?? emp.workId,
                name: emp.name || emp.work_id || emp.workId,
                workId: emp.workId || emp.work_id,
                department: emp.department
            }))
            .filter((emp: ReceiverOption) => emp.id !== undefined && emp.name)
            .slice(0, 5)
    } catch (error) {
        console.error('加载最近联系人失败:', error)
    }
}

const handleClose = () => {
    emit('close')
    resetForm()
}

const handleCancel = () => {
    ElMessageBox.confirm('确定要取消吗？未保存的数据将会丢失。', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        beforeClose: async (action, instance, done) => {
            if (action === 'confirm') {
                instance.confirmButtonLoading = true
                visible.value = false
                instance.confirmButtonLoading = false
            }
            done()
        }
    }).catch(() => { })
}

const handleSubmit = async () => {
    if (!formRef.value) return

    try {
        // 表单验证
        await formRef.value.validate()

        submitting.value = true

        // 构建提交数据
        const basePayload = {
            itemCode: form.itemCode,
            itemId: form.itemId,
            itemName: form.itemName,
            quantity: form.quantity,
            date: form.date,
            category: form.category,
            specification: form.specification,
            unit: form.unit
        }

        const payload = isInboundMode.value
            ? { ...basePayload, supplier: form.supplier, remark: form.remark }
            : { ...basePayload, receiver: form.receiver, reason: form.reason }

        // 发射提交事件
        emit('submit', payload)

        // 延迟关闭，让父组件处理成功后再关闭
        setTimeout(() => {
            visible.value = false
        }, 100)

    } catch (error: any) {
        if (error?.name !== 'ValidateError') {
            ElMessage.error('提交失败，请稍后重试')
        }
    } finally {
        submitting.value = false
    }
}

// 清理防抖函数
onUnmounted(() => {
    debouncedItemSearch.cancel()
    debouncedReceiverSearch.cancel()
})
</script>

<style scoped>
.item-option {
    display: flex;
    align-items: center;
    gap: 8px;
}

.item-name {
    font-weight: 500;
    color: #333;
}

.item-spec {
    color: #666;
    font-size: 0.9em;
}

.item-category {
    margin-left: auto;
    color: #999;
    font-size: 0.85em;
    background: #f0f0f0;
    padding: 2px 6px;
    border-radius: 3px;
}

.receiver-option {
    display: flex;
    align-items: center;
    gap: 6px;
}

.receiver-name {
    font-weight: 500;
    color: #333;
}

.receiver-work-id {
    color: #666;
    font-size: 0.9em;
}

.receiver-department {
    margin-left: auto;
    color: #999;
    font-size: 0.85em;
}

.unit-display {
    font-size: 12px;
    color: #666;
    margin-top: 4px;
}

:deep(.el-select-dropdown__item) {
    padding: 8px 12px;
}

:deep(.el-select-dropdown__item.hover) {
    background-color: #f5f7fa;
}

:deep(.el-dialog__body) {
    padding: 20px;
}

:deep(.el-form-item) {
    margin-bottom: 20px;
}

:deep(.el-form-item__label) {
    font-weight: 500;
}
</style>