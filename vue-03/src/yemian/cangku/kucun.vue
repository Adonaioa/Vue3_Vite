<template>
    <div class="kucun-container">
        <el-card>
            <template #header>
                <div class="card-header">
                    <span>当前库存</span>
                    <el-input v-model="searchText" placeholder="搜索物品名称或编号" style="width: 300px" clearable>
                        <template #prefix>
                            <el-icon>
                                <Search />
                            </el-icon>
                        </template>
                    </el-input>
                </div>
            </template>

            <!-- 统计卡片 -->
            <el-row :gutter="20" style="margin-bottom: 20px">
                <el-col :span="6">
                    <el-card class="stat-card">
                        <div class="stat-content">
                            <div class="stat-title">物品总数</div>
                            <div class="stat-value">{{ stats.totalItems }}</div>
                        </div>
                    </el-card>
                </el-col>
                <el-col :span="6">
                    <el-card class="stat-card">
                        <div class="stat-content">
                            <div class="stat-title">库存总量</div>
                            <div class="stat-value">{{ stats.totalStock.toLocaleString() }}</div>
                        </div>
                    </el-card>
                </el-col>
                <el-col :span="6">
                    <el-card class="stat-card warning">
                        <div class="stat-content">
                            <div class="stat-title">低库存预警</div>
                            <div class="stat-value">{{ stats.lowStock }}</div>
                        </div>
                    </el-card>
                </el-col>
                <el-col :span="6">
                    <el-card class="stat-card success">
                        <div class="stat-content">
                            <div class="stat-title">库存充足</div>
                            <div class="stat-value">{{ stats.normalStock }}</div>
                        </div>
                    </el-card>
                </el-col>
            </el-row>

            <!-- 库存列表 -->
            <el-table :data="filteredStockList" style="width: 100%" v-loading="loading">
                <el-table-column prop="itemCode" label="编号" width="120" />
                <el-table-column prop="itemName" label="物品名称" width="180" />
                <el-table-column prop="category" label="分类" width="120" />
                <el-table-column prop="specification" label="规格型号" />
                <el-table-column prop="unit" label="单位" width="80" />
                <el-table-column prop="currentStock" label="当前库存" width="100">
                    <template #default="scope">
                        <el-tag :type="scope.row.currentStock <= scope.row.minStock ? 'danger' : 'success'">
                            {{ scope.row.currentStock }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column prop="minStock" label="最低库存" width="100" />
                <el-table-column prop="location" label="存放位置" />
                <el-table-column label="状态" width="100">
                    <template #default="scope">
                        <el-tag v-if="scope.row.currentStock <= scope.row.minStock" type="danger">
                            库存不足
                        </el-tag>
                        <el-tag v-else type="success">正常</el-tag>
                    </template>
                </el-table-column>
                <el-table-column label="操作" width="120">
                    <template #default="scope">
                        <el-button size="small" type="primary" @click="handleDetail(scope.row)">
                            详情
                        </el-button>
                    </template>
                </el-table-column>
            </el-table>

            <!-- 分页 -->
            <div style="margin-top: 20px; text-align: center">
                <el-pagination v-model:current-page="currentPage" v-model:page-size="pageSize" :total="total"
                    :page-sizes="[10, 20, 50, 100]" layout="total, sizes, prev, pager, next, jumper"
                    @current-change="loadData" @size-change="loadData" />
            </div>
        </el-card>
    </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getStockList } from '@/api/warehouse'
import type { StockItem } from '@/types/api'

const searchText = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const stockList = ref<StockItem[]>([])
const total = ref(0)
const loading = ref(false)

// 统计数据
const stats = computed(() => {
    const totalItems = stockList.value.length
    const totalStock = stockList.value.reduce((sum, item) => sum + item.currentStock, 0)
    const lowStock = stockList.value.filter(item => item.currentStock <= item.minStock).length
    const normalStock = totalItems - lowStock
    return { totalItems, totalStock, lowStock, normalStock }
})

const filteredStockList = computed(() => {
    if (!searchText.value) {
        return stockList.value
    }
    return stockList.value.filter(
        (item) =>
            item.itemName.includes(searchText.value) || item.itemCode.includes(searchText.value)
    )
})

// 加载库存数据
const loadData = async () => {
    loading.value = true
    try {
        const res = await getStockList({ page: currentPage.value, size: pageSize.value })
        stockList.value = res.data.list
        total.value = res.data.total
    } catch (error) {
        ElMessage.error('加载数据失败')
    } finally {
        loading.value = false
    }
}

const handleDetail = (row: StockItem) => {
    ElMessage.info(`查看物品详情: ${row.itemName}`)
}

onMounted(() => {
    loadData()
})
</script>

<style scoped>
.kucun-container {
    padding: 20px;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 18px;
    font-weight: bold;
}

.stat-card {
    cursor: pointer;
    transition: transform 0.3s;
}

.stat-card:hover {
    transform: translateY(-5px);
}

.stat-card.warning {
    border-left: 4px solid #e6a23c;
}

.stat-card.success {
    border-left: 4px solid #67c23a;
}

.stat-content {
    text-align: center;
    padding: 10px 0;
}

.stat-title {
    font-size: 14px;
    color: #909399;
    margin-bottom: 10px;
}

.stat-value {
    font-size: 28px;
    font-weight: bold;
    color: #409eff;
}
</style>
