<template>
  <div class="account-page">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <div>
            <span>用户账户管理</span>
            <el-tag type="info" size="small" style="margin-left: 8px">默认密码 123456</el-tag>
          </div>
          <div>
            <el-button type="primary" @click="openCreate">+ 新建账户</el-button>
          </div>
        </div>
      </template>

      <el-table :data="list" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="username" label="用户名" width="140" />
        <el-table-column prop="email" label="邮箱" />
        <el-table-column prop="first_name" label="名" width="120" />
        <el-table-column prop="last_name" label="姓" width="120" />
        <el-table-column label="启用" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.is_active ? 'success' : 'danger'">{{ scope.row.is_active ? '是' : '否' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="openEdit(scope.row)">编辑</el-button>
            <el-button size="small" type="warning" @click="handleResetPwd(scope.row)">重置密码</el-button>
            <el-button size="small" type="danger" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div style="margin-top: 16px; text-align: center">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="fetchList"
          @size-change="fetchList"
        />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑账户' : '新建账户'" width="520px" @close="onDialogClose">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" :disabled="!!editingId" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="名" prop="first_name">
          <el-input v-model="form.first_name" placeholder="请输入名" />
        </el-form-item>
        <el-form-item label="姓" prop="last_name">
          <el-input v-model="form.last_name" placeholder="请输入姓" />
        </el-form-item>
        <el-form-item label="密码" prop="password" v-if="!editingId">
          <el-input v-model="form.password" type="password" show-password placeholder="不填默认 123456" />
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="form.is_active" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import {
  getAccountList,
  createAccount,
  updateAccount,
  deleteAccount,
  resetUserPassword,
  type UserDetail
} from '@/api/users'

const list = ref<UserDetail[]>([])
const loading = ref(false)
const saving = ref(false)
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)
const dialogVisible = ref(false)
const editingId = ref<number | null>(null)
const formRef = ref<FormInstance>()

const form = reactive<Partial<UserDetail>>({
  username: '',
  email: '',
  first_name: '',
  last_name: '',
  password: '',
  is_active: true,
})

const rules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  email: [{ type: 'email', message: '邮箱格式不正确', trigger: 'blur' }],
}

const fetchList = async () => {
  loading.value = true
  try {
    const res = await getAccountList({ page: page.value, size: pageSize.value })
    const data = (res as any).data || res
    list.value = data.list || data.results || []
    total.value = data.total || data.count || 0
  } catch (error) {
    ElMessage.error('加载账户失败')
  } finally {
    loading.value = false
  }
}

const openCreate = () => {
  editingId.value = null
  Object.assign(form, {
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    is_active: true,
  })
  dialogVisible.value = true
}

const openEdit = (row: UserDetail) => {
  editingId.value = row.id
  Object.assign(form, {
    username: row.username,
    email: row.email,
    first_name: row.first_name,
    last_name: row.last_name,
    password: '',
    is_active: row.is_active,
  })
  dialogVisible.value = true
}

const handleSubmit = () => {
  if (!formRef.value) return
  formRef.value.validate(async valid => {
    if (!valid) return
    saving.value = true
    try {
      if (editingId.value) {
        await updateAccount(editingId.value, {
          email: form.email,
          first_name: form.first_name,
          last_name: form.last_name,
          is_active: form.is_active,
        })
        ElMessage.success('更新成功')
      } else {
        await createAccount({
          username: form.username,
          email: form.email,
          first_name: form.first_name,
          last_name: form.last_name,
          password: form.password,
          is_active: form.is_active,
        })
        ElMessage.success('创建成功')
      }
      dialogVisible.value = false
      fetchList()
    } catch (error: any) {
      ElMessage.error(error?.message || '保存失败')
    } finally {
      saving.value = false
    }
  })
}

const handleDelete = (row: UserDetail) => {
  ElMessageBox.confirm(`确定删除账号 “${row.username}” 吗？`, '提示', { type: 'warning' })
    .then(async () => {
      try {
        await deleteAccount(row.id)
        ElMessage.success('删除成功')
        fetchList()
      } catch (error: any) {
        ElMessage.error(error?.message || '删除失败')
      }
    })
    .catch(() => {})
}

const handleResetPwd = (row: UserDetail) => {
  ElMessageBox.prompt(`为账号 “${row.username}” 重置密码`, '重置密码', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPlaceholder: '输入新密码，留空将重置为 123456',
    inputType: 'password',
    showCancelButton: true,
    closeOnClickModal: false,
  })
    .then(async ({ value }) => {
      const newPwd = value || '123456'
      await resetUserPassword(row.id, { new_password: newPwd, confirm_password: newPwd })
      ElMessage.success('密码已重置')
    })
    .catch(() => {})
}

const onDialogClose = () => {
  formRef.value?.clearValidate()
}

onMounted(() => {
  fetchList()
})
</script>

<style scoped>
.account-page {
  padding: 16px;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-weight: 600;
}
</style>
