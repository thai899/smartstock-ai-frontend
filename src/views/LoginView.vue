<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import {
  Lock,
  User,
  Mail,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  ShieldCheck,
  Sparkles,
  PackageCheck,
  AlertCircle,
  BadgeCheck
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const mode = ref('login') // 'login' | 'register'

// Login form state
const username = ref('')
const password = ref('')
const showPassword = ref(false)

// Register form state
const regFullName = ref('')
const regUsername = ref('')
const regEmail = ref('')
const regRole = ref('Thủ kho')
const regPassword = ref('')
const regConfirmPassword = ref('')
const showRegPassword = ref(false)

const errorMessage = ref('')
const isSubmitting = ref(false)

const switchMode = (nextMode) => {
  mode.value = nextMode
  errorMessage.value = ''
}

const redirectAfterAuth = () => {
  const redirectPath =
    typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
      ? route.query.redirect
      : '/'
  router.replace(redirectPath)
}

const handleLogin = () => {
  errorMessage.value = ''
  isSubmitting.value = true

  const result = auth.login(username.value, password.value)
  isSubmitting.value = false

  if (!result.ok) {
    errorMessage.value = result.message
    return
  }

  redirectAfterAuth()
}

const handleRegister = () => {
  errorMessage.value = ''

  if (regPassword.value !== regConfirmPassword.value) {
    errorMessage.value = 'Mật khẩu xác nhận không khớp.'
    return
  }

  isSubmitting.value = true
  const result = auth.register({
    fullName: regFullName.value,
    username: regUsername.value,
    email: regEmail.value,
    password: regPassword.value,
    role: regRole.value
  })
  isSubmitting.value = false

  if (!result.ok) {
    errorMessage.value = result.message
    return
  }

  redirectAfterAuth()
}
</script>

<template>
  <div class="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans">
    <div class="w-full max-w-4xl bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden grid grid-cols-1 md:grid-cols-12">
      <!-- Left Branding Panel -->
      <div class="md:col-span-5 bg-gradient-to-br from-[#03112c] via-slate-900 to-blue-950 text-white p-8 flex flex-col justify-between">
        <div>
          <div class="w-full h-[54px] bg-white/5 rounded-xl px-2 flex items-center justify-center border border-white/10">
            <img
              src="/logo.png"
              alt="Dragon Vision - SmartStock AI"
              class="h-[44px] object-contain"
            />
          </div>

          <div class="mt-6">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-[11px] font-bold">
              <Sparkles class="w-3.5 h-3.5" />
              SmartStock AI v2.5
            </span>
            <h1 class="mt-3 text-2xl font-extrabold tracking-tight leading-snug">
              Quản lý Kho Hàng Thông Minh
            </h1>
            <p class="mt-2 text-xs text-slate-300 leading-relaxed">
              Hệ thống quản trị tồn kho thiết bị công nghệ &amp; linh kiện tích hợp Trợ lý AI phân tích thời gian thực.
            </p>
          </div>

          <div class="mt-6 space-y-3 text-xs text-slate-200">
            <div class="flex items-start gap-2.5">
              <PackageCheck class="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Theo dõi tồn kho, nhập xuất và cảnh báo sắp hết hàng tức thì.</span>
            </div>
            <div class="flex items-start gap-2.5">
              <Sparkles class="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>Trợ lý AI Gemini hỗ trợ hỏi đáp tự do và gợi ý nhập hàng tối ưu.</span>
            </div>
            <div class="flex items-start gap-2.5">
              <ShieldCheck class="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <span>Quản lý tài khoản Thủ kho &amp; Quản trị viên bảo mật.</span>
            </div>
          </div>
        </div>

        <div class="mt-8 pt-4 border-t border-white/10 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Dragon Vision AI</span>
          <span>Kho Tổng Công Nghệ</span>
        </div>
      </div>

      <!-- Right Auth Form Panel -->
      <div class="md:col-span-7 p-8 md:p-10 flex flex-col justify-center">
        <!-- Mode Switcher Tabs -->
        <div class="grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200/80 mb-6">
          <button
            type="button"
            @click="switchMode('login')"
            class="py-2 rounded-lg text-xs font-bold transition-all"
            :class="mode === 'login' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'"
          >
            Đăng nhập
          </button>
          <button
            type="button"
            @click="switchMode('register')"
            class="py-2 rounded-lg text-xs font-bold transition-all"
            :class="mode === 'register' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'"
          >
            Đăng ký tài khoản
          </button>
        </div>

        <!-- Error Banner -->
        <div
          v-if="errorMessage"
          class="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2"
        >
          <AlertCircle class="w-4 h-4 shrink-0" />
          <span>{{ errorMessage }}</span>
        </div>

        <!-- LOGIN FORM -->
        <div v-if="mode === 'login'">
          <h2 class="text-xl font-extrabold text-slate-900">Đăng nhập hệ thống</h2>
          <p class="text-xs text-slate-500 mt-1">
            Nhập tài khoản hoặc email của bạn để truy cập bảng điều khiển kho.
          </p>

          <form @submit.prevent="handleLogin" class="mt-5 space-y-4">
            <div>
              <label for="login-username" class="block text-xs font-bold text-slate-700 mb-1.5">
                Tên đăng nhập hoặc Email
              </label>
              <div class="relative">
                <User class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-username"
                  name="username"
                  v-model="username"
                  type="text"
                  autocomplete="username"
                  placeholder="Nhập tên đăng nhập hoặc email"
                  class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 text-sm text-slate-800"
                />
              </div>
            </div>

            <div>
              <label for="login-password" class="block text-xs font-bold text-slate-700 mb-1.5">
                Mật khẩu
              </label>
              <div class="relative">
                <Lock class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  name="password"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  autocomplete="current-password"
                  placeholder="Nhập mật khẩu"
                  class="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 text-sm text-slate-800"
                />
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  :aria-label="showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'"
                >
                  <EyeOff v-if="showPassword" class="w-4 h-4" />
                  <Eye v-else class="w-4 h-4" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              :disabled="isSubmitting"
              class="w-full py-2.5 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
            >
              <LogIn class="w-4 h-4" />
              <span>Đăng nhập</span>
            </button>
          </form>

          <p class="mt-5 text-center text-xs text-slate-500">
            Chưa có tài khoản?
            <button
              type="button"
              @click="switchMode('register')"
              class="font-bold text-blue-700 hover:underline ml-1"
            >
              Đăng ký ngay
            </button>
          </p>
        </div>

        <!-- REGISTER FORM -->
        <div v-else>
          <h2 class="text-xl font-extrabold text-slate-900">Tạo tài khoản mới</h2>
          <p class="text-xs text-slate-500 mt-1">
            Đăng ký tài khoản nhân sự kho để sử dụng SmartStock AI.
          </p>

          <form @submit.prevent="handleRegister" class="mt-4 space-y-3.5">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="reg-fullname" class="block text-xs font-bold text-slate-700 mb-1">
                  Họ và tên
                </label>
                <div class="relative">
                  <BadgeCheck class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-fullname"
                    name="fullName"
                    v-model="regFullName"
                    type="text"
                    placeholder="Nguyễn Văn An"
                    class="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 text-xs text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label for="reg-username" class="block text-xs font-bold text-slate-700 mb-1">
                  Tên đăng nhập
                </label>
                <div class="relative">
                  <User class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-username"
                    name="regUsername"
                    v-model="regUsername"
                    type="text"
                    autocomplete="username"
                    placeholder="annguyen"
                    class="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 text-xs text-slate-800"
                  />
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="reg-email" class="block text-xs font-bold text-slate-700 mb-1">
                  Email
                </label>
                <div class="relative">
                  <Mail class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-email"
                    name="email"
                    v-model="regEmail"
                    type="email"
                    autocomplete="email"
                    placeholder="an@smartstock.vn"
                    class="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 text-xs text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label for="reg-role" class="block text-xs font-bold text-slate-700 mb-1">
                  Vai trò
                </label>
                <select
                  id="reg-role"
                  name="role"
                  v-model="regRole"
                  class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 text-xs font-medium text-slate-800"
                >
                  <option value="Thủ kho">Thủ kho</option>
                  <option value="Nhân viên kho">Nhân viên kho</option>
                  <option value="Quản trị viên">Quản trị viên</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="reg-password" class="block text-xs font-bold text-slate-700 mb-1">
                  Mật khẩu (tối thiểu 6 ký tự)
                </label>
                <div class="relative">
                  <Lock class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-password"
                    name="newPassword"
                    v-model="regPassword"
                    :type="showRegPassword ? 'text' : 'password'"
                    autocomplete="new-password"
                    placeholder="••••••"
                    class="w-full pl-9 pr-9 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 text-xs text-slate-800"
                  />
                  <button
                    type="button"
                    @click="showRegPassword = !showRegPassword"
                    class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    :aria-label="showRegPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'"
                  >
                    <EyeOff v-if="showRegPassword" class="w-3.5 h-3.5" />
                    <Eye v-else class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <label for="reg-confirm-password" class="block text-xs font-bold text-slate-700 mb-1">
                  Xác nhận mật khẩu
                </label>
                <div class="relative">
                  <Lock class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-confirm-password"
                    name="confirmPassword"
                    v-model="regConfirmPassword"
                    :type="showRegPassword ? 'text' : 'password'"
                    autocomplete="new-password"
                    placeholder="Nhập lại mật khẩu"
                    class="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 text-xs text-slate-800"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              :disabled="isSubmitting"
              class="w-full py-2.5 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 mt-1"
            >
              <UserPlus class="w-4 h-4" />
              <span>Đăng ký &amp; Vào hệ thống</span>
            </button>
          </form>

          <p class="mt-4 text-center text-xs text-slate-500">
            Đã có tài khoản?
            <button
              type="button"
              @click="switchMode('login')"
              class="font-bold text-blue-700 hover:underline ml-1"
            >
              Đăng nhập ngay
            </button>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
