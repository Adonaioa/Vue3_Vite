<template>
    <div class="chuku-container">
        <div class="toolbar">
            <el-button type="primary" @click="dialogVisible = true">仓库出库</el-button>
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

        <!-- 最近出库记录 -->
        <el-card style="margin-top: 20px">
            <template #header>
                <span>最近出库记录</span>
            </template>
            <el-table :data="recentRecords" style="width: 100%" v-loading="loading">
                <el-table-column prop="itemCode" label="物品编号" />
                <el-table-column prop="itemName" label="物品名称" />
                <el-table-column prop="category" label="分类" />
                <el-table-column prop="specification" label="规格" />
                <el-table-column prop="unit" label="单位" width="90" />
                <el-table-column prop="quantity" label="数量" />
                <el-table-column prop="outboundDate" label="日期" />
                <el-table-column prop="receiver" label="领用人" />
                <el-table-column prop="reason" label="原因" />
            </el-table>
        </el-card>

        <!-- 出库对话框组件 -->
        <WarehouseRecordDialog v-model="dialogVisible" mode="outbound" :item-options="itemOptions"
            @submit="onDialogSubmit" @close="handleDialogClose" />
    </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { getStockList, addOutboundRecord, getOutboundList } from '@/api/warehouse'
import type { OutboundListItem, StockOption, OutboundAddPayload, InboundAddPayload } from '@/types/api'
import WarehouseRecordDialog from '@/components/WarehouseRecordDialog.vue'

const itemOptions = ref<StockOption[]>([])
const recentRecords = ref<OutboundListItem[]>([])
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

// 加载出库记录
const loadRecords = async () => {
    try {
        const res = await getOutboundList({ page: 1, size: 10, search: searchText.value })
        const mapped = res.data.list.map((r) => {
            const item = itemOptions.value.find(i => i.id === r.itemId)
            return {
                ...r,
                itemCode: r.itemCode ?? item?.itemCode ?? '',
                category: r.category ?? item?.category ?? '',
                specification: r.specification ?? item?.specification ?? '',
                unit: r.unit ?? item?.unit ?? ''
            }
        })
        recentRecords.value = categoryFilter.value
            ? mapped.filter(r => r.category === categoryFilter.value)
            : mapped
    } catch (error) {
        ElMessage.error('加载出库记录失败')
    }
}

onMounted(async () => {
    await loadItems()
    await loadRecords()
})

const onDialogSubmit = async (payload: OutboundAddPayload | InboundAddPayload) => {
    const data = payload as OutboundAddPayload
    loading.value = true
    try {
        // 补充 itemId（组件已回传）直接调用
        await addOutboundRecord(data)
        ElMessage.success('出库成功')
        dialogVisible.value = false
        await loadRecords()
    } catch (error) {
        ElMessage.error('出库失败')
    } finally {
        loading.value = false
    }
}

const handleDialogClose = () => { }

const handleSearchInput = () => {
    loadRecords()
}
</script>

<style scoped>
.chuku-container {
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
