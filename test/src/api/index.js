import axios from 'axios'
import router from '../router'
import { ElMessage } from 'element-plus'

const request = axios.create({
  baseURL: '/api',
  timeout: 10000
})

// 请求拦截：自动携带 token
request.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = 'Bearer ' + token
  }
  return config
})

// 响应拦截
request.interceptors.response.use(
  response => {
    const res = response.data
    if (res.code !== 200) {
      // 业务错误：直接返回，不 reject，让调用方处理
      return { ...res, _isError: true }
    }
    return res
  },
  error => {
    // HTTP 错误（401、500 等）
    if (error.response) {
      const status = error.response.status
      const msg = error.response.data?.msg || '服务器异常'
      if (status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        router.push('/login')
      }
      return { code: status, msg, _isError: true }
    }
    // 网络错误（断网、超时等）
    return { code: -1, msg: '网络连接失败，请检查网络', _isError: true }
  }
)

// 注册接口
export function register(data) {
  return request.post('/register', data)
}

// 登录接口
export function login(data) {
  return request.post('/login', data)
}

// 获取用户信息
export function getUserInfo() {
  return request.get('/userinfo')
}