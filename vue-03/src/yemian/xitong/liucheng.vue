<template>
    <div class="liucheng-container">
        <el-card>
            <template #header>
                <div class="card-header">
                    <span>自定义流程审批</span>
                    <el-button type="primary" @click="handleAddFlow">
                        <el-icon>
                            <Plus />
                        </el-icon>
                        创建流程
                    </el-button>
                </div>
            </template>

            <!-- 搜索栏 -->
            <el-form :inline="true" :model="searchForm" class="search-form">
                <el-form-item label="流程名称">
                    <el-input v-model="searchForm.name" placeholder="请输入流程名称" clearable />
                </el-form-item>
                <el-form-item label="流程类型">
                    <el-select v-model="searchForm.type" placeholder="请选择" clearable>
                        <el-option label="出库审批" value="出库审批" />
                        <el-option label="入库审批" value="入库审批" />
                        <el-option label="采购审批" value="采购审批" />
                        <el-option label="报销审批" value="报销审批" />
                    </el-select>
                </el-form-item>
                <el-form-item label="状态">
                    <el-select v-model="searchForm.status" placeholder="请选择" clearable>
                        <el-option label="启用" value="enabled" />
                        <el-option label="禁用" value="disabled" />
                    </el-select>
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="handleSearch" :loading="loading">
                        <el-icon>
                            <Search />
                        </el-icon>
                        搜索
                    </el-button>
                    <el-button @click="handleReset">重置</el-button>
                </el-form-item>
            </el-form>

            <!-- 流程列表 -->
            <el-table :data="filteredFlowList" style="width: 100%" border v-loading="loading">
                <el-table-column type="index" label="序号" width="60" />
                <el-table-column prop="name" label="流程名称" width="180" />
                <el-table-column prop="type" label="流程类型" width="120" />
                <el-table-column prop="description" label="描述" show-overflow-tooltip />
                <el-table-column prop="nodes" label="审批节点" width="100">
                    <template #default="scope">
                        <el-tag type="info">{{ scope.row.nodes?.length || 0 }}个节点</el-tag>
                    </template>
                </el-table-column>
                <el-table-column prop="creator" label="创建人" width="100" />
                <el-table-column prop="created_at" label="创建时间" width="180" show-overflow-tooltip />
                <el-table-column label="状态" width="100">
                    <template #default="scope">
                        <el-switch v-model="scope.row.enabled" active-text="启用" inactive-text="禁用"
                            @change="handleStatusChange(scope.row)" />
                    </template>
                </el-table-column>
                <el-table-column label="操作" width="280" fixed="right">
                    <template #default="scope">
                        <el-button size="small" type="primary" @click="handleEdit(scope.row)">
                            编辑
                        </el-button>
                        <el-button size="small" type="success" @click="handleDesign(scope.row)">
                            设计流程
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
                    :total="filteredFlowList.length" :page-sizes="[10, 20, 50, 100]"
                    layout="total, sizes, prev, pager, next, jumper" />
            </div>
        </el-card>

        <!-- 添加/编辑流程对话框 -->
        <el-dialog v-model="dialogVisible" :title="dialogTitle" width="700px" @close="handleDialogClose">
            <el-form :model="flowForm" :rules="rules" ref="formRef" label-width="120px">
                <el-form-item label="流程名称" prop="name">
                    <el-input v-model="flowForm.name" placeholder="请输入流程名称" />
                </el-form-item>

                <el-form-item label="流程类型" prop="type">
                    <el-select v-model="flowForm.type" placeholder="请选择流程类型" style="width: 100%">
                        <el-option label="出库审批" value="出库审批" />
                        <el-option label="入库审批" value="入库审批" />
                        <el-option label="采购审批" value="采购审批" />
                        <el-option label="报销审批" value="报销审批" />
                        <el-option label="请假审批" value="请假审批" />
                        <el-option label="其他" value="其他" />
                    </el-select>
                </el-form-item>

                <el-form-item label="流程描述">
                    <el-input v-model="flowForm.description" type="textarea" :rows="3" placeholder="请输入流程描述" />
                </el-form-item>

                <el-form-item label="审批级别" prop="level">
                    <el-radio-group v-model="flowForm.level">
                        <el-radio label="普通">普通审批</el-radio>
                        <el-radio label="重要">重要审批</el-radio>
                        <el-radio label="紧急">紧急审批</el-radio>
                    </el-radio-group>
                </el-form-item>

                <el-form-item label="超时时间(小时)">
                    <el-input-number v-model="flowForm.timeout" :min="1" :max="168" />
                </el-form-item>

                <el-form-item label="自动通过条件">
                    <el-input v-model="flowForm.autoPassCondition" placeholder="如: amount < 1000" />
                </el-form-item>

                <el-form-item label="是否允许撤回">
                    <el-switch v-model="flowForm.allowRevoke" />
                </el-form-item>

                <el-form-item label="是否允许转审">
                    <el-switch v-model="flowForm.allowTransfer" />
                </el-form-item>
            </el-form>

            <template #footer>
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" @click="handleSubmit">确定</el-button>
            </template>
        </el-dialog>

        <!-- 流程设计对话框 -->
        <el-dialog v-model="designDialogVisible" title="设计审批流程" width="900px">
            <div class="flow-design">
                <div class="design-toolbar">
                    <el-button type="primary" size="small" @click="handleAddNode">
                        <el-icon>
                            <Plus />
                        </el-icon>
                        添加节点
                    </el-button>
                    <el-button type="success" size="small" @click="handleSaveFlow">
                        <el-icon>
                            <Check />
                        </el-icon>
                        保存流程
                    </el-button>
                </div>

                <!-- 流程节点列表 -->
                <div class="flow-nodes">
                    <el-timeline>
                        <el-timeline-item v-for="(node, index) in designFlow.nodes" :key="index"
                            :color="node.type === 'start' ? '#67c23a' : node.type === 'end' ? '#f56c6c' : '#409eff'">
                            <el-card class="node-card">
                                <div class="node-header">
                                    <div class="node-info">
                                        <el-tag :type="getNodeTagType(node.type)">
                                            {{ getNodeTypeName(node.type) }}
                                        </el-tag>
                                        <span class="node-name">{{ node.name }}</span>
                                    </div>
                                    <div class="node-actions" v-if="node.type !== 'start' && node.type !== 'end'">
                                        <el-button size="small" type="primary" @click="handleEditNode(index)">
                                            编辑
                                        </el-button>
                                        <el-button size="small" type="danger" @click="handleDeleteNode(index)">
                                            删除
                                        </el-button>
                                    </div>
                                </div>
                                <div class="node-content">
                                    <div v-if="node.approvers && node.approvers.length">
                                        <strong>审批人：</strong>{{ node.approvers.join(', ') }}
                                    </div>
                                    <div v-if="node.condition">
                                        <strong>条件：</strong>{{ node.condition }}
                                    </div>
                                    <div v-if="node.description">
                                        <strong>说明：</strong>{{ node.description }}
                                    </div>
                                </div>
                            </el-card>
                        </el-timeline-item>
                    </el-timeline>
                </div>
            </div>
        </el-dialog>

        <!-- 添加节点对话框 -->
        <el-dialog v-model="nodeDialogVisible" title="配置审批节点" width="600px">
            <el-form :model="nodeForm" label-width="120px">
                <el-form-item label="节点名称">
                    <el-input v-model="nodeForm.name" placeholder="如: 部门主管审批" />
                </el-form-item>

                <el-form-item label="节点类型">
                    <el-select v-model="nodeForm.type" placeholder="请选择">
                        <el-option label="审批节点" value="approval" />
                        <el-option label="抄送节点" value="cc" />
                        <el-option label="条件节点" value="condition" />
                    </el-select>
                </el-form-item>

                <el-form-item label="审批人">
                    <el-select v-model="nodeForm.approvers" multiple placeholder="请选择审批人" style="width: 100%">
                        <el-option v-for="user in userList" :key="user.value" :label="user.label" :value="user.value" />
                    </el-select>
                </el-form-item>

                <el-form-item label="审批方式">
                    <el-radio-group v-model="nodeForm.approvalType">
                        <el-radio label="or">或签（一人通过即可）</el-radio>
                        <el-radio label="and">会签（所有人通过）</el-radio>
                    </el-radio-group>
                </el-form-item>

                <el-form-item label="触发条件">
                    <el-input v-model="nodeForm.condition" placeholder="如: amount > 5000" />
                </el-form-item>

                <el-form-item label="节点说明">
                    <el-input v-model="nodeForm.description" type="textarea" :rows="3" placeholder="请输入节点说明" />
                </el-form-item>
            </el-form>

            <template #footer>
                <el-button @click="nodeDialogVisible = false">取消</el-button>
                <el-button type="primary" @click="handleNodeSubmit">确定</el-button>
            </template>
        </el-dialog>

        <!-- 查看详情对话框 -->
        <el-dialog v-model="viewDialogVisible" title="流程详情" width="700px">
            <el-descriptions :column="2" border>
                <el-descriptions-item label="流程名称" :span="2">
                    {{ viewFlow.name }}
                </el-descriptions-item>
                <el-descriptions-item label="流程类型">{{ viewFlow.type }}</el-descriptions-item>
                <el-descriptions-item label="审批级别">{{ viewFlow.level }}</el-descriptions-item>
                <el-descriptions-item label="描述" :span="2">
                    {{ viewFlow.description }}
                </el-descriptions-item>
                <el-descriptions-item label="超时时间">
                    {{ viewFlow.timeout }}小时
                </el-descriptions-item>
                <el-descriptions-item label="节点数">
                    {{ viewFlow.nodes?.length }}个
                </el-descriptions-item>
                <el-descriptions-item label="允许撤回">
                    {{ viewFlow.allowRevoke ? '是' : '否' }}
                </el-descriptions-item>
                <el-descriptions-item label="允许转审">
                    {{ viewFlow.allowTransfer ? '是' : '否' }}
                </el-descriptions-item>
                <el-descriptions-item label="创建人">{{ viewFlow.creator }}</el-descriptions-item>
                <el-descriptions-item label="创建时间">
                    {{ viewFlow.createTime }}
                </el-descriptions-item>
                <el-descriptions-item label="状态">
                    <el-tag :type="viewFlow.enabled ? 'success' : 'danger'">
                        {{ viewFlow.enabled ? '启用' : '禁用' }}
                    </el-tag>
                </el-descriptions-item>
            </el-descriptions>
        </el-dialog>
    </div>
</template>

<script lang="ts" setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Check } from '@element-plus/icons-vue'
import { getFlowList, addFlow, updateFlow, deleteFlow, updateFlowStatus } from '@/api/system'
import { getUserList } from '@/api/users'
import type { FlowConfig, FlowNode } from '@/types/api'

const currentPage = ref(1)
const pageSize = ref(10)
const loading = ref(false)
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const designDialogVisible = ref(false)
const nodeDialogVisible = ref(false)
const dialogTitle = ref('创建流程')
const formRef = ref()
const currentEditNodeIndex = ref(-1)
const currentEditFlowId = ref<string | null>(null)

const searchForm = reactive({
    name: '',
    type: '',
    status: ''
})

const flowList = ref<FlowConfig[]>([])
const userList = ref<any[]>([])
const totalCount = ref(0)

const flowForm = reactive<FlowConfig>({
    name: '',
    type: '',
    description: '',
    level: '普通',
    timeout: 24,
    autoPassCondition: '',
    allowRevoke: true,
    allowTransfer: false,
    enabled: true,
    nodes: []
})

const designFlow = ref<FlowConfig>({
    name: '',
    type: '',
    level: '普通',
    timeout: 24,
    allowRevoke: true,
    allowTransfer: false,
    enabled: true,
    nodes: [
        { name: '开始', type: 'start' },
        { name: '结束', type: 'end' }
    ]
})

const nodeForm = reactive<FlowNode>({
    name: '',
    type: 'approval',
    approvers: [],
    approvalType: 'or',
    condition: '',
    description: ''
})

const viewFlow = ref<FlowConfig>({
    name: '',
    type: '',
    level: '普通',
    timeout: 24,
    allowRevoke: true,
    allowTransfer: false,
    enabled: true,
    nodes: []
})

const rules = {
    name: [{ required: true, message: '请输入流程名称', trigger: 'blur' }],
    type: [{ required: true, message: '请选择流程类型', trigger: 'change' }],
    level: [{ required: true, message: '请选择审批级别', trigger: 'change' }]
}

const filteredFlowList = computed(() => {
    let list = flowList.value
    if (searchForm.name) {
        list = list.filter((item) => item.name.includes(searchForm.name))
    }
    if (searchForm.type) {
        list = list.filter((item) => item.type === searchForm.type)
    }
    if (searchForm.status) {
        list = list.filter((item) =>
            searchForm.status === 'enabled' ? item.enabled : !item.enabled
        )
    }
    return list
})

const getNodeTagType = (type: string) => {
    const typeMap: Record<string, any> = {
        start: 'success',
        end: 'danger',
        approval: 'primary',
        cc: 'info',
        condition: 'warning'
    }
    return typeMap[type] || 'info'
}

const getNodeTypeName = (type: string) => {
    const nameMap: Record<string, string> = {
        start: '开始',
        end: '结束',
        approval: '审批',
        cc: '抄送',
        condition: '条件'
    }
    return nameMap[type] || '未知'
}

// 从后端加载流程列表
const loadFlowList = async () => {
    try {
        loading.value = true
        const response = await getFlowList({
            page: currentPage.value,
            size: pageSize.value
        })
        if (response.data) {
            flowList.value = response.data.list || []
            totalCount.value = response.data.total || 0
        }
    } catch (error) {
        ElMessage.error('加载流程列表失败')
        console.error(error)
    } finally {
        loading.value = false
    }
}

// 从后端加载用户列表
const loadUserList = async () => {
    try {
        const response = await getUserList()
        if (response.data) {
            userList.value = (response.data.list || response.data || []).map((user: any) => ({
                label: user.name || user.username,
                value: user.name || user.username
            }))
        }
    } catch (error) {
        // 如果后端不可用，使用默认用户列表
        userList.value = [
            { label: '张三', value: '张三' },
            { label: '李四', value: '李四' },
            { label: '王五', value: '王五' },
            { label: '赵六', value: '赵六' }
        ]
    }
}

const handleAddFlow = () => {
    currentEditFlowId.value = null
    dialogTitle.value = '创建流程'
    formRef.value?.resetFields()
    Object.assign(flowForm, {
        name: '',
        type: '',
        description: '',
        level: '普通',
        timeout: 24,
        autoPassCondition: '',
        allowRevoke: true,
        allowTransfer: false,
        enabled: true,
        nodes: []
    })
    dialogVisible.value = true
}

const handleEdit = (row: FlowConfig) => {
    currentEditFlowId.value = row.id || null
    dialogTitle.value = '编辑流程'
    Object.assign(flowForm, row)
    dialogVisible.value = true
}

const handleView = (row: FlowConfig) => {
    viewFlow.value = { ...row }
    viewDialogVisible.value = true
}

const handleDesign = (row: FlowConfig) => {
    designFlow.value = { ...row }
    designDialogVisible.value = true
}

const handleDelete = (row: FlowConfig) => {
    ElMessageBox.confirm(`确定要删除流程 "${row.name}" 吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(async () => {
        try {
            loading.value = true
            if (row.id) {
                await deleteFlow(row.id)
                ElMessage.success('删除成功')
                await loadFlowList()
            }
        } catch (error) {
            ElMessage.error('删除失败')
            console.error(error)
        } finally {
            loading.value = false
        }
    }).catch(() => {
        // 用户取消操作
    })
}

const handleStatusChange = async (row: FlowConfig) => {
    try {
        loading.value = true
        if (row.id) {
            await updateFlowStatus(row.id, row.enabled)
            ElMessage.success(`流程已${row.enabled ? '启用' : '禁用'}`)
            await loadFlowList()
        }
    } catch (error) {
        ElMessage.error('更新状态失败')
        console.error(error)
        // 恢复原值
        await loadFlowList()
    } finally {
        loading.value = false
    }
}

const handleSearch = () => {
    currentPage.value = 1
    loadFlowList()
}

const handleReset = () => {
    searchForm.name = ''
    searchForm.type = ''
    searchForm.status = ''
    currentPage.value = 1
    loadFlowList()
}

const handleSubmit = () => {
    formRef.value?.validate(async (valid: boolean) => {
        if (valid) {
            try {
                loading.value = true
                const submitData = {
                    ...flowForm,
                    auto_pass_condition: flowForm.autoPassCondition,
                    allow_revoke: flowForm.allowRevoke,
                    allow_transfer: flowForm.allowTransfer,
                    created_at: flowForm.createTime || new Date().toISOString()
                }

                if (currentEditFlowId.value) {
                    // 编辑
                    await updateFlow(currentEditFlowId.value, submitData)
                    ElMessage.success('编辑成功')
                } else {
                    // 新建
                    await addFlow(submitData)
                    ElMessage.success('创建成功')
                }
                dialogVisible.value = false
                await loadFlowList()
            } catch (error) {
                ElMessage.error('保存失败')
                console.error(error)
            } finally {
                loading.value = false
            }
        }
    })
}

const handleDialogClose = () => {
    formRef.value?.resetFields()
}

const handleAddNode = () => {
    currentEditNodeIndex.value = -1
    Object.assign(nodeForm, {
        name: '',
        type: 'approval',
        approvers: [],
        approvalType: 'or',
        condition: '',
        description: ''
    })
    nodeDialogVisible.value = true
}

const handleEditNode = (index: number) => {
    currentEditNodeIndex.value = index
    Object.assign(nodeForm, designFlow.value.nodes[index])
    nodeDialogVisible.value = true
}

const handleDeleteNode = (index: number) => {
    designFlow.value.nodes.splice(index, 1)
    ElMessage.success('删除节点成功')
}

const handleNodeSubmit = () => {
    if (!nodeForm.name) {
        ElMessage.warning('请输入节点名称')
        return
    }

    if (currentEditNodeIndex.value >= 0) {
        designFlow.value.nodes[currentEditNodeIndex.value] = { ...nodeForm }
        ElMessage.success('编辑节点成功')
    } else {
        // 在结束节点之前插入
        designFlow.value.nodes.splice(designFlow.value.nodes.length - 1, 0, { ...nodeForm })
        ElMessage.success('添加节点成功')
    }
    nodeDialogVisible.value = false
}

const handleSaveFlow = async () => {
    try {
        loading.value = true
        if (designFlow.value.id) {
            const submitData = {
                ...designFlow.value,
                auto_pass_condition: designFlow.value.autoPassCondition,
                allow_revoke: designFlow.value.allowRevoke,
                allow_transfer: designFlow.value.allowTransfer
            }
            await updateFlow(designFlow.value.id, submitData)
            ElMessage.success('保存流程成功')
            designDialogVisible.value = false
            await loadFlowList()
        }
    } catch (error) {
        ElMessage.error('保存流程失败')
        console.error(error)
    } finally {
        loading.value = false
    }
}

// 生命周期
onMounted(async () => {
    await loadFlowList()
    await loadUserList()
})

</script>

<style scoped>
.liucheng-container {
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

.flow-design {
    min-height: 400px;
}

.design-toolbar {
    margin-bottom: 20px;
    padding-bottom: 10px;
    border-bottom: 1px solid #e6e6e6;
}

.flow-nodes {
    padding: 20px 0;
}

.node-card {
    margin-bottom: 10px;
}

.node-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
}

.node-info {
    display: flex;
    align-items: center;
    gap: 10px;
}

.node-name {
    font-size: 16px;
    font-weight: bold;
}

.node-actions {
    display: flex;
    gap: 5px;
}

.node-content {
    font-size: 14px;
    color: #666;
}

.node-content>div {
    margin-bottom: 5px;
}
</style>
