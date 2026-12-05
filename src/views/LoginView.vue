<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import {
  Lock,
  User,
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck,
  Sparkles,
  PackageCheck,
  AlertCircle
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const username = ref('')
const password = ref('')
const showPassword = ref(false)
const errorMessage = ref('')
const isSubmitting = ref(false)

const handleLogin = () => {
  errorMessage.value = ''
  isSubmitting.value = true

  const result = auth.login(username.value, password.value)
  isSubmitting.value = false

  if (!result.ok) {
    errorMessage.value = result.message
    return
  }

  const redirectPath = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
    ? route.query.redirect
    : '/'
  router.replace(redirectPath)
}

const quickLogin = (demoUsername, demoPassword) => {
  username.value = demoUsername
  password.value = demoPassword
  handleLogin()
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
              <span>Xác thực tài khoản Thủ kho &amp; Quản trị viên rõ ràng.</span>
            </div>
          </div>
        </div>

        <div class="mt-8 pt-4 border-t border-white/10 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Dragon Vision AI</span>
          <span>Kho Tổng Công Nghệ</span>
        </div>
      </div>

      <!-- Right Login Form -->
      <div class="md:col-span-7 p-8 md:p-10 flex flex-col justify-center">
        <div>
          <h2 class="text-xl font-extrabold text-slate-900">Đăng nhập hệ thống</h2>
          <p class="text-xs text-slate-500 mt-1">
            Vui lòng đăng nhập để truy cập bảng điều khiển và nghiệp vụ kho.
          </p>
        </div>

        <!-- Error Banner -->
        <div
          v-if="errorMessage"
          class="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2"
        >
          <AlertCircle class="w-4 h-4 shrink-0" />
          <span>{{ errorMessage }}</span>
        </div>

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
                placeholder="Ví dụ: thai899 hoặc admin"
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

        <!-- Quick Demo Login Section -->
        <div class="mt-6 pt-5 border-t border-slate-100">
          <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
            Đăng nhập nhanh (Tài khoản Demo)
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              @click="quickLogin('thai899', '123456')"
              class="p-3 rounded-xl border border-blue-200 bg-blue-50/70 hover:bg-blue-100/70 text-left transition-colors"
            >
              <div class="text-xs font-bold text-blue-800">Thủ kho (Trịnh Hoàng Thái)</div>
              <div class="text-[11px] text-blue-600 font-mono mt-0.5">thai899 / 123456</div>
            </button>

            <button
              type="button"
              @click="quickLogin('admin', 'admin123')"
              class="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-left transition-colors"
            >
              <div class="text-xs font-bold text-slate-800">Quản trị viên (Admin)</div>
              <div class="text-[11px] text-slate-500 font-mono mt-0.5">admin / admin123</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

