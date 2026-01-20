<template>
    <div class="ruku-container">
        <div class="toolbar">
            <el-button type="primary" @click="dialogVisible = true">仓库入库</el-button>
            <el-input v-model="searchText" placeholder="搜索物品名称" clearable style="width: 220px" @clear="loadRecords"
                @input="handleSearchInput">
                <template #prefix>
                    <el-icon>
                        <Search />
                    </el-icon>
                </template>
            </el-input>
            <el-select v-model="categoryFilter" placeholder="分类筛选" clearable style="width: 160px" @change="loadRecords">
                <el-option v-for="cat in categoryOptions" :key="cat" :label="cat" :value="cat" />
            </el-select>
        </div>

        <!-- 最近入库记录 -->
        <el-card style="margin-top: 20px">
            <template #header>
                <span>最近入库记录</span>
            </template>
            <el-table :data="recentRecords" style="width: 100%" v-loading="loading">
                <el-table-column prop="itemCode" label="物品编号" />
                <el-table-column prop="itemName" label="物品名称" />
                <el-table-column prop="category" label="分类" />
                <el-table-column prop="specification" label="规格" />
                <el-table-column prop="unit" label="单位" width="90" />
                <el-table-column prop="quantity" label="数量" />
                <el-table-column prop="inboundDate" label="日期" />
                <el-table-column prop="operatorName" label="入库人" />
                <el-table-column prop="supplier" label="供应商" />
                <el-table-column prop="remark" label="备注" />
            </el-table>
        </el-card>

        <!-- 入库对话框组件 -->
        <WarehouseRecordDialog v-model="dialogVisible" mode="inbound" :item-options="itemOptions"
            @submit="onDialogSubmit as any" @close="handleDialogClose" />
    </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { getStockList, addInboundRecord, getInboundList } from '@/api/warehouse'
import type { InboundListItem, StockOption, InboundAddPayload } from '@/types/api'
import WarehouseRecordDialog from '@/components/WarehouseRecordDialog.vue'

const itemOptions = ref<StockOption[]>([])
const recentRecords = ref<InboundListItem[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const searchText = ref('')
const categoryFilter = ref('')

const categoryOptions = computed(() => {
    const set = new Set<string>()
    itemOptions.value.forEach(i => { if (i.category) set.add(i.category) })
    return Array.from(set)
})


// 加载物品列表
const loadItems = async () => {
    try {
        const res = await getStockList({ page: 1, size: 100 })
        itemOptions.value = res.data.list
    } catch (error) {
        ElMessage.error('加载物品列表失败')
    }
}

// 加载入库记录
const loadRecords = async () => {
    try {
        const res = await getInboundList({ page: 1, size: 10, search: searchText.value })
        const mapped = res.data.list.map((r) => {
            const item = itemOptions.value.find(i => i.id === r.itemId)
            return {
                ...r,
                itemCode: r.itemCode ?? item?.itemCode ?? '',
                category: r.category ?? item?.category ?? '',
                specification: r.specification ?? item?.specification ?? '',
                unit: r.unit ?? item?.unit ?? '',
                operatorName: r.operatorName ?? ''
            }
        })
        recentRecords.value = categoryFilter.value
            ? mapped.filter(r => r.category === categoryFilter.value)
            : mapped
    } catch (error) {
        ElMessage.error('加载入库记录失败')
    }
}

const onDialogSubmit = async (payload: InboundAddPayload) => {
    loading.value = true
    try {
        await addInboundRecord(payload)
        ElMessage.success('入库成功')
        dialogVisible.value = false
        await loadRecords()
    } catch (error) {
        ElMessage.error('入库失败')
    } finally {
        loading.value = false
    }
}

const handleDialogClose = () => {
    dialogVisible.value = false
}

onMounted(async () => {
    await loadItems()
    await loadRecords()
})

const handleSearchInput = () => {
    // 简单防抖可留给后续，如需可接入 lodash
    loadRecords()
}

</script>

<style scoped>
.ruku-container {
    padding: 20px;
}

.card-header {
    font-size: 18px;
    font-weight: bold;
}

.toolbar {
    display: flex;
    gap: 12px;
    align-items: center;
    height: 50px;
}
</style>