<template>
    <div class="kucun-container">
        <el-card v-loading="loading">
            <template #header>
                <div class="card-header">
                    <span>当前库存</span>
                    <div class="header-actions">
                        <el-input v-model="searchText" placeholder="搜索物品名称或编号" style="width: 300px; margin-right: 10px"
                            clearable @input="handleSearch">
                            <template #prefix>
                                <el-icon>
                                    <Search />
                                </el-icon>
                            </template>
                        </el-input>
                        <el-button type="primary" @click="handleRefresh">
                            <el-icon>
                                <Refresh />
                            </el-icon>
                            刷新
                        </el-button>
                    </div>
                </div>
            </template>

            <!-- 统计卡片 -->
            <el-row :gutter="20" style="margin-bottom: 20px">
                <el-col :span="6">
                    <el-card class="stat-card">
                        <div class="stat-content">
                            <div class="stat-title">物品总数</div>
                            <div class="stat-value">{{ statistics.totalItems }}</div>
                        </div>
                    </el-card>
                </el-col>
                <el-col :span="6">
                    <el-card class="stat-card">
                        <div class="stat-content">
                            <div class="stat-title">库存总量</div>
                            <div class="stat-value">{{ statistics.totalStock }}</div>
                        </div>
                    </el-card>
                </el-col>
                <el-col :span="6">
                    <el-card class="stat-card warning">
                        <div class="stat-content">
                            <div class="stat-title">低库存预警</div>
                            <div class="stat-value">{{ statistics.lowStock }}</div>
                        </div>
                    </el-card>
                </el-col>
                <el-col :span="6">
                    <el-card class="stat-card success">
                        <div class="stat-content">
                            <div class="stat-title">库存充足</div>
                            <div class="stat-value">{{ statistics.normalStock }}</div>
                        </div>
                    </el-card>
                </el-col>
            </el-row>

            <!-- 库存列表 -->
            <el-table :data="stockList" style="width: 100%" border>
                <el-table-column prop="itemCode" label="编号" width="120" />
                <el-table-column prop="itemName" label="物品名称" width="180" />
                <el-table-column prop="category" label="分类" width="120" />
                <el-table-column prop="specification" label="规格型号" show-overflow-tooltip />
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
                <el-table-column label="操作" width="120" fixed="right">
                    <template #default="scope">
                        <el-button size="small" type="primary" @click="handleDetail(scope.row)">
                            详情
                        </el-button>
                    </template>
                </el-table-column>
            </el-table>

            <!-- 分页 -->
            <div style="margin-top: 20px; text-align: center">
                <el-pagination v-model:current-page="pagination.page" v-model:page-size="pagination.size"
                    :total="pagination.total" :page-sizes="[10, 20, 50, 100]"
                    layout="total, sizes, prev, pager, next, jumper" @current-change="handlePageChange"
                    @size-change="handleSizeChange" />
            </div>
        </el-card>
    </div>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getStockList } from '@/api/warehouse'
import type { StockItem } from '@/types/api'

// 状态管理
const loading = ref(false)
const searchText = ref('')
const stockList = ref<StockItem[]>([])

const pagination = reactive({
    page: 1,
    size: 10,
    total: 0
})

// 统计数据
const statistics = computed(() => {
    const totalItems = stockList.value.length
    const totalStock = stockList.value.reduce((sum, item) => sum + item.currentStock, 0)
    const lowStock = stockList.value.filter((item) => item.currentStock <= item.minStock).length
    const normalStock = totalItems - lowStock

    return {
        totalItems,
        totalStock,
        lowStock,
        normalStock
    }
})

// 加载库存数据
const loadStockData = async () => {
    loading.value = true
    try {
        const response = await getStockList({
            page: pagination.page,
            size: pagination.size
        })

        if (response.code === 200) {
            stockList.value = response.data.list
            pagination.total = response.data.total
        }
    } catch (error) {
        console.error('加载库存数据失败:', error)
        ElMessage.error('加载数据失败')
    } finally {
        loading.value = false
    }
}

// 搜索
const handleSearch = () => {
    // TODO: 实现搜索功能
    if (searchText.value) {
        // 可以调用搜索API或前端过滤
        console.log('搜索:', searchText.value)
    } else {
        loadStockData()
    }
}

// 刷新
const handleRefresh = () => {
    searchText.value = ''
    pagination.page = 1
    loadStockData()
}

// 分页变化
const handlePageChange = (page: number) => {
    pagination.page = page
    loadStockData()
}

const handleSizeChange = (size: number) => {
    pagination.size = size
    pagination.page = 1
    loadStockData()
}

// 查看详情
const handleDetail = (row: StockItem) => {
    ElMessage.info(`查看物品详情: ${row.itemName}`)
    // TODO: 打开详情对话框或跳转详情页
}

// 初始化
onMounted(() => {
    loadStockData()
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

.header-actions {
    display: flex;
    align-items: center;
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
