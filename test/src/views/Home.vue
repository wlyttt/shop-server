<template>
  <div class="home">
    <div class="home-card">
      <h1>欢迎回来, {{ userInfo.username || '加载中...' }} 👋</h1>
      <p class="sub">用户 ID：{{ userInfo.userId }}</p>
      <el-button type="danger" @click="handleLogout" size="large">退出登录</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getUserInfo } from '../api'

const router = useRouter()
const userInfo = ref({ username: '', userId: '' })

const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    type: 'warning'
  }).then(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    ElMessage.success('已退出登录')
    router.push('/login')
  }).catch(() => {})
}

onMounted(async () => {
  try {
    const res = await getUserInfo()
    userInfo.value = res.data
  } catch (e) {
    console.error('获取用户信息失败:', e)
  }
})
</script>

<style scoped>
.home {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.home-card {
  background: #fff;
  padding: 60px 80px;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
}

.home-card h1 {
  color: #333;
  margin-bottom: 10px;
}

.sub {
  color: #888;
  margin-bottom: 30px;
}
</style>
