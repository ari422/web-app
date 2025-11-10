<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
    <div class="max-w-md w-full space-y-8">
      <div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
          Login Bot Utama
        </h2>
      </div>
      <form class="mt-8 space-y-6" @submit.prevent="login">
        <div class="rounded-md shadow-sm -space-y-px">
          <div>
            <label for="username" class="sr-only">Username</label>
            <input
              id="username"
              v-model="form.username"
              name="username"
              type="text"
              required
              class="relative block w-full rounded-t-md border-0 py-3 px-4 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:z-10 focus:ring-2 focus:ring-inset focus:ring-blue-500 dark:bg-gray-800 dark:text-white dark:ring-gray-600"
              placeholder="Username"
            >
          </div>
          <div class="relative">
            <label for="password" class="sr-only">Password</label>
            <input
              :type="showPassword ? 'text' : 'password'"
              id="password"
              v-model="form.password"
              name="password"
              required
              class="relative block w-full rounded-b-md border-0 py-3 px-4 pr-12 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:z-10 focus:ring-2 focus:ring-inset focus:ring-blue-500 dark:bg-gray-800 dark:text-white dark:ring-gray-600"
              placeholder="Password"
            >
            <button
              type="button"
              class="absolute inset-y-0 right-0 pr-3 flex items-center"
              @click="showPassword = !showPassword"
            >
              <EyeIcon v-if="!showPassword" class="h-5 w-5 text-gray-400" />
              <EyeSlashIcon v-else class="h-5 w-5 text-gray-400" />
            </button>
          </div>
        </div>

        <div>
          <button
            type="submit"
            :disabled="loading"
            class="group relative flex w-full justify-center rounded-md bg-blue-600 py-3 px-4 text-sm font-semibold text-white hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="loading">Loading...</span>
            <span v-else>Login</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { EyeIcon, EyeSlashIcon } from '@heroicons/vue/24/outline'
import { ref } from 'vue'
import { useAppStore } from '../stores/app'
import apiService from '../services/api'
import websocketService from '../services/websocket'

export default {
  name: 'LoginView',
  components: {
    EyeIcon,
    EyeSlashIcon
  },
  emits: ['login-success'],
  setup(props, { emit }) {
    const store = useAppStore()
    
    const form = ref({
      username: '',
      password: ''
    })
    const showPassword = ref(false)
    const loading = ref(false)

    const login = async () => {
      loading.value = true
      const result = await apiService.login(form.value.username, form.value.password)
      
      if (result.success) {
        try {
          await websocketService.connect()
          store.setMainBot({
            username: form.value.username,
            password: form.value.password,
            id: result.data.user.id,
            session: result.data.session,
            isLoggedIn: true
          })
          localStorage.setItem('mainBotLoggedIn', 'true')
          emit('login-success')
        } catch (error) {
          store.addLog({ type: 'error', message: `WebSocket connection failed: ${error.message}` })
        }
      }
      loading.value = false
    }

    return {
      form,
      showPassword,
      loading,
      login
    }
  }
}
</script>