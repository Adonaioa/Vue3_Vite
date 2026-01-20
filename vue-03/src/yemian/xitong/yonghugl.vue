<template>
    <div class="employee-container">
        <!-- 添加员工按钮 -->
        <div style="margin-bottom: 20px">
            <el-button type="primary" @click="handleOpenDialog">+ 添加员工</el-button>
        </div>

        <!-- 添加/编辑员工对话框 -->
        <el-dialog v-model="dialogVisible" :title="editingId ? '编辑员工' : '添加员工'" width="600px"
            @close="handleDialogClose">
            <el-form :model="form" label-width="120px" :rules="rules" ref="formRef">
                <el-form-item label="工号" prop="workId">
                    <el-input v-model="form.workId" placeholder="请输入工号" />
                </el-form-item>

                <el-form-item label="姓名" prop="name">
                    <el-input v-model="form.name" placeholder="请输入姓名" />
                </el-form-item>

                <el-form-item label="作业区/科室" prop="department">
                    <el-input v-model="form.department" placeholder="请输入作业区或科室" />
                </el-form-item>

                <el-form-item label="人员类别" prop="category">
                    <el-select v-model="form.category" placeholder="请选择人员类别" style="width: 100%">
                        <el-option label="正式员工" value="正式员工" />
                        <el-option label="临时员工" value="临时员工" />
                        <el-option label="实习生" value="实习生" />
                        <el-option label="合同工" value="合同工" />
                    </el-select>
                </el-form-item>

                <el-form-item label="手机号" prop="phone">
                    <el-input v-model="form.phone" placeholder="请输入手机号" />
                </el-form-item>

                <el-form-item label="备注">
                    <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注信息" />
                </el-form-item>

                <el-form-item label="启用状态">
                    <el-switch v-model="form.enabled" />
                    <span style="margin-left: 10px">{{ form.enabled ? '启用' : '禁用' }}</span>
                </el-form-item>
            </el-form>

            <template #footer>
                <el-button @click="handleDialogClose">取消</el-button>
                <el-button type="primary" @click="handleSubmit">{{ editingId ? '更新' : '添加' }}</el-button>
            </template>
        </el-dialog>

        <!-- 员工列表卡片 -->
        <el-card style="margin-top: 20px">
            <template #header>
                <span>员工列表</span>
            </template>
            <el-table :data="employeeList" style="width: 100%" v-loading="loading">
                <el-table-column prop="id" label="ID" width="80" />
                <el-table-column prop="work_id" label="工号" width="120" />
                <el-table-column prop="name" label="姓名" width="120" />
                <el-table-column prop="department" label="作业区/科室" />
                <el-table-column prop="category" label="人员类别" width="120" />
                <el-table-column prop="phone" label="手机号" width="130" />
                <el-table-column prop="enabled" label="启用" width="80">
                    <template #default="scope">
                        <el-tag :type="scope.row.enabled ? 'success' : 'danger'">
                            {{ scope.row.enabled ? '是' : '否' }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column label="操作" width="180">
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
import { reactive, ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getEmployeeList, addEmployee, updateEmployee, deleteEmployee } from '@/api/users'
import type { Employee } from '@/api/users'

const formRef = ref()

const form = reactive({
    workId: '',
    name: '',
    department: '',
    category: '',
    phone: '',
    remark: '',
    enabled: true
})

const rules = {
    workId: [{ required: true, message: '请输入工号', trigger: 'blur' }],
    name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
    department: [{ required: true, message: '请输入作业区/科室', trigger: 'blur' }],
    category: [{ required: true, message: '请选择人员类别', trigger: 'change' }],
    phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }]
}

const employeeList = ref<Employee[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const loading = ref(false)
const editingId = ref('')
const dialogVisible = ref(false)

// 加载员工列表
const loadData = async () => {
    loading.value = true
    try {
        const res = await getEmployeeList({ page: currentPage.value, size: pageSize.value })
        employeeList.value = res.data.list
        total.value = res.data.total
    } catch (error) {
        ElMessage.error('加载员工列表失败')
    } finally {
        loading.value = false
    }
}

const handleSubmit = () => {
    formRef.value.validate(async (valid: boolean) => {
        if (valid) {
            loading.value = true
            try {
                if (editingId.value) {
                    await updateEmployee(editingId.value, {
                        work_id: form.workId,
                        name: form.name,
                        department: form.department,
                        category: form.category,
                        level: form.level,
                        phone: form.phone,
                        remark: form.remark,
                        enabled: form.enabled
                    })
                    ElMessage.success('更新成功')
                } else {
                    await addEmployee({
                        work_id: form.workId,
                        name: form.name,
                        department: form.department,
                        category: form.category,
                        level: form.level,
                        phone: form.phone,
                        remark: form.remark,
                        enabled: form.enabled
                    })
                    ElMessage.success('添加成功')
                }
                handleDialogClose()
                loadData()
            } catch (error) {
                ElMessage.error(editingId.value ? '更新失败' : '添加失败')
            } finally {
                loading.value = false
            }
        }
    })
}

const handleReset = () => {
    formRef.value?.resetFields()
    editingId.value = ''
}

const handleOpenDialog = () => {
    editingId.value = ''
    form.workId = ''
    form.name = ''
    form.department = ''
    form.category = ''
    form.phone = ''
    form.remark = ''
    form.enabled = true
    dialogVisible.value = true
}

const handleDialogClose = () => {
    dialogVisible.value = false
    editingId.value = ''
    form.workId = ''
    form.name = ''
    form.department = ''
    form.category = ''
    form.phone = ''
    form.remark = ''
    form.enabled = true
}

const handleEdit = (row: Employee) => {
    editingId.value = String(row.id || '')
    form.workId = row.work_id
    form.name = row.name
    form.department = row.department
    form.category = row.category
    form.phone = row.phone
    form.remark = row.remark || ''
    form.enabled = row.enabled ?? true
    dialogVisible.value = true
    ElMessage.info('编辑模式')
}

const handleDelete = (row: Employee) => {
    ElMessageBox.confirm(`确定删除员工 "${row.name}" 吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(async () => {
        loading.value = true
        try {
            await deleteEmployee(row.id!)
            ElMessage.success('删除成功')
            loadData()
        } catch (error) {
            ElMessage.error('删除失败')
        } finally {
            loading.value = false
        }
    }).catch(() => { })
}

onMounted(() => {
    loadData()
})
</script>

<style scoped>
.employee-container {
    padding: 20px;
}

.card-header {
    font-size: 18px;
    font-weight: bold;
}
</style>
