<template>
    <div class="menu-container">
        <el-card>
            <template #header>
                <div class="card-header">
                    <span>菜单管理</span>
                    <el-button type="primary" @click="handleAddMenu">
                        <el-icon>
                            <Plus />
                        </el-icon>
                        添加菜单
                    </el-button>
                </div>
            </template>

            <!-- 搜索栏 -->
            <el-form :inline="true" :model="searchForm" class="search-form">
                <el-form-item label="菜单名称">
                    <el-input v-model="searchForm.name" placeholder="请输入菜单名称" clearable />
                </el-form-item>
                <el-form-item label="状态">
                    <el-select v-model="searchForm.status" placeholder="请选择" clearable>
                        <el-option label="显示" value="visible" />
                        <el-option label="隐藏" value="hidden" />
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
                    <el-button type="success" @click="handleExpandAll">
                        {{ isExpandAll ? '折叠全部' : '展开全部' }}
                    </el-button>
                </el-form-item>
            </el-form>

            <!-- 菜单树形表格 -->
            <el-table :data="filteredMenuList" style="width: 100%" row-key="id" border default-expand-all
                :tree-props="{ children: 'children', hasChildren: 'hasChildren' }">
                <el-table-column prop="name" label="菜单名称" width="200">
                    <template #default="scope">
                        <el-icon v-if="scope.row.icon" style="margin-right: 5px">
                            <component :is="scope.row.icon" />
                        </el-icon>
                        <span>{{ scope.row.name }}</span>
                    </template>
                </el-table-column>
                <el-table-column prop="path" label="路由路径" width="200" />
                <el-table-column prop="component" label="组件路径" show-overflow-tooltip />
                <el-table-column prop="icon" label="图标" width="100">
                    <template #default="scope">
                        <el-icon v-if="scope.row.icon">
                            <component :is="scope.row.icon" />
                        </el-icon>
                        <span v-else>-</span>
                    </template>
                </el-table-column>
                <el-table-column prop="sort" label="排序" width="80" sortable />
                <el-table-column prop="type" label="类型" width="100">
                    <template #default="scope">
                        <el-tag :type="scope.row.type === 'menu' ? 'primary' : 'success'">
                            {{ scope.row.type === 'menu' ? '菜单' : '按钮' }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column label="状态" width="100">
                    <template #default="scope">
                        <el-switch v-model="scope.row.visible" active-text="显示" inactive-text="隐藏"
                            @change="handleStatusChange(scope.row)" />
                    </template>
                </el-table-column>
                <el-table-column label="操作" width="280" fixed="right">
                    <template #default="scope">
                        <el-button size="small" type="primary" @click="handleEdit(scope.row)">
                            编辑
                        </el-button>
                        <el-button size="small" type="success" @click="handleAddChild(scope.row)"
                            v-if="scope.row.type === 'menu'">
                            添加子菜单
                        </el-button>
                        <el-button size="small" type="danger" @click="handleDelete(scope.row)">
                            删除
                        </el-button>
                    </template>
                </el-table-column>
            </el-table>
        </el-card>

        <!-- 添加/编辑菜单对话框 -->
        <el-dialog v-model="dialogVisible" :title="dialogTitle" width="700px" @close="handleDialogClose">
            <el-form :model="menuForm" :rules="rules" ref="formRef" label-width="120px">
                <el-form-item label="上级菜单">
                    <el-tree-select v-model="menuForm.parentId" :data="menuTreeData"
                        :props="{ label: 'name', value: 'id' }" placeholder="选择上级菜单（不选则为顶级菜单）" clearable check-strictly
                        style="width: 100%" />
                </el-form-item>

                <el-form-item label="菜单类型" prop="type">
                    <el-radio-group v-model="menuForm.type">
                        <el-radio label="menu">菜单</el-radio>
                        <el-radio label="button">按钮</el-radio>
                    </el-radio-group>
                </el-form-item>

                <el-form-item label="菜单名称" prop="name">
                    <el-input v-model="menuForm.name" placeholder="请输入菜单名称" />
                </el-form-item>

                <el-form-item label="路由路径" prop="path" v-if="menuForm.type === 'menu'">
                    <el-input v-model="menuForm.path" placeholder="如: /system/menu" />
                </el-form-item>

                <el-form-item label="组件路径" v-if="menuForm.type === 'menu'">
                    <el-input v-model="menuForm.component" placeholder="如: ../yemian/xitong/menu.vue" />
                </el-form-item>

                <el-form-item label="菜单图标" v-if="menuForm.type === 'menu'">
                    <el-select v-model="menuForm.icon" placeholder="选择图标" clearable>
                        <el-option label="House (首页)" value="House">
                            <el-icon>
                                <House />
                            </el-icon>
                            House
                        </el-option>
                        <el-option label="Box (仓库)" value="Box">
                            <el-icon>
                                <Box />
                            </el-icon>
                            Box
                        </el-option>
                        <el-option label="User (用户)" value="User">
                            <el-icon>
                                <User />
                            </el-icon>
                            User
                        </el-option>
                        <el-option label="Setting (设置)" value="Setting">
                            <el-icon>
                                <Setting />
                            </el-icon>
                            Setting
                        </el-option>
                        <el-option label="DataAnalysis (分析)" value="DataAnalysis">
                            <el-icon>
                                <DataAnalysis />
                            </el-icon>
                            DataAnalysis
                        </el-option>
                        <el-option label="Document (文档)" value="Document">
                            <el-icon>
                                <Document />
                            </el-icon>
                            Document
                        </el-option>
                        <el-option label="Menu (菜单)" value="Menu">
                            <el-icon>
                                <Menu />
                            </el-icon>
                            Menu
                        </el-option>
                    </el-select>
                </el-form-item>

                <el-form-item label="权限标识">
                    <el-input v-model="menuForm.permission" placeholder="如: system:menu:list" />
                </el-form-item>

                <el-form-item label="排序" prop="sort">
                    <el-input-number v-model="menuForm.sort" :min="0" :max="9999" />
                </el-form-item>

                <el-form-item label="是否外链" v-if="menuForm.type === 'menu'">
                    <el-switch v-model="menuForm.isExternal" />
                </el-form-item>

                <el-form-item label="外链地址" v-if="menuForm.isExternal && menuForm.type === 'menu'">
                    <el-input v-model="menuForm.externalUrl" placeholder="https://example.com" />
                </el-form-item>

                <el-form-item label="是否缓存" v-if="menuForm.type === 'menu'">
                    <el-switch v-model="menuForm.keepAlive" />
                </el-form-item>

                <el-form-item label="是否显示" v-if="menuForm.type === 'menu'">
                    <el-switch v-model="menuForm.visible" />
                </el-form-item>

                <el-form-item label="备注">
                    <el-input v-model="menuForm.remark" type="textarea" :rows="3" placeholder="请输入备注" />
                </el-form-item>
            </el-form>

            <template #footer>
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" @click="handleSubmit">确定</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script lang="ts" setup>
import { reactive, ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
    Plus,
    Search,
    House,
    Box,
    User,
    Setting,
    DataAnalysis,
    Document,
    Menu
} from '@element-plus/icons-vue'

interface MenuItem {
    id?: string
    parentId?: string
    name: string
    path?: string
    component?: string
    icon?: string
    type: string
    permission?: string
    sort: number
    isExternal?: boolean
    externalUrl?: string
    keepAlive?: boolean
    visible: boolean
    remark?: string
    children?: MenuItem[]
    hasChildren?: boolean
}

const dialogVisible = ref(false)
const dialogTitle = ref('添加菜单')
const formRef = ref()
const isExpandAll = ref(true)

const searchForm = reactive({
    name: '',
    status: ''
})

const menuList = ref<MenuItem[]>([
    {
        id: '1',
        name: '首页',
        path: '/',
        component: '../yemian/home.vue',
        icon: 'House',
        type: 'menu',
        permission: 'home',
        sort: 1,
        visible: true,
        children: []
    },
    {
        id: '2',
        name: '仓库管理',
        path: '/warehouse',
        icon: 'Box',
        type: 'menu',
        permission: 'warehouse',
        sort: 2,
        visible: true,
        children: [
            {
                id: '2-1',
                parentId: '2',
                name: '当前库存',
                path: '/kucun',
                component: '../yemian/cangku/kucun.vue',
                icon: 'Box',
                type: 'menu',
                permission: 'warehouse:stock:list',
                sort: 1,
                visible: true
            },
            {
                id: '2-2',
                parentId: '2',
                name: '物品入库',
                path: '/ruku',
                component: '../yemian/cangku/ruku.vue',
                icon: 'Box',
                type: 'menu',
                permission: 'warehouse:inbound',
                sort: 2,
                visible: true
            },
            {
                id: '2-3',
                parentId: '2',
                name: '物品出库',
                path: '/chuku',
                component: '../yemian/cangku/chuku.vue',
                icon: 'Box',
                type: 'menu',
                permission: 'warehouse:outbound',
                sort: 3,
                visible: true
            },
            {
                id: '2-4',
                parentId: '2',
                name: '添加新条目',
                path: '/tianjia',
                component: '../yemian/cangku/tianjia.vue',
                icon: 'Plus',
                type: 'menu',
                permission: 'warehouse:item:add',
                sort: 4,
                visible: true
            }
        ]
    },
    {
        id: '3',
        name: '用户管理',
        path: '/user',
        icon: 'User',
        type: 'menu',
        permission: 'user',
        sort: 3,
        visible: true,
        children: [
            {
                id: '3-1',
                parentId: '3',
                name: '用户列表',
                path: '/user/list',
                type: 'menu',
                permission: 'user:list',
                sort: 1,
                visible: true
            },
            {
                id: '3-2',
                parentId: '3',
                name: '角色管理',
                path: '/user/role',
                type: 'menu',
                permission: 'user:role',
                sort: 2,
                visible: true
            }
        ]
    },
    {
        id: '4',
        name: '数据统计',
        path: '/statistics',
        icon: 'DataAnalysis',
        type: 'menu',
        permission: 'statistics',
        sort: 4,
        visible: true
    },
    {
        id: '5',
        name: '系统设置',
        path: '/system',
        icon: 'Setting',
        type: 'menu',
        permission: 'system',
        sort: 5,
        visible: true,
        children: [
            {
                id: '5-1',
                parentId: '5',
                name: '动态路由配置',
                path: '/luyoupz',
                component: '../yemian/xitong/luyoupz.vue',
                type: 'menu',
                permission: 'system:route',
                sort: 1,
                visible: true
            },
            {
                id: '5-2',
                parentId: '5',
                name: 'API接口管理',
                path: '/apigl',
                component: '../yemian/xitong/apigl.vue',
                type: 'menu',
                permission: 'system:api',
                sort: 2,
                visible: true
            },
            {
                id: '5-3',
                parentId: '5',
                name: '自定义流程审批',
                path: '/liucheng',
                component: '../yemian/xitong/liucheng.vue',
                type: 'menu',
                permission: 'system:workflow',
                sort: 3,
                visible: true
            },
            {
                id: '5-4',
                parentId: '5',
                name: '菜单管理',
                path: '/menugl',
                component: '../yemian/xitong/menugl.vue',
                type: 'menu',
                permission: 'system:menu',
                sort: 4,
                visible: true
            }
        ]
    }
])

const menuForm = reactive<MenuItem>({
    parentId: '',
    name: '',
    path: '',
    component: '',
    icon: '',
    type: 'menu',
    permission: '',
    sort: 0,
    isExternal: false,
    externalUrl: '',
    keepAlive: false,
    visible: true,
    remark: ''
})

const rules = {
    name: [{ required: true, message: '请输入菜单名称', trigger: 'blur' }],
    type: [{ required: true, message: '请选择菜单类型', trigger: 'change' }],
    path: [{ required: true, message: '请输入路由路径', trigger: 'blur' }],
    sort: [{ required: true, message: '请输入排序', trigger: 'blur' }]
}

const filteredMenuList = computed(() => {
    let list = menuList.value
    if (searchForm.name) {
        list = filterMenuByName(list, searchForm.name)
    }
    if (searchForm.status) {
        list = filterMenuByStatus(list, searchForm.status === 'visible')
    }
    return list
})

const menuTreeData = computed(() => {
    return buildMenuTree(menuList.value)
})

const filterMenuByName = (list: MenuItem[], name: string): MenuItem[] => {
    return list.filter((item) => {
        const match = item.name.includes(name)
        if (item.children && item.children.length > 0) {
            item.children = filterMenuByName(item.children, name)
            return match || item.children.length > 0
        }
        return match
    })
}

const filterMenuByStatus = (list: MenuItem[], visible: boolean): MenuItem[] => {
    return list.filter((item) => {
        const match = item.visible === visible
        if (item.children && item.children.length > 0) {
            item.children = filterMenuByStatus(item.children, visible)
            return match || item.children.length > 0
        }
        return match
    })
}

const buildMenuTree = (list: MenuItem[]): MenuItem[] => {
    return list.map((item) => ({
        ...item,
        disabled: item.id === menuForm.id // 禁止选择自己作为父级
    }))
}

const handleAddMenu = () => {
    dialogTitle.value = '添加菜单'
    dialogVisible.value = true
}

const handleAddChild = (row: MenuItem) => {
    dialogTitle.value = '添加子菜单'
    menuForm.parentId = row.id
    dialogVisible.value = true
}

const handleEdit = (row: MenuItem) => {
    dialogTitle.value = '编辑菜单'
    Object.assign(menuForm, row)
    dialogVisible.value = true
}

const handleDelete = (row: MenuItem) => {
    ElMessageBox.confirm(`确定要删除菜单 "${row.name}" 吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(() => {
        deleteMenuItem(menuList.value, row.id!)
        ElMessage.success('删除成功')
    })
}

const deleteMenuItem = (list: MenuItem[], id: string): boolean => {
    for (let i = 0; i < list.length; i++) {
        const item = list[i]
        if (item?.id === id) {
            list.splice(i, 1)
            return true
        }
        if (item?.children && item.children.length > 0) {
            if (deleteMenuItem(item.children, id)) {
                return true
            }
        }
    }
    return false
}

const handleStatusChange = (row: MenuItem) => {
    ElMessage.success(`菜单已${row.visible ? '显示' : '隐藏'}`)
}

const handleSearch = () => {
    ElMessage.info('搜索中...')
}

const handleReset = () => {
    searchForm.name = ''
    searchForm.status = ''
}

const handleExpandAll = () => {
    isExpandAll.value = !isExpandAll.value
}

const handleSubmit = () => {
    formRef.value.validate((valid: boolean) => {
        if (valid) {
            if (menuForm.id) {
                // 编辑
                updateMenuItem(menuList.value, menuForm)
                ElMessage.success('编辑成功')
            } else {
                // 新增
                const newMenu = {
                    ...menuForm,
                    id: Date.now().toString()
                }

                if (menuForm.parentId) {
                    addChildMenu(menuList.value, menuForm.parentId, newMenu)
                } else {
                    menuList.value.push(newMenu)
                }
                ElMessage.success('添加成功')
            }
            dialogVisible.value = false
        }
    })
}

const updateMenuItem = (list: MenuItem[], menu: MenuItem): boolean => {
    for (let i = 0; i < list.length; i++) {
        const item = list[i]
        if (item && item.id === menu.id) {
            list[i] = { ...menu, children: item.children }
            return true
        }
        if (item?.children && item.children.length > 0) {
            if (updateMenuItem(item.children, menu)) {
                return true
            }
        }
    }
    return false
}

const addChildMenu = (list: MenuItem[], parentId: string, menu: MenuItem): boolean => {
    for (let i = 0; i < list.length; i++) {
        const item = list[i]
        if (item?.id === parentId) {
            if (!item.children) {
                item.children = []
            }
            item.children.push(menu)
            return true
        }
        if (item?.children && item.children.length > 0) {
            if (addChildMenu(item.children, parentId, menu)) {
                return true
            }
        }
    }
    return false
}

const handleDialogClose = () => {
    formRef.value?.resetFields()
    Object.assign(menuForm, {
        parentId: '',
        name: '',
        path: '',
        component: '',
        icon: '',
        type: 'menu',
        permission: '',
        sort: 0,
        isExternal: false,
        externalUrl: '',
        keepAlive: false,
        visible: true,
        remark: ''
    })
}
</script>

<style scoped>
.menu-container {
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
</style>
