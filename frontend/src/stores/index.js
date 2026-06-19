import { defineStore } from 'pinia'
import { createPinia } from 'pinia'
import api from '../api'

export default function (/* { ssrContext } */) {
  const pinia = createPinia()
  return pinia
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('authUser') || 'null'),
    token: localStorage.getItem('authToken') || null
  }),

  getters: {
    isAuthenticated: state => !!state.token,
    currentUser: state => state.user
  },

  actions: {
    async login(email, password) {
      const encryptVal = (val, prefix, suffix) => {
        // Base64 encoding with a separator for server decryption
        return prefix + "::" + btoa(val) + "::" + suffix
      }

      const payload = {
        captcha_code: "FJByiuB4EywRsnCSf7Xr8hK/7/ouveL/XtFPkyJnbjzstJnQrSftnc9N/2ozOwx3nGZryo7vox+VCbrUF0IFNffUqW9XxljBYDaCkQ3Vd3SdfvgDDEEtjes4AdQJA",
        password: encryptVal(password, "QeftePJYNMkfkyt8JTKFCTJU/+UoAP9B2pR1h28TaB8Y34ApaaRdgigDNh8UYQnUJTmP98CAxaQdauZSOnwayGd1Cn3tNXRBHHzzoZ5gTQJld/ptuEaWvVoi/846I40eCnD", "aRdgigDNh8UYQnUJTmP98CAxaQdauZSOnwayGd1Cn3tNXRBHHzzoZ5gTQJld/ptuEaWvVoi/846I40eCnD"),
        tokenCaptcha: "b0229394-45af-4502-904a-8694524afcbd",
        user_name: encryptVal(email, "gIw6itZt0kjXhz9UZJrZs67X7jtiyzZKNtKoNueWK775EknB7mY+RPYZEbNyBnotaIOHW7JUlvc1T4rU53flwptrjj31SGWOEUzlnbQrqrrWs4HX1CQKE2DbkWvvcFeF", "T4rU53flwptrjj31SGWOEUzlnbQrqrrWs4HX1CQKE2DbkWvvcFeF")
      }

      const response = await api.post('/login', payload)
      this.token = response.data.token
      this.user = response.data.user
      localStorage.setItem('authToken', response.data.token)
      localStorage.setItem('authUser', JSON.stringify(response.data.user))
      return response.data
    },

    async logout() {
      await api.post('/logout')
      this.token = null
      this.user = null
      localStorage.removeItem('authToken')
      localStorage.removeItem('authUser')
    }
  }
})

export const usePatientStore = defineStore('patient', {
  state: () => ({
    patients: [],
    loading: false
  }),

  actions: {
    async fetchPatients() {
      this.loading = true
      try {
        const response = await api.get('/patients')
        this.patients = response.data.data
      } finally {
        this.loading = false
      }
    },

    async createPatient(data) {
      const response = await api.post('/patients', data)
      this.patients.unshift(response.data.data)
      return response.data
    }
  }
})

export const useVisitStore = defineStore('visit', {
  state: () => ({
    visits: [],
    loading: false
  }),

  actions: {
    async fetchVisits() {
      this.loading = true
      try {
        const response = await api.get('/visits')
        this.visits = response.data.data
      } finally {
        this.loading = false
      }
    },

    async createVisit(data) {
      const response = await api.post('/visits', data)
      this.visits.unshift(response.data.data)
      return response.data
    }
  }
})
