<template>
  <div class="profile-page">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>个人中心</span>
          <el-tag type="success" v-if="userStore.userInfo">已登录</el-tag>
          <el-tag type="danger" v-else>未登录</el-tag>
        </div>
      </template>

      <el-form v-loading="loading" :model="form" label-width="100px" :rules="rules" ref="formRef">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="用户名" prop="username">
              <el-input v-model="form.username" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="form.email" placeholder="请输入邮箱" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="姓名" prop="first_name">
              <el-input v-model="form.first_name" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="姓氏" prop="last_name">
              <el-input v-model="form.last_name" placeholder="请输入姓氏" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="电话" prop="profile.phone">
              <el-input v-model="form.profile.phone" placeholder="请输入电话" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="部门" prop="profile.department">
              <el-input v-model="form.profile.department" placeholder="请输入部门" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="职位" prop="profile.position">
              <el-input v-model="form.profile.position" placeholder="请输入职位" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="头像地址" prop="profile.avatar">
              <el-input v-model="form.profile.avatar" placeholder="可选，头像 URL" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item>
          <el-button type="primary" :loading="saving" @click="onSave">保存</el-button>
          <el-button @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" style="margin-top: 16px;">
      <template #header>
        <div class="card-header">
          <span>修改密码</span>
        </div>
      </template>

      <el-form ref="pwdFormRef" :model="pwdForm" :rules="pwdRules" label-width="120px">
        <el-form-item label="原密码" prop="old_password">
          <el-input v-model="pwdForm.old_password" type="password" show-password placeholder="请输入原密码" />
        </el-form-item>
        <el-form-item label="新密码" prop="new_password">
          <el-input v-model="pwdForm.new_password" type="password" show-password placeholder="请输入新密码" />
        </el-form-item>
        <el-form-item label="确认新密码" prop="confirm_password">
          <el-input v-model="pwdForm.confirm_password" type="password" show-password placeholder="请再次输入新密码" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="pwdSaving" @click="onChangePwd">修改密码</el-button>
          <el-button @click="onResetPwd">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { getCurrentUserDetail, updateCurrentUser, changePassword, type UserDetail, type UserProfilePayload } from '@/api/users'

const userStore = useUserStore()
const router = useRouter()
const loading = ref(false)
const saving = ref(false)
const formRef = ref<FormInstance>()
const pwdFormRef = ref<FormInstance>()
const pwdSaving = ref(false)

const emptyProfile = {
  phone: '',
  department: '',
  position: '',
  avatar: ''
}

type UserDetailForm = Omit<UserDetail, 'profile'> & { profile: UserProfilePayload }

const form = reactive<UserDetailForm>({
  id: 0,
  username: '',
  email: '',
  first_name: '',
  last_name: '',
  is_active: true,
  date_joined: '',
  profile: { ...emptyProfile }
})

const rules: FormRules = {
  email: [{ type: 'email', message: '邮箱格式不正确', trigger: 'blur' }],
}

const pwdForm = reactive({
  old_password: '',
  new_password: '',
  confirm_password: ''
})

const pwdRules: FormRules = {
  old_password: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  new_password: [{ required: true, message: '请输入新密码', trigger: 'blur' }],
  confirm_password: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        if (value !== pwdForm.new_password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const applyData = (data: UserDetail) => {
  form.id = data.id
  form.username = data.username
  form.email = data.email || ''
  form.first_name = data.first_name || ''
  form.last_name = data.last_name || ''
  form.is_active = data.is_active
  form.date_joined = data.date_joined
  form.profile = {
    ...emptyProfile,
    ...(data.profile || {})
  }
}

const loadProfile = async () => {
  loading.value = true
  try {
    const response = await getCurrentUserDetail()
    const data = (response as any).data || response
    applyData(data)
  } catch (error: any) {
    ElMessage.error(error?.message || '获取个人信息失败')
  } finally {
    loading.value = false
  }
}

const onSave = () => {
  if (!formRef.value) return
  formRef.value.validate(async valid => {
    if (!valid) return
    saving.value = true
    try {
      const payload: Partial<UserDetail> = {
        email: form.email,
        first_name: form.first_name,
        last_name: form.last_name,
        profile: { ...form.profile }
      }
      await updateCurrentUser(form.id, payload)
      await userStore.fetchUserInfo()
      ElMessage.success('保存成功')
    } catch (error: any) {
      ElMessage.error(error?.message || '保存失败')
    } finally {
      saving.value = false
    }
  })
}

const onReset = () => {
  loadProfile()
}

const onChangePwd = () => {
  if (!pwdFormRef.value) return
  pwdFormRef.value.validate(async valid => {
    if (!valid) return
    pwdSaving.value = true
    try {
      await changePassword({
        old_password: pwdForm.old_password,
        new_password: pwdForm.new_password,
        confirm_password: pwdForm.confirm_password
      })
      ElMessage.success('密码修改成功，请重新登录')
      await userStore.logout()
      router.push('/login')
    } catch (error: any) {
      ElMessage.error(error?.message || '修改密码失败')
    } finally {
      pwdSaving.value = false
    }
  })
}

const onResetPwd = () => {
  pwdForm.old_password = ''
  pwdForm.new_password = ''
  pwdForm.confirm_password = ''
  pwdFormRef.value?.clearValidate()
}

onMounted(() => {
  loadProfile()
})
</script>

<style scoped>
.profile-page {
  padding: 16px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
