import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const AUTH_STORAGE_KEY = 'smartstock_auth_user'

const DEMO_ACCOUNTS = [
  {
    username: 'thai899',
    email: 'thukho@smartstock.vn',
    password: '123456',
    fullName: 'Trịnh Hoàng Thái',
    initials: 'TH',
    role: 'Thủ kho',
    branch: 'Kho Tổng Công Nghệ'
  },
  {
    username: 'admin',
    email: 'admin@smartstock.vn',
    password: 'admin123',
    fullName: 'Nguyễn Minh Quân',
    initials: 'MQ',
    role: 'Quản trị viên',
    branch: 'Trụ sở Dragon Vision'
  }
]

function loadStoredUser() {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref(loadStoredUser())
  const isAuthenticated = computed(() => Boolean(user.value))

  const login = (identifier, password) => {
    const cleanId = String(identifier || '').trim().toLowerCase()
    const cleanPass = String(password || '').trim()

    if (!cleanId || !cleanPass) {
      return { ok: false, message: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.' }
    }

    const matched = DEMO_ACCOUNTS.find(
      (acc) =>
        (acc.username.toLowerCase() === cleanId || acc.email.toLowerCase() === cleanId) &&
        acc.password === cleanPass
    )

    if (!matched) {
      return {
        ok: false,
        message: 'Sai tên đăng nhập hoặc mật khẩu. Thử tài khoản demo thai899 / 123456.'
      }
    }

    const sessionUser = {
      username: matched.username,
      email: matched.email,
      fullName: matched.fullName,
      initials: matched.initials,
      role: matched.role,
      branch: matched.branch,
      loggedInAt: new Date().toISOString()
    }

    user.value = sessionUser
    if (typeof window !== 'undefined') {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionUser))
    }
    return { ok: true, user: sessionUser }
  }

  const logout = () => {
    user.value = null
    if (typeof window !== 'undefined') {
      localStorage.removeItem(AUTH_STORAGE_KEY)
    }
  }

  return {
    user,
    isAuthenticated,
    demoAccounts: DEMO_ACCOUNTS,
    login,
    logout
  }
})

