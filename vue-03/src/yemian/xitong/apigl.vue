<template>
    <div class="api-container">
        <el-card>
            <template #header>
                <div class="card-header">
                    <span>API 接口管理</span>
                    <el-button type="primary" @click="handleAddApi">
                        <el-icon>
                            <Plus />
                        </el-icon>
                        添加接口
                    </el-button>
                </div>
            </template>

            <!-- 搜索栏 -->
            <el-form :inline="true" :model="searchForm" class="search-form">
                <el-form-item label="接口名称">
                    <el-input v-model="searchForm.name" placeholder="请输入接口名称" clearable />
                </el-form-item>
                <el-form-item label="请求方法">
                    <el-select v-model="searchForm.method" placeholder="请选择" clearable>
                        <el-option label="GET" value="GET" />
                        <el-option label="POST" value="POST" />
                        <el-option label="PUT" value="PUT" />
                        <el-option label="DELETE" value="DELETE" />
                    </el-select>
                </el-form-item>
                <el-form-item label="状态">
                    <el-select v-model="searchForm.status" placeholder="请选择" clearable>
                        <el-option label="启用" value="enabled" />
                        <el-option label="禁用" value="disabled" />
                    </el-select>
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="handleSearch">
                        <el-icon>
                            <Search />
                        </el-icon>
                        搜索
                    </el-button>
                    <el-button @click="handleReset">重置</el-button>
                </el-form-item>
            </el-form>

            <!-- API列表 -->
            <el-table :data="filteredApiList" style="width: 100%" border>
                <el-table-column type="index" label="序号" width="60" />
                <el-table-column prop="name" label="接口名称" width="180" />
                <el-table-column prop="path" label="接口路径" width="250" />
                <el-table-column prop="method" label="请求方法" width="100">
                    <template #default="scope">
                        <el-tag :type="scope.row.method === 'GET'
                            ? 'success'
                            : scope.row.method === 'POST'
                                ? 'primary'
                                : scope.row.method === 'PUT'
                                    ? 'warning'
                                    : 'danger'
                            ">
                            {{ scope.row.method }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column prop="description" label="描述" show-overflow-tooltip />
                <el-table-column prop="category" label="分类" width="120" />
                <el-table-column label="状态" width="100">
                    <template #default="scope">
                        <el-switch v-model="scope.row.enabled" active-text="启用" inactive-text="禁用"
                            @change="handleStatusChange(scope.row)" />
                    </template>
                </el-table-column>
                <el-table-column label="操作" width="350" fixed="right">
                    <template #default="scope">
                        <el-button size="small" type="primary" @click="handleEdit(scope.row)">
                            编辑
                        </el-button>
                        <el-button size="small" type="success" @click="handleTest(scope.row)">
                            测试
                        </el-button>
                        <el-button size="small" type="warning" @click="handleView(scope.row)">
                            详情
                        </el-button>
                        <el-button size="small" type="danger" @click="handleDelete(scope.row)">
                            删除
                        </el-button>
                    </template>
                </el-table-column>
            </el-table>

            <!-- 分页 -->
            <div style="margin-top: 20px; text-align: center">
                <el-pagination v-model:current-page="currentPage" v-model:page-size="pageSize"
                    :total="filteredApiList.length" :page-sizes="[10, 20, 50, 100]"
                    layout="total, sizes, prev, pager, next, jumper" />
            </div>
        </el-card>

        <!-- 添加/编辑API对话框 -->
        <el-dialog v-model="dialogVisible" :title="dialogTitle" width="700px" @close="handleDialogClose">
            <el-form :model="apiForm" :rules="rules" ref="formRef" label-width="120px">
                <el-form-item label="接口名称" prop="name">
                    <el-input v-model="apiForm.name" placeholder="请输入接口名称" />
                </el-form-item>

                <el-form-item label="接口路径" prop="path">
                    <el-input v-model="apiForm.path" placeholder="如: /api/user/list" />
                </el-form-item>

                <el-form-item label="请求方法" prop="method">
                    <el-radio-group v-model="apiForm.method">
                        <el-radio label="GET">GET</el-radio>
                        <el-radio label="POST">POST</el-radio>
                        <el-radio label="PUT">PUT</el-radio>
                        <el-radio label="DELETE">DELETE</el-radio>
                    </el-radio-group>
                </el-form-item>

                <el-form-item label="接口分类" prop="category">
                    <el-select v-model="apiForm.category" placeholder="请选择分类">
                        <el-option label="用户管理" value="用户管理" />
                        <el-option label="仓库管理" value="仓库管理" />
                        <el-option label="系统管理" value="系统管理" />
                        <el-option label="数据统计" value="数据统计" />
                    </el-select>
                </el-form-item>

                <el-form-item label="接口描述">
                    <el-input v-model="apiForm.description" type="textarea" :rows="3" placeholder="请输入接口描述" />
                </el-form-item>

                <el-form-item label="请求参数">
                    <el-input v-model="apiForm.params" type="textarea" :rows="4"
                        placeholder='JSON格式，如: {"page": 1, "size": 10}' />
                </el-form-item>

                <el-form-item label="请求头">
                    <el-input v-model="apiForm.headers" type="textarea" :rows="3"
                        placeholder='JSON格式，如: {"Authorization": "Bearer token"}' />
                </el-form-item>

                <el-form-item label="响应示例">
                    <el-input v-model="apiForm.response" type="textarea" :rows="5" placeholder='JSON格式响应示例' />
                </el-form-item>

                <el-form-item label="超时时间(ms)">
                    <el-input-number v-model="apiForm.timeout" :min="1000" :max="60000" :step="1000" />
                </el-form-item>

                <el-form-item label="权限标识">
                    <el-input v-model="apiForm.permission" placeholder="如: api:user:list" />
                </el-form-item>

                <el-form-item label="是否需要认证">
                    <el-switch v-model="apiForm.requireAuth" />
                </el-form-item>
            </el-form>

            <template #footer>
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" @click="handleSubmit">确定</el-button>
            </template>
        </el-dialog>

        <!-- 查看详情对话框 -->
        <el-dialog v-model="viewDialogVisible" title="API详情" width="700px">
            <el-descriptions :column="2" border>
                <el-descriptions-item label="接口名称" :span="2">
                    {{ viewApi.name }}
                </el-descriptions-item>
                <el-descriptions-item label="接口路径" :span="2">
                    {{ viewApi.path }}
                </el-descriptions-item>
                <el-descriptions-item label="请求方法">{{ viewApi.method }}</el-descriptions-item>
                <el-descriptions-item label="分类">{{ viewApi.category }}</el-descriptions-item>
                <el-descriptions-item label="描述" :span="2">
                    {{ viewApi.description }}
                </el-descriptions-item>
                <el-descriptions-item label="请求参数" :span="2">
                    <pre>{{ viewApi.params }}</pre>
                </el-descriptions-item>
                <el-descriptions-item label="请求头" :span="2">
                    <pre>{{ viewApi.headers }}</pre>
                </el-descriptions-item>
                <el-descriptions-item label="响应示例" :span="2">
                    <pre>{{ viewApi.response }}</pre>
                </el-descriptions-item>
                <el-descriptions-item label="超时时间">
                    {{ viewApi.timeout }}ms
                </el-descriptions-item>
                <el-descriptions-item label="需要认证">
                    {{ viewApi.requireAuth ? '是' : '否' }}
                </el-descriptions-item>
                <el-descriptions-item label="权限标识" :span="2">
                    {{ viewApi.permission || '-' }}
                </el-descriptions-item>
                <el-descriptions-item label="状态">
                    <el-tag :type="viewApi.enabled ? 'success' : 'danger'">
                        {{ viewApi.enabled ? '启用' : '禁用' }}
                    </el-tag>
                </el-descriptions-item>
            </el-descriptions>
        </el-dialog>

        <!-- 测试API对话框 -->
        <el-dialog v-model="testDialogVisible" title="测试API接口" width="800px">
            <el-form label-width="120px">
                <el-form-item label="接口地址">
                    <el-input v-model="testApi.fullUrl" readonly />
                </el-form-item>
                <el-form-item label="请求方法">
                    <el-tag>{{ testApi.method }}</el-tag>
                </el-form-item>
                <el-form-item label="请求参数">
                    <el-input v-model="testParams" type="textarea" :rows="4" placeholder="JSON格式" />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="handleSendRequest">发送请求</el-button>
                </el-form-item>
                <el-form-item label="响应结果">
                    <el-input v-model="testResult" type="textarea" :rows="10" readonly placeholder="响应结果将显示在这里" />
                </el-form-item>
            </el-form>
        </el-dialog>
    </div>
</template>

<script lang="ts" setup>
import { reactive, ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'

interface ApiConfig {
    id?: string
    name: string
    path: string
    method: string
    category: string
    description?: string
    params?: string
    headers?: string
    response?: string
    timeout: number
    permission?: string
    requireAuth: boolean
    enabled: boolean
}

const currentPage = ref(1)
const pageSize = ref(10)
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const testDialogVisible = ref(false)
const dialogTitle = ref('添加接口')
const formRef = ref()

const searchForm = reactive({
    name: '',
    method: '',
    status: ''
})

const apiList = ref<ApiConfig[]>([
    {
        id: '1',
        name: '获取库存列表',
        path: '/api/warehouse/stock/list',
        method: 'GET',
        category: '仓库管理',
        description: '获取当前所有库存信息',
        params: '{"page": 1, "size": 10}',
        headers: '{"Authorization": "Bearer token"}',
        response: '{"code": 200, "data": [], "message": "success"}',
        timeout: 5000,
        permission: 'warehouse:stock:list',
        requireAuth: true,
        enabled: true
    },
    {
        id: '2',
        name: '添加入库记录',
        path: '/api/warehouse/inbound/add',
        method: 'POST',
        category: '仓库管理',
        description: '添加新的入库记录',
        params: '{"itemName": "物品A", "quantity": 100, "supplier": "供应商"}',
        headers: '{"Content-Type": "application/json"}',
        response: '{"code": 200, "message": "添加成功"}',
        timeout: 5000,
        permission: 'warehouse:inbound:add',
        requireAuth: true,
        enabled: true
    },
    {
        id: '3',
        name: '获取用户列表',
        path: '/api/user/list',
        method: 'GET',
        category: '用户管理',
        description: '获取系统用户列表',
        params: '{"page": 1, "size": 20}',
        headers: '{"Authorization": "Bearer token"}',
        response: '{"code": 200, "data": {"list": [], "total": 0}}',
        timeout: 3000,
        permission: 'user:list',
        requireAuth: true,
        enabled: true
    },
    {
        id: '4',
        name: '删除用户',
        path: '/api/user/delete',
        method: 'DELETE',
        category: '用户管理',
        description: '删除指定用户',
        params: '{"userId": "123"}',
        headers: '{"Authorization": "Bearer token"}',
        response: '{"code": 200, "message": "删除成功"}',
        timeout: 3000,
        permission: 'user:delete',
        requireAuth: true,
        enabled: false
    }
])

const apiForm = reactive<ApiConfig>({
    name: '',
    path: '',
    method: 'GET',
    category: '',
    description: '',
    params: '',
    headers: '',
    response: '',
    timeout: 5000,
    permission: '',
    requireAuth: true,
    enabled: true
})

const viewApi = ref<ApiConfig>({
    name: '',
    path: '',
    method: '',
    category: '',
    timeout: 5000,
    requireAuth: false,
    enabled: true
})

const testApi = ref({
    fullUrl: '',
    method: ''
})
const testParams = ref('')
const testResult = ref('')

const rules = {
    name: [{ required: true, message: '请输入接口名称', trigger: 'blur' }],
    path: [{ required: true, message: '请输入接口路径', trigger: 'blur' }],
    method: [{ required: true, message: '请选择请求方法', trigger: 'change' }],
    category: [{ required: true, message: '请选择接口分类', trigger: 'change' }]
}

const filteredApiList = computed(() => {
    let list = apiList.value
    if (searchForm.name) {
        list = list.filter((item) => item.name.includes(searchForm.name))
    }
    if (searchForm.method) {
        list = list.filter((item) => item.method === searchForm.method)
    }
    if (searchForm.status) {
        list = list.filter((item) =>
            searchForm.status === 'enabled' ? item.enabled : !item.enabled
        )
    }
    return list
})

const handleAddApi = () => {
    dialogTitle.value = '添加接口'
    dialogVisible.value = true
}

const handleEdit = (row: ApiConfig) => {
    dialogTitle.value = '编辑接口'
    Object.assign(apiForm, row)
    dialogVisible.value = true
}

const handleView = (row: ApiConfig) => {
    viewApi.value = { ...row }
    viewDialogVisible.value = true
}

const handleTest = (row: ApiConfig) => {
    testApi.value = {
        fullUrl: `http://localhost:3000${row.path}`,
        method: row.method
    }
    testParams.value = row.params || ''
    testResult.value = ''
    testDialogVisible.value = true
}

const handleSendRequest = () => {
    ElMessage.info('正在发送请求...')
    setTimeout(() => {
        testResult.value = JSON.stringify(
            {
                code: 200,
                data: { message: '这是模拟响应数据' },
                timestamp: new Date().getTime()
            },
            null,
            2
        )
        ElMessage.success('请求成功')
    }, 1000)
}

const handleDelete = (row: ApiConfig) => {
    ElMessageBox.confirm(`确定要删除接口 "${row.name}" 吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(() => {
        const index = apiList.value.findIndex((item) => item.id === row.id)
        if (index > -1) {
            apiList.value.splice(index, 1)
            ElMessage.success('删除成功')
        }
    })
}

const handleStatusChange = (row: ApiConfig) => {
    ElMessage.success(`接口已${row.enabled ? '启用' : '禁用'}`)
}

const handleSearch = () => {
    ElMessage.info('搜索中...')
}

const handleReset = () => {
    searchForm.name = ''
    searchForm.method = ''
    searchForm.status = ''
}

const handleSubmit = () => {
    formRef.value.validate((valid: boolean) => {
        if (valid) {
            if (apiForm.id) {
                const index = apiList.value.findIndex((item) => item.id === apiForm.id)
                if (index > -1) {
                    apiList.value[index] = { ...apiForm }
                }
                ElMessage.success('编辑成功')
            } else {
                apiList.value.push({
                    ...apiForm,
                    id: Date.now().toString()
                })
                ElMessage.success('添加成功')
            }
            dialogVisible.value = false
        }
    })
}

const handleDialogClose = () => {
    formRef.value?.resetFields()
    Object.assign(apiForm, {
        name: '',
        path: '',
        method: 'GET',
        category: '',
        description: '',
        params: '',
        headers: '',
        response: '',
        timeout: 5000,
        permission: '',
        requireAuth: true,
        enabled: true
    })
}
</script>

<style scoped>
.api-container {
    padding: 20px;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 18px;
    font-weight: bold;
}

.search-form {
    margin-bottom: 20px;
}

pre {
    background-color: #f5f5f5;
    padding: 10px;
    border-radius: 4px;
    overflow-x: auto;
    margin: 0;
}
</style>
