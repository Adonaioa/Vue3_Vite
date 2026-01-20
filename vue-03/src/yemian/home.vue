<template>
  <div class="common-layout">
    <el-container>
      <!-- 顶部导航栏 -->
      <el-header class="header">
        <div class="logo">
          <el-icon style="font-size: 28px; margin-right: 10px">
            <Promotion />
          </el-icon>
          <span>后台管理系统</span>
        </div>
        <div class="header-right">
          <el-icon style="font-size: 20px; margin-right: 20px; cursor: pointer">
            <Bell />
          </el-icon>
          <el-dropdown trigger="click" @command="onCommand">
            <div class="user-info">
              <el-avatar :size="32">{{ userInitial }}</el-avatar>
              <span style="margin-left: 8px">{{ userName }}</span>
              <el-tag v-if="!isAuthenticated" type="warning" size="small" style="margin-left: 8px">未登录</el-tag>
              <el-icon style="margin-left: 5px">
                <ArrowDown />
              </el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                <el-dropdown-item command="settings">设置</el-dropdown-item>
                <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-container>
        <!-- 左侧垂直菜单 -->
        <el-aside class="aside" width="200px">
          <el-menu :default-active="activeIndex" class="el-menu-vertical" background-color="#304156"
            text-color="#bfcbd9" active-text-color="#409eff" router @select="handleSelect">
            <el-menu-item index="/kucun">
              <el-icon>
                <House />
              </el-icon>
              <span>首页</span>
            </el-menu-item>

            <el-sub-menu index="2">
              <template #title>
                <el-icon>
                  <Box />
                </el-icon>
                <span>仓库管理</span>
              </template>
              <el-menu-item index="/kucun">当前库存</el-menu-item>
              <el-menu-item index="/ruku">物品入库</el-menu-item>
              <el-menu-item index="/chuku">物品出库</el-menu-item>
              <el-menu-item index="/tianjia">添加新条目</el-menu-item>
            </el-sub-menu>

            <el-sub-menu index="3">
              <template #title>
                <el-icon>
                  <User />
                </el-icon>
                <span>人员管理</span>
              </template>
              <el-menu-item index="/yonghugl">员工管理</el-menu-item>
              <el-menu-item index="/zhanghugl">账户管理</el-menu-item>
            </el-sub-menu>

            <el-menu-item index="4">
              <el-icon>
                <DataAnalysis />
              </el-icon>
              <span>数据统计</span>
            </el-menu-item>

            <el-sub-menu index="5">
              <template #title>
                <el-icon>
                  <Setting />
                </el-icon>
                <span>系统设置</span>
              </template>
              <el-menu-item index="/luyoupz">动态路由配置</el-menu-item>
              <el-menu-item index="/apigl">API接口管理</el-menu-item>
              <el-menu-item index="/liucheng">自定义流程审批</el-menu-item>
              <el-menu-item index="/menugl">菜单管理</el-menu-item>
            </el-sub-menu>
          </el-menu>
        </el-aside>

        <!-- 右侧主内容区 -->
        <el-container>
          <el-main class="main">
            <router-view />
          </el-main>

          <el-footer class="footer">
            <span>Copyright © 2026 后台管理系统</span>
          </el-footer>
        </el-container>
      </el-container>
    </el-container>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  House,
  User,
  Setting,
  DataAnalysis,
  Promotion,
  Bell,
  ArrowDown,
  Box
} from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const activeIndex = ref(route.path)

const isAuthenticated = computed(() => userStore.isAuthenticated)
const userName = computed(() => userStore.userInfo?.nickname || userStore.userInfo?.username || '访客')
const userInitial = computed(() => userName.value.charAt(0).toUpperCase())

const handleSelect = (key: string, keyPath: string[]) => {
  router.push(key)
}

const onCommand = async (command: string | number | object) => {
  if (command === 'profile') {
    router.push('/profile')
    return
  }
  if (command === 'settings') {
    router.push('/apigl')
    return
  }
  if (command === 'logout') {
    await userStore.logout()
    router.push('/login')
  }
}

watch(
  () => route.path,
  (newPath) => {
    activeIndex.value = newPath
  },
  { immediate: true }
)
</script>

<style scoped>
.common-layout {
  height: 100vh;
  width: 100vw;
}

.el-container {
  height: 100%;
}

/* 顶部导航栏 */
.header {
  background-color: #409eff;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.logo {
  display: flex;
  align-items: center;
  font-size: 20px;
  font-weight: bold;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 5px 10px;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.user-info:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

/* 左侧菜单 */
.aside {
  background-color: #304156;
  overflow-y: auto;
}

.el-menu-vertical {
  border: none;
  height: 100%;
}

.el-menu-vertical:not(.el-menu--collapse) {
  width: 200px;
}

/* 主内容区 */
.main {
  background-color: #f0f2f5;
  padding: 20px;
  overflow-y: auto;
}

.content-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.content {
  padding: 20px;
}

/* 底部 */
.footer {
  background-color: #fff;
  color: #666;
  display: flex;
  align-items: center;
  justify-content: center;
  border-top: 1px solid #e6e6e6;
  font-size: 14px;
}

/* 滚动条样式 */
.aside::-webkit-scrollbar {
  width: 6px;
}

.aside::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}

.aside::-webkit-scrollbar-thumb:hover {
  background-color: rgba(255, 255, 255, 0.3);
}
</style>