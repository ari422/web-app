<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
    <div class="max-w-md w-full space-y-8">
      <div class="text-center">
        <CpuChipIcon class="w-16 h-16 text-blue-600 dark:text-blue-400 mx-auto mb-4" />
        <h1 class="text-4xl font-extrabold">
          TolistXsutopo
        </h1>
        <h2 class="text-1xl font-extrabold text-gray-900 dark:text-white">
          Main Bot Login
        </h2>
        <p class="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Login with main bot credentials (API + WebSocket)
        </p>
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
              placeholder="Main Bot Username"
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
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white pr-12"
              placeholder="Main Bot Password"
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

        <div class="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div class="flex items-center">
            <InformationCircleIcon class="h-5 w-5 text-blue-600 dark:text-blue-400 mr-2" />
            <p class="text-sm text-blue-700 dark:text-blue-300">
              Main bot will connect to both API and WebSocket for real-time monitoring.
            </p>
          </div>
        </div>

        <div>
          <button
            type="submit"
            :disabled="loading"
            class="group relative flex w-full justify-center rounded-md bg-blue-600 py-3 px-4 text-sm font-semibold text-white hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="loading" class="flex items-center">
              <ArrowPathIcon class="w-4 h-4 mr-2 animate-spin" />
              Connecting...
            </span>
            <span v-else>Login as Main Bot</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { 
  EyeIcon, 
  EyeSlashIcon, 
  CpuChipIcon,
  InformationCircleIcon,
  ArrowPathIcon
} from '@heroicons/vue/24/outline'
import { ref } from 'vue'
import { useAppStore } from '../stores/app'
import apiService from '../services/api'
import websocketService from '../services/websocket'

export default {
  name: 'LoginView',
  components: {
    EyeIcon,
    EyeSlashIcon,
    CpuChipIcon,
    InformationCircleIcon,
    ArrowPathIcon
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
      
      try {
        // Login API untuk bot utama
        const result = await apiService.loginMainBot(form.value.username, form.value.password, store)
        
        if (result.success) {
          // Set main bot data
          store.setMainBot({
            username: form.value.username,
            password: form.value.password,
            id: result.data.user.id,
            session: result.userData.session,
            isLoggedIn: true
          })
          
          // Connect WebSocket untuk bot utama
          try {
            await websocketService.connect(store)
            store.setMainBotWSStatus(true)
            store.addLog({ 
              type: 'success', 
              message: `Main bot "${form.value.username}" connected to WebSocket` 
            })
          } catch (error) {
            store.addLog({ 
              type: 'error', 
              message: `WebSocket connection failed for main bot: ${error.message}` 
            })
            // Tetap lanjut meskipun WebSocket gagal
          }
          
          localStorage.setItem('mainBotLoggedIn', 'true')
          emit('login-success')
        } else {
          store.addLog({ 
            type: 'error', 
            message: `Main bot login failed: ${result.error}` 
          })
        }
      } catch (error) {
        store.addLog({ 
          type: 'error', 
          message: `Error during main bot login: ${error.message}` 
        })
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