<template>
  <div class="login-container flex flex-center">
    <div class="login-card">
      <div class="logo-wrapper">
        <img src="../assets/logo.png" alt="Medisin Logo" class="logo-img" />
      </div>
      <form @submit.prevent="handleLogin" class="login-form">
        <input
          v-model="form.email"
          type="text"
          placeholder="Username"
          class="pill-input-grey"
          required
        />
        <input
          v-model="form.password"
          type="password"
          placeholder="Password"
          class="pill-input-grey"
          required
        />
        <button type="submit" class="pill-login-btn" :disabled="loading">
          {{ loading ? 'LOGGING IN...' : 'LOGIN' }}
        </button>
      </form>
      <div v-if="errorMessage" class="error-message q-mt-md text-negative">
        {{ errorMessage }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/index'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({
  email: '',
  password: ''
})

const loading = ref(false)
const errorMessage = ref('')

async function handleLogin() {
  loading.value = true
  errorMessage.value = ''
  try {
    await authStore.login(form.email, form.password)
    router.push('/')
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message ||
      'Login gagal. Silakan periksa kembali username dan password Anda.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  background-color: #0060d0; /* Matches exact blue background */
  min-height: 100vh;
  width: 100%;
}
.login-card {
  background-color: #ffffff;
  border-radius: 24px; /* Highly rounded corners */
  padding: 40px 30px;
  width: 360px;
  max-width: 90vw;
  box-shadow: 0px 8px 30px rgba(0, 0, 0, 0.15);
  text-align: center;
}
.logo-wrapper {
  margin-bottom: 25px;
}
.logo-img {
  max-width: 160px;
  height: auto;
}
.pill-input-grey {
  background-color: #dcdcdc; /* Grey inputs */
  color: #333333;
  border: none;
  border-radius: 9999px; /* Pill */
  padding: 12px 24px;
  width: 100%;
  font-size: 14px;
  outline: none;
  margin-bottom: 16px;
  box-sizing: border-box;
}
.pill-input-grey::placeholder {
  color: #7f7f7f;
}
.pill-login-btn {
  background-color: #0b66c3; /* Exact blue color */
  color: white;
  border: none;
  border-radius: 9999px; /* Pill button */
  padding: 12px 0;
  width: 100%;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  margin-top: 10px;
  outline: none;
}
.pill-login-btn:disabled {
  background-color: #a0c2e7;
  cursor: not-allowed;
}
.error-message {
  font-size: 13px;
}
</style>
