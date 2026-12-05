import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const AUTH_STORAGE_KEY = 'smartstock_auth_user'
const REGISTERED_USERS_KEY = 'smartstock_registered_users'

const DEFAULT_ACCOUNTS = [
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

function loadRegisteredUsers() {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(REGISTERED_USERS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function makeInitials(fullName) {
  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'NV'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase()
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref(loadStoredUser())
  const registeredUsers = ref(loadRegisteredUsers())
  const isAuthenticated = computed(() => Boolean(user.value))

  const getAllAccounts = () => [...DEFAULT_ACCOUNTS, ...registeredUsers.value]

  const persistSession = (account) => {
    const sessionUser = {
      username: account.username,
      email: account.email,
      fullName: account.fullName,
      initials: account.initials || makeInitials(account.fullName),
      role: account.role,
      branch: account.branch || 'Kho Tổng Công Nghệ',
      loggedInAt: new Date().toISOString()
    }
    user.value = sessionUser
    if (typeof window !== 'undefined') {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionUser))
    }
    return sessionUser
  }

  const login = (identifier, password) => {
    const cleanId = String(identifier || '').trim().toLowerCase()
    const cleanPass = String(password || '').trim()

    if (!cleanId || !cleanPass) {
      return { ok: false, message: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.' }
    }

    const matched = getAllAccounts().find(
      (acc) =>
        (acc.username.toLowerCase() === cleanId || acc.email.toLowerCase() === cleanId) &&
        acc.password === cleanPass
    )

    if (!matched) {
      return {
        ok: false,
        message: 'Sai tên đăng nhập hoặc mật khẩu. Vui lòng kiểm tra lại.'
      }
    }

    const sessionUser = persistSession(matched)
    return { ok: true, user: sessionUser }
  }

  const register = ({ fullName, username, email, password, role = 'Thủ kho', branch = 'Kho Tổng Công Nghệ' }) => {
    const cleanName = String(fullName || '').trim()
    const cleanUsername = String(username || '').trim()
    const cleanEmail = String(email || '').trim().toLowerCase()
    const cleanPassword = String(password || '').trim()

    if (!cleanName || !cleanUsername || !cleanEmail || !cleanPassword) {
      return { ok: false, message: 'Vui lòng điền đầy đủ thông tin đăng ký.' }
    }

    if (cleanUsername.length < 3 || /\s/.test(cleanUsername)) {
      return { ok: false, message: 'Tên đăng nhập phải từ 3 ký tự trở lên và không chứa khoảng trắng.' }
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, message: 'Địa chỉ email không hợp lệ.' }
    }

    if (cleanPassword.length < 6) {
      return { ok: false, message: 'Mật khẩu phải có ít nhất 6 ký tự.' }
    }

    const accounts = getAllAccounts()
    if (accounts.some((acc) => acc.username.toLowerCase() === cleanUsername.toLowerCase())) {
      return { ok: false, message: 'Tên đăng nhập này đã tồn tại. Vui lòng chọn tên khác.' }
    }
    if (accounts.some((acc) => acc.email.toLowerCase() === cleanEmail)) {
      return { ok: false, message: 'Email này đã được đăng ký. Vui lòng dùng email khác.' }
    }

    const newAccount = {
      username: cleanUsername,
      email: cleanEmail,
      password: cleanPassword,
      fullName: cleanName,
      initials: makeInitials(cleanName),
      role,
      branch
    }

    registeredUsers.value.push(newAccount)
    if (typeof window !== 'undefined') {
      localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(registeredUsers.value))
    }

    const sessionUser = persistSession(newAccount)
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
    login,
    register,
    logout
  }
})
