<template>
    <div class="luyou-container">
        <el-card>
            <template #header>
                <div class="card-header">
                    <span>动态路由配置</span>
                    <el-button type="primary" @click="handleAddRoute">
                        <el-icon>
                            <Plus />
                        </el-icon>
                        添加路由
                    </el-button>
                </div>
            </template>

            <!-- 路由列表 -->
            <el-table :data="routeList" style="width: 100%" border v-loading="loading">
                <el-table-column type="index" label="序号" width="60" />
                <el-table-column prop="path" label="路径" width="200" />
                <el-table-column prop="name" label="路由名称" width="150" />
                <el-table-column prop="component" label="组件路径" />
                <el-table-column prop="meta.title" label="菜单标题" width="120" />
                <el-table-column prop="meta.icon" label="图标" width="100">
                    <template #default="scope">
                        <el-icon v-if="scope.row.meta?.icon">
                            <component :is="scope.row.meta.icon" />
                        </el-icon>
                        <span v-else>-</span>
                    </template>
                </el-table-column>
                <el-table-column label="状态" width="100">
                    <template #default="scope">
                        <el-switch v-model="scope.row.enabled" active-text="启用" inactive-text="禁用"
                            @change="handleStatusChange(scope.row)" />
                    </template>
                </el-table-column>
                <el-table-column label="操作" width="200" fixed="right">
                    <template #default="scope">
                        <el-button size="small" type="primary" @click="handleEdit(scope.row)">
                            编辑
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
                <el-pagination v-model:current-page="currentPage" v-model:page-size="pageSize" :total="routeList.length"
                    :page-sizes="[10, 20, 50, 100]" layout="total, sizes, prev, pager, next, jumper" />
            </div>
        </el-card>

        <!-- 添加/编辑路由对话框 -->
        <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px" @close="handleDialogClose">
            <el-form :model="routeForm" :rules="rules" ref="formRef" label-width="120px">
                <el-form-item label="路径" prop="path">
                    <el-input v-model="routeForm.path" placeholder="如: /system/config" />
                </el-form-item>

                <el-form-item label="路由名称" prop="name">
                    <el-input v-model="routeForm.name" placeholder="如: systemConfig" />
                </el-form-item>

                <el-form-item label="组件路径" prop="component">
                    <el-input v-model="routeForm.component" placeholder="如: ../yemian/xitong/config.vue" />
                </el-form-item>

                <el-form-item label="菜单标题">
                    <el-input v-model="routeForm.meta.title" placeholder="显示在菜单中的标题" />
                </el-form-item>

                <el-form-item label="菜单图标">
                    <el-select v-model="routeForm.meta.icon" placeholder="选择图标" clearable>
                        <el-option label="Setting (设置)" value="Setting" />
                        <el-option label="User (用户)" value="User" />
                        <el-option label="Document (文档)" value="Document" />
                        <el-option label="House (首页)" value="House" />
                        <el-option label="Box (仓库)" value="Box" />
                        <el-option label="DataAnalysis (分析)" value="DataAnalysis" />
                    </el-select>
                </el-form-item>

                <el-form-item label="是否隐藏">
                    <el-switch v-model="routeForm.meta.hidden" />
                </el-form-item>

                <el-form-item label="是否缓存">
                    <el-switch v-model="routeForm.meta.keepAlive" />
                </el-form-item>

                <el-form-item label="权限标识">
                    <el-input v-model="routeForm.meta.permission" placeholder="如: system:config:view" />
                </el-form-item>

                <el-form-item label="排序">
                    <el-input-number v-model="routeForm.meta.sort" :min="0" :max="999" />
                </el-form-item>

                <el-form-item label="父级路由">
                    <el-select v-model="routeForm.parentId" placeholder="选择父级路由" clearable>
                        <el-option label="无 (顶级路由)" value="" />
                        <el-option label="首页" value="home" />
                        <el-option label="系统管理" value="system" />
                    </el-select>
                </el-form-item>
            </el-form>

            <template #footer>
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" @click="handleSubmit">确定</el-button>
            </template>
        </el-dialog>

        <!-- 查看详情对话框 -->
        <el-dialog v-model="viewDialogVisible" title="路由详情" width="600px">
            <el-descriptions :column="1" border>
                <el-descriptions-item label="路径">{{ viewRoute.path }}</el-descriptions-item>
                <el-descriptions-item label="名称">{{ viewRoute.name }}</el-descriptions-item>
                <el-descriptions-item label="组件">{{ viewRoute.component }}</el-descriptions-item>
                <el-descriptions-item label="菜单标题">
                    {{ viewRoute.meta?.title }}
                </el-descriptions-item>
                <el-descriptions-item label="图标">{{ viewRoute.meta?.icon }}</el-descriptions-item>
                <el-descriptions-item label="隐藏">
                    {{ viewRoute.meta?.hidden ? '是' : '否' }}
                </el-descriptions-item>
                <el-descriptions-item label="缓存">
                    {{ viewRoute.meta?.keepAlive ? '是' : '否' }}
                </el-descriptions-item>
                <el-descriptions-item label="权限">
                    {{ viewRoute.meta?.permission || '-' }}
                </el-descriptions-item>
                <el-descriptions-item label="排序">{{ viewRoute.meta?.sort }}</el-descriptions-item>
                <el-descriptions-item label="状态">
                    <el-tag :type="viewRoute.enabled ? 'success' : 'danger'">
                        {{ viewRoute.enabled ? '启用' : '禁用' }}
                    </el-tag>
                </el-descriptions-item>
            </el-descriptions>
        </el-dialog>
    </div>
</template>

<script lang="ts" setup>
import { reactive, ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getRouteList, addRouteConfig, updateRouteConfig, deleteRouteConfig } from '@/api/system'
import type { RouteConfig } from '@/types/api'

const currentPage = ref(1)
const pageSize = ref(10)
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const dialogTitle = ref('添加路由')
const formRef = ref()
const loading = ref(false)

const routeList = ref<RouteConfig[]>([])

const routeForm = reactive<RouteConfig>({
    path: '',
    name: '',
    component: '',
    enabled: true,
    parentId: '',
    meta: {
        title: '',
        icon: '',
        hidden: false,
        keepAlive: false,
        permission: '',
        sort: 0
    }
})

const viewRoute = ref<RouteConfig>({
    path: '',
    name: '',
    component: '',
    enabled: true,
    meta: {}
})

const rules = {
    path: [{ required: true, message: '请输入路径', trigger: 'blur' }],
    name: [{ required: true, message: '请输入路由名称', trigger: 'blur' }],
    component: [{ required: true, message: '请输入组件路径', trigger: 'blur' }]
}

// 加载路由列表
const loadData = async () => {
    loading.value = true
    try {
        const res = await getRouteList()
        routeList.value = res.data.list || []
    } catch (error) {
        ElMessage.error('加载路由列表失败')
    } finally {
        loading.value = false
    }
}

const handleAddRoute = () => {
    dialogTitle.value = '添加路由'
    dialogVisible.value = true
}

const handleEdit = (row: RouteConfig) => {
    dialogTitle.value = '编辑路由'
    Object.assign(routeForm, row)
    dialogVisible.value = true
}

const handleView = (row: RouteConfig) => {
    viewRoute.value = { ...row }
    viewDialogVisible.value = true
}

const handleDelete = (row: RouteConfig) => {
    ElMessageBox.confirm(`确定要删除路由 "${row.path}" 吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(async () => {
        loading.value = true
        try {
            await deleteRouteConfig(row.id!)
            ElMessage.success('删除成功')
            loadData()
        } catch (error) {
            ElMessage.error('删除失败')
        } finally {
            loading.value = false
        }
    })
}

const handleStatusChange = async (row: RouteConfig) => {
    loading.value = true
    try {
        await updateRouteConfig(row.id!, { enabled: row.enabled })
        ElMessage.success(`路由已${row.enabled ? '启用' : '禁用'}`)
    } catch (error) {
        ElMessage.error('状态更新失败')
        row.enabled = !row.enabled
    } finally {
        loading.value = false
    }
}

const handleSubmit = () => {
    formRef.value.validate(async (valid: boolean) => {
        if (valid) {
            loading.value = true
            try {
                if (routeForm.id) {
                    await updateRouteConfig(routeForm.id, routeForm)
                    ElMessage.success('编辑成功')
                } else {
                    await addRouteConfig(routeForm)
                    ElMessage.success('添加成功')
                }
                dialogVisible.value = false
                loadData()
            } catch (error) {
                ElMessage.error(routeForm.id ? '编辑失败' : '添加失败')
            } finally {
                loading.value = false
            }
        }
    })
}

const handleDialogClose = () => {
    formRef.value.resetFields()
    Object.assign(routeForm, {
        path: '',
        name: '',
        component: '',
        enabled: true,
        parentId: '',
        meta: {
            title: '',
            icon: '',
            hidden: false,
            keepAlive: false,
            permission: '',
            sort: 0
        }
    })
}

onMounted(() => {
    loadData()
})
</script>

<style scoped>
.luyou-container {
    padding: 20px;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 18px;
    font-weight: bold;
}
</style>
