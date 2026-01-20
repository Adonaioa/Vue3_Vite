<template>
    <div class="tianjia-container">
        <div class="toolbar">
            <el-button type="primary" @click="openDialog">添加物品</el-button>
            <el-button type="info" @click="downloadTemplate" :disabled="importLoading">下载模板</el-button>
            <el-upload :show-file-list="false" accept=".csv,.xlsx,.xls" :before-upload="handleBeforeUpload"
                :http-request="handleImport" :disabled="importLoading">
                <el-button type="success" :loading="importLoading">批量导入</el-button>
            </el-upload>
            <el-input v-model="searchText" placeholder="搜索物品名称或编号" clearable style="width: 240px" @clear="loadItems"
                @input="handleSearchInput">
                <template #prefix>
                    <el-icon>
                        <Search />
                    </el-icon>
                </template>
            </el-input>
            <el-select v-model="categoryFilter" placeholder="分类筛选" clearable style="width: 160px" @change="loadItems">
                <el-option v-for="cat in categoryOptions" :key="cat" :label="cat" :value="cat" />
            </el-select>
        </div>

        <!-- 已添加物品列表 -->
        <el-card>
            <template #header>
                <span>物品列表</span>
            </template>
            <el-table :data="filteredItemList" style="width: 100%" v-loading="loading">
                <el-table-column prop="itemCode" label="编号" width="120" />
                <el-table-column prop="itemName" label="名称" />
                <el-table-column prop="category" label="分类" />
                <el-table-column prop="specification" label="规格" />
                <el-table-column prop="unit" label="单位" width="80" />
                <el-table-column prop="minStock" label="最低库存预警" width="140" />
                <el-table-column prop="currentStock" label="当前库存" width="100" />
                <el-table-column prop="remark" label="备注" width="200" />
                <el-table-column label="操作" width="150">
                    <template #default="scope">
                        <el-button size="small" type="primary" @click="handleEdit(scope.row)">
                            编辑
                        </el-button>
                        <el-button size="small" type="danger" @click="handleDelete(scope.row)">
                            删除
                        </el-button>
                    </template>
                </el-table-column>
            </el-table>
        </el-card>

        <!-- 添加/编辑弹窗 -->
        <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px" @close="handleDialogClose"
            :close-on-click-modal="false">
            <el-form :model="form" label-width="120px" :rules="rules" ref="formRef">
                <el-form-item label="物品名称" prop="itemName">
                    <el-input v-model="form.itemName" placeholder="请输入物品名称" />
                </el-form-item>

                <el-form-item label="物品编号" prop="itemCode">
                    <el-input v-model="form.itemCode" placeholder="请输入物品编号" />
                </el-form-item>

                <el-form-item label="物品分类" prop="category">
                    <el-select v-model="form.category" placeholder="请选择分类" style="width: 100%" filterable>
                        <el-option v-for="cat in categoryOptions" :key="cat" :label="cat" :value="cat" />
                    </el-select>
                </el-form-item>

                <el-form-item label="规格型号">
                    <el-input v-model="form.specification" placeholder="请输入规格型号" />
                </el-form-item>

                <el-form-item label="单位">
                    <el-select v-model="form.unit" placeholder="请选择单位" style="width: 100%">
                        <el-option label="个" value="个" />
                        <el-option label="件" value="件" />
                        <el-option label="台" value="台" />
                        <el-option label="箱" value="箱" />
                        <el-option label="套" value="套" />
                    </el-select>
                </el-form-item>

                <el-form-item label="初始库存">
                    <el-input-number v-model="form.initialStock" :min="0" :max="10000" />
                </el-form-item>

                <el-form-item label="最低库存预警">
                    <el-input-number v-model="form.minStock" :min="0" :max="1000" />
                </el-form-item>

                <el-form-item label="存放位置">
                    <el-input v-model="form.location" placeholder="请输入存放位置" />
                </el-form-item>

                <el-form-item label="备注">
                    <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注信息" />
                </el-form-item>
            </el-form>

            <template #footer>
                <el-button @click="handleDialogClose">取消</el-button>
                <el-button type="primary" @click="handleSubmit">保存</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script lang="ts" setup>
import { reactive, ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { UploadRequestOptions, UploadFile } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { getStockList, addStockItem, updateStockItem, deleteStockItem, importStock } from '@/api/warehouse'
import type { StockItem } from '@/types/api'

interface ImportResult {
    created: number
    updated: number
    errors: string[]
}

const formRef = ref()
const dialogVisible = ref(false)
const searchText = ref('')
const categoryFilter = ref('')
const importLoading = ref(false)

const form = reactive({
    itemName: '',
    itemCode: '',
    category: '',
    specification: '',
    unit: '个',
    initialStock: 0,
    minStock: 10,
    location: '',
    remark: ''
})

const rules = {
    itemName: [{ required: true, message: '请输入物品名称', trigger: 'blur' }],
    itemCode: [{ required: true, message: '请输入物品编号', trigger: 'blur' }],
    category: [{ required: true, message: '请选择分类', trigger: 'change' }]
}

const itemList = ref<StockItem[]>([])
const loading = ref(false)
const editingId = ref('')

const dialogTitle = computed(() => editingId.value ? '编辑物品' : '添加物品')
const categoryOptions = computed(() => {
    const set = new Set<string>()
    itemList.value.forEach(i => { if (i.category) set.add(i.category) })
    return Array.from(set)
})

const filteredItemList = computed(() => {
    return itemList.value.filter(item => {
        const matchSearch = !searchText.value
            || item.itemName.includes(searchText.value)
            || item.itemCode.includes(searchText.value)
        const matchCategory = !categoryFilter.value || item.category === categoryFilter.value
        return matchSearch && matchCategory
    })
})

// 加载物品列表
const loadItems = async () => {
    loading.value = true
    try {
        const res = await getStockList({ page: 1, size: 200 })
        itemList.value = res.data.list
    } catch (error) {
        ElMessage.error('加载物品列表失败')
    } finally {
        loading.value = false
    }
}

const handleSubmit = () => {
    formRef.value.validate(async (valid: boolean) => {
        if (!valid) return

        loading.value = true
        try {
            if (editingId.value) {
                await updateStockItem(editingId.value, {
                    itemName: form.itemName,
                    itemCode: form.itemCode,
                    category: form.category,
                    specification: form.specification,
                    unit: form.unit,
                    currentStock: form.initialStock,
                    minStock: form.minStock,
                    location: form.location,
                    remark: form.remark
                })
                ElMessage.success('更新成功')
            } else {
                await addStockItem({
                    itemName: form.itemName,
                    itemCode: form.itemCode,
                    category: form.category,
                    specification: form.specification,
                    unit: form.unit,
                    currentStock: form.initialStock,
                    minStock: form.minStock,
                    location: form.location,
                    remark: form.remark
                })
                ElMessage.success('添加成功')
            }
            loadItems()
            handleDialogClose()
        } catch (error) {
            ElMessage.error(editingId.value ? '更新失败' : '添加失败')
        } finally {
            loading.value = false
        }
    })
}

const handleBeforeUpload = (file: File) => {
    const lower = file.name.toLowerCase()
    const isAllowed = lower.endsWith('.csv') || lower.endsWith('.xlsx') || lower.endsWith('.xls')
    const isLt5M = file.size / 1024 / 1024 < 5

    if (!isAllowed) {
        ElMessage.warning('仅支持上传 CSV / XLSX / XLS 文件')
        return false
    }

    if (!isLt5M) {
        ElMessage.warning('文件大小不能超过 5MB')
        return false
    }
    return true
}

const handleImport = async (options: UploadRequestOptions) => {
    const { file, onError, onSuccess } = options
    if (!(file instanceof File)) return
    const formData = new FormData()
    formData.append('file', file)

    importLoading.value = true
    try {
        const res = await importStock(formData)
        const result = res.data as ImportResult | null

        if (!result) {
            ElMessage.warning('导入完成，但未返回结果')
            await loadItems()
            onSuccess && onSuccess({})
            return
        }

        // 构建详细提示信息
        const messages: string[] = []
        if (result.created > 0) messages.push(`新增 ${result.created} 条`)
        if (result.updated > 0) messages.push(`更新 ${result.updated} 条`)
        if (result.errors && result.errors.length > 0) {
            messages.push(`失败 ${result.errors.length} 条`)
            ElMessage.warning({
                message: `导入完成: ${messages.join('，')}。错误详情: ${result.errors.join('；')}`,
                duration: 5000,
                showClose: true
            })
        } else {
            ElMessage.success(`导入成功: ${messages.join('，')}`)
        }

        await loadItems()
        onSuccess && onSuccess({})
    } catch (error) {
        ElMessage.error('导入失败')
        onError && onError(error as any)
    } finally {
        importLoading.value = false
    }
}

const downloadTemplate = () => {
    // 按后端要求使用蛇形命名列
    const headers = ['item_code', 'item_name', 'category', 'specification', 'unit', 'initial_stock', 'current_stock', 'min_stock', 'location', 'remark']
    const sample = ['ITEM-001', '示例物品', '电子产品', '型号A', '个', '100', '100', '10', 'A库位', '示例备注']
    const csv = [headers, sample]
        .map(row => row.map(col => `"${String(col).replace(/"/g, '""')}"`).join(','))
        .join('\r\n')
    const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = '库存导入模板.csv'
    link.click()
    URL.revokeObjectURL(url)
}

const resetForm = () => {
    formRef.value?.resetFields()
    editingId.value = ''
}

const handleEdit = (row: StockItem) => {
    editingId.value = row.id || ''
    form.itemName = row.itemName
    form.itemCode = row.itemCode
    form.category = row.category
    form.specification = row.specification
    form.unit = row.unit
    form.initialStock = row.currentStock
    form.minStock = row.minStock
    form.location = row.location
    form.remark = row.remark || ''
    dialogVisible.value = true
}

const handleDelete = (row: StockItem) => {
    ElMessageBox.confirm(`确定删除物品 "${row.itemName}" 吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(async () => {
        loading.value = true
        try {
            await deleteStockItem(row.id!)
            ElMessage.success('删除成功')
            loadItems()
        } catch (error) {
            ElMessage.error('删除失败')
        } finally {
            loading.value = false
        }
    }).catch(() => { })
}

onMounted(() => {
    loadItems()
})

const openDialog = () => {
    resetForm()
    dialogVisible.value = true
}

const handleDialogClose = () => {
    dialogVisible.value = false
    resetForm()
}

const handleSearchInput = () => {
    loadItems()
}
</script>

<style scoped>
.tianjia-container {
    padding: 20px;
}

.toolbar {
    display: flex;
    gap: 12px;
    align-items: center;
    margin-bottom: 16px;
}
</style>
