<template>
  <div class="auth-container">
    <div class="auth-card">
      <h2 class="title">{{ isRegister ? '注册' : '登录' }}</h2>

      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px" class="form">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" placeholder="请输入密码" show-password />
        </el-form-item>

        <el-form-item v-if="isRegister" label="确认密码" prop="confirmPassword">
          <el-input v-model="form.confirmPassword" type="password" placeholder="请再次输入密码" show-password />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="loading" @click="handleSubmit" class="submit-btn">
            {{ isRegister ? '立即注册' : '立即登录' }}
          </el-button>
        </el-form-item>
      </el-form>

      <div class="switch" @click="toggleMode">
        {{ isRegister ? '已有账号？去登录' : '还没账号？去注册' }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { register, login } from '../api'

const router = useRouter()
const formRef = ref(null)
const isRegister = ref(false)
const loading = ref(false)

const form = reactive({
  username: '',
  password: '',
  confirmPassword: ''
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少 6 位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== form.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const toggleMode = () => {
  isRegister.value = !isRegister.value
  form.username = ''
  form.password = ''
  form.confirmPassword = ''
  formRef.value?.clearValidate()
}

const handleSubmit = async () => {
  formRef.value?.validate(async valid => {
    if (!valid) return
    loading.value = true
    try {
      if (isRegister.value) {
        const res = await register({ username: form.username, password: form.password })
        if (res._isError) {
          ElMessage.error(res.msg)       // 显示：用户名已存在 等
        } else {
          ElMessage.success('注册成功，请登录')
          isRegister.value = false
          form.password = ''
          form.confirmPassword = ''
          formRef.value?.clearValidate()
        }
      } else {
        const res = await login({ username: form.username, password: form.password })
        if (res._isError) {
          ElMessage.error(res.msg)       // 显示：密码错误 / 账号不存在 等
        } else {
          localStorage.setItem('token', res.data.token)
          localStorage.setItem('userInfo', JSON.stringify(res.data))
          ElMessage.success('登录成功')
          router.push('/home')
        }
      }
    } catch (err) {
      ElMessage.error('请求异常，请稍后重试')
    } finally {
      loading.value = false
    }
  })
}
</script>

<style scoped>
.auth-container {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.auth-card {
  background: #fff;
  padding: 40px 50px;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  width: 420px;
}

.title {
  text-align: center;
  color: #333;
  margin-bottom: 30px;
  font-size: 24px;
}

.form {
  margin-top: 10px;
}

.submit-btn {
  width: 100%;
}

.switch {
  text-align: center;
  color: #667eea;
  cursor: pointer;
  margin-top: 15px;
  font-size: 14px;
  transition: color 0.2s;
}

.switch:hover {
  color: #764ba2;
  text-decoration: underline;
}
</style>