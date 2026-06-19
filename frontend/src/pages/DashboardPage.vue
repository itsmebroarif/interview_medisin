<template>
  <div class="dashboard-wrapper">
    <!-- Centered Logo and Floating Logout -->
    <div class="logo-container relative-position">
      <img src="../assets/logo.png" alt="Medisin Logo" class="medisin-logo" />
      <button class="logout-btn" @click="handleLogout" title="Logout">
        <q-icon name="logout" size="xs" />
      </button>
    </div>

    <!-- Action Buttons -->
    <div class="buttons-row">
      <button class="btn btn-blue" @click="openAddPatient">TAMBAH PASIEN</button>
      <button class="btn btn-green" @click="openCreateVisit">BUAT KUNJUNGAN</button>
    </div>

    <!-- Table -->
    <table class="medisin-table-simple">
      <thead>
        <tr>
          <th style="width: 50px;">NO</th>
          <th>NO REKAM MEDIK</th>
          <th>NAMA PASIEN</th>
          <th>NIK</th>
          <th>ALAMAT</th>
          <th>JML KUNJUNGAN</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(patient, index) in patientStore.patients" :key="patient.id">
          <td class="text-center">{{ index + 1 }}</td>
          <td class="text-center">{{ patient.medical_record_number }}</td>
          <td>{{ patient.full_name }}</td>
          <td class="text-center">{{ patient.nik }}</td>
          <td>{{ patient.address }}</td>
          <td class="text-center text-bold">{{ patient.visits_count || 0 }}</td>
        </tr>
        <tr v-if="!patientStore.patients.length">
          <td colspan="6" class="text-center text-grey q-pa-md">Belum ada data pasien.</td>
        </tr>
      </tbody>
    </table>

    <!-- TAMBAH PASIEN DIALOG -->
    <q-dialog v-model="showAddPatientDialog" persistent>
      <div class="custom-modal-card">
        <!-- Close button (flat X) -->
        <span class="close-x" @click="showAddPatientDialog = false">X</span>
        
        <h2 class="modal-title">TAMBAH PASIEN</h2>
        
        <form @submit.prevent="submitAddPatient" class="modal-form">
          <!-- No Rekam Medik Display -->
          <div class="pill-field-grey text-center">
            No. Rekam Medik: {{ nextRM }}
          </div>
          
          <!-- Nama & NIK side by side -->
          <div class="form-row">
            <q-input
              v-model="patientForm.full_name"
              borderless
              dense
              placeholder="Nama Pasien"
              class="pill-input-white"
            />
            <q-input
              v-model="patientForm.nik"
              borderless
              dense
              placeholder="NIK"
              mask="################"
              class="pill-input-white"
            />
          </div>
          
          <!-- Alamat (box) -->
          <q-input
            v-model="patientForm.address"
            type="textarea"
            borderless
            dense
            placeholder="Alamat"
            class="box-textarea-white"
            rows="4"
          />
          
          <!-- Submit Button -->
          <div class="text-center">
            <button type="submit" class="pill-submit-btn" :disabled="savingPatient">
              {{ savingPatient ? 'MENYIMPAN...' : 'SIMPAN' }}
            </button>
          </div>
        </form>
      </div>
    </q-dialog>

    <!-- BUAT KUNJUNGAN DIALOG -->
    <q-dialog v-model="showCreateVisitDialog" persistent>
      <div class="custom-modal-card">
        <!-- Close button (flat X) -->
        <span class="close-x" @click="showCreateVisitDialog = false">X</span>
        
        <h2 class="modal-title">BUAT KUNJUNGAN</h2>
        
        <form @submit.prevent="submitCreateVisit" class="modal-form">
          <!-- Cari Pasien Section -->
          <div class="section-label">Cari Pasien</div>
          <q-input
            v-model="visitForm.searchMRNumber"
            borderless
            dense
            placeholder="No Rekam Medik"
            class="pill-input-white-visit"
          />
          
          <!-- Data Pasien Section -->
          <div class="section-label">Data Pasien</div>
          
          <div class="form-row">
            <div class="pill-field-grey text-left">
              {{ matchedPatient ? matchedPatient.full_name : 'Nama Pasien' }}
            </div>
            <div class="pill-field-grey text-left" style="text-align: center;">
              {{ matchedPatient ? matchedPatient.nik : 'NIK' }}
            </div>
          </div>
          
          <div class="box-field-grey">
            {{ matchedPatient ? matchedPatient.address : 'Alamat' }}
          </div>
          
          <!-- Submit Button -->
          <div class="text-center q-mt-lg">
            <button
              type="submit"
              class="pill-submit-btn"
              :disabled="!matchedPatient || savingVisit"
            >
              {{ savingVisit ? 'MEMPROSES...' : 'BUAT KUNJUNGAN' }}
            </button>
          </div>
        </form>
      </div>
    </q-dialog>

    <!-- LOGOUT LOADING OVERLAY -->
    <div v-if="showLogoutLoading" class="logout-loading-overlay">
      <div class="spinner-container">
        <div class="custom-spinner"></div>
        <div class="loading-text">Logging out...</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { usePatientStore, useVisitStore, useAuthStore } from '../stores/index'
import { useQuasar } from 'quasar'

const $q = useQuasar()
const router = useRouter()
const patientStore = usePatientStore()
const visitStore = useVisitStore()
const authStore = useAuthStore()

// Dialog states
const showAddPatientDialog = ref(false)
const showCreateVisitDialog = ref(false)
const savingPatient = ref(false)
const savingVisit = ref(false)
const showLogoutLoading = ref(false)

// Form states
const patientForm = reactive({
  full_name: '',
  nik: '',
  address: ''
})

const visitForm = reactive({
  searchMRNumber: ''
})

// Computed next Medical Record Number
const nextRM = computed(() => {
  if (!patientStore.patients || patientStore.patients.length === 0) {
    return 'RM0001'
  }
  // Get all numbers from RM####
  const numbers = patientStore.patients
    .map(p => {
      const numStr = p.medical_record_number ? p.medical_record_number.replace('RM', '') : ''
      return parseInt(numStr, 10)
    })
    .filter(n => !isNaN(n))
  
  if (numbers.length === 0) return 'RM0001'
  
  const maxNumber = Math.max(...numbers)
  return 'RM' + String(maxNumber + 1).padStart(4, '0')
})

// Match patient by Medical Record Number
const matchedPatient = computed(() => {
  const code = visitForm.searchMRNumber.trim().toLowerCase()
  if (!code) return null
  return patientStore.patients.find(
    p => p.medical_record_number.toLowerCase() === code
  )
})

// Load patients on mount
onMounted(() => {
  patientStore.fetchPatients()
})

// Open Add Patient dialog
function openAddPatient() {
  patientForm.full_name = ''
  patientForm.nik = ''
  patientForm.address = ''
  showAddPatientDialog.value = true
}

// Open Create Visit dialog
function openCreateVisit() {
  visitForm.searchMRNumber = ''
  showCreateVisitDialog.value = true
}

// Handle Logout
async function handleLogout() {
  showLogoutLoading.value = true
  setTimeout(async () => {
    try {
      await authStore.logout()
      router.push('/login')
    } catch (error) {
      console.error('Logout failed:', error)
      router.push('/login')
    } finally {
      showLogoutLoading.value = false
    }
  }, 1500)
}

// Submit Add Patient
async function submitAddPatient() {
  savingPatient.value = true
  try {
    const payload = {
      full_name: patientForm.full_name,
      nik: patientForm.nik,
      address: patientForm.address,
      date_of_birth: '2000-01-01',
      gender: 'male',
      phone_number: '0800000000',
      email: `${patientForm.nik}@medisin.com`
    }
    
    await patientStore.createPatient(payload)
    
    $q.notify({
      color: 'positive',
      icon: 'check',
      message: 'Pasien berhasil ditambahkan!'
    })
    
    showAddPatientDialog.value = false
    patientStore.fetchPatients()
  } catch (error) {
    let msg = 'Gagal menyimpan pasien.'
    if (error.response?.data?.errors?.nik) {
      msg = 'NIK sudah terdaftar!'
    }
    $q.notify({
      color: 'negative',
      icon: 'warning',
      message: msg
    })
  } finally {
    savingPatient.value = false
  }
}

// Submit Create Visit
async function submitCreateVisit() {
  if (!matchedPatient.value) return
  savingVisit.value = true
  try {
    const payload = {
      patient_id: matchedPatient.value.id,
      visit_date: new Date().toISOString().split('T')[0],
      complaint: 'Pemeriksaan Umum'
    }
    
    await visitStore.createVisit(payload)
    
    $q.notify({
      color: 'positive',
      icon: 'check',
      message: 'Kunjungan berhasil dibuat!'
    })
    
    showCreateVisitDialog.value = false
    patientStore.fetchPatients()
  } catch (error) {
    $q.notify({
      color: 'negative',
      icon: 'warning',
      message: 'Gagal membuat kunjungan.'
    })
  } finally {
    savingVisit.value = false
  }
}
</script>

<style scoped>
.dashboard-wrapper {
  padding: 10px;
}
.logo-container {
  text-align: center;
  margin-bottom: 30px;
}
.medisin-logo {
  max-width: 180px;
  height: auto;
}
.logout-btn {
  position: absolute;
  right: 0;
  top: 10px;
  background: transparent;
  border: none;
  color: #7f7f7f;
  cursor: pointer;
  padding: 8px;
}
.logout-btn:hover {
  color: #333;
}
.buttons-row {
  margin-bottom: 25px;
  display: flex;
  gap: 12px;
}
.btn {
  border: none;
  border-radius: 9999px; /* Pill buttons */
  padding: 12px 28px;
  font-weight: bold;
  font-size: 13px;
  cursor: pointer;
  color: white;
  outline: none;
}
.btn-blue {
  background-color: #0b66c3;
}
.btn-green {
  background-color: #3fcd00; /* Vibrant grass green */
}
.medisin-table-simple {
  width: 100%;
  border-collapse: collapse;
}
.medisin-table-simple th {
  background-color: #dcdcdc; /* Mockup grey header */
  border: 1.5px solid #7f7f7f; /* Solid dark grey border */
  padding: 12px 10px;
  font-weight: bold;
  font-size: 11px;
  color: #000000;
  text-align: center;
}
.medisin-table-simple td {
  border: 1.5px solid #7f7f7f; /* Solid dark grey border */
  padding: 12px 10px;
  font-size: 13px;
  color: #000000;
}
.text-center {
  text-align: center;
}
.text-bold {
  font-weight: bold;
}

/* Modals Custom Styles */
.custom-modal-card {
  background-color: #ffffff;
  border-radius: 24px;
  border: 2px solid #000000; /* Solid outline */
  padding: 35px 25px;
  width: 500px;
  max-width: 95vw;
  position: relative;
  box-shadow: 0px 10px 40px rgba(0,0,0,0.15);
  box-sizing: border-box;
}
.close-x {
  position: absolute;
  top: 15px;
  right: 20px;
  font-size: 18px;
  font-weight: bold;
  cursor: pointer;
  color: #666;
}
.close-x:hover {
  color: #000;
}
.modal-title {
  font-size: 18px;
  font-weight: bold;
  text-align: center;
  margin-top: 0;
  margin-bottom: 25px;
  color: #000;
}
.section-label {
  font-size: 14px;
  font-weight: bold;
  color: #000;
  margin-bottom: 8px;
  text-align: left;
}
.pill-field-grey {
  background-color: #dcdcdc;
  color: #333333;
  border-radius: 9999px;
  padding: 12px 20px;
  font-size: 14px;
  margin-bottom: 16px;
  width: 100%;
  box-sizing: border-box;
  text-align: center;
  font-weight: bold;
}
.pill-input-white {
  width: 100%;
  margin-bottom: 16px;
}
.pill-input-white :deep(.q-field__control) {
  background-color: #ffffff !important;
  color: #000000 !important;
  border: 2px solid #000000 !important;
  border-radius: 9999px !important;
  padding: 0 20px !important;
  height: 44px !important;
  min-height: 44px !important;
  display: flex;
  align-items: center;
  box-sizing: border-box;
}
.pill-input-white :deep(input) {
  color: #000000 !important;
  font-size: 14px;
}
.pill-input-white :deep(input::placeholder) {
  color: #7f7f7f !important;
}

.pill-input-white-visit {
  width: 100%;
  margin-bottom: 20px;
}
.pill-input-white-visit :deep(.q-field__control) {
  background-color: #ffffff !important;
  color: #000000 !important;
  border: 2px solid #000000 !important;
  border-radius: 9999px !important;
  padding: 0 20px !important;
  height: 44px !important;
  min-height: 44px !important;
  display: flex;
  align-items: center;
  box-sizing: border-box;
}
.pill-input-white-visit :deep(input) {
  color: #000000 !important;
  font-size: 14px;
}
.pill-input-white-visit :deep(input::placeholder) {
  color: #7f7f7f !important;
}

.form-row {
  display: flex;
  gap: 16px;
}
.form-row > * {
  flex: 1;
}
.box-textarea-white {
  width: 100%;
  margin-bottom: 20px;
}
.box-textarea-white :deep(.q-field__control) {
  background-color: #ffffff !important;
  color: #000000 !important;
  border: 2px solid #000000 !important;
  border-radius: 12px !important;
  padding: 8px 20px !important;
  box-sizing: border-box;
}
.box-textarea-white :deep(textarea) {
  color: #000000 !important;
  font-size: 14px;
  resize: none;
  padding-top: 4px;
}
.box-textarea-white :deep(textarea::placeholder) {
  color: #7f7f7f !important;
}
.box-field-grey {
  background-color: #dcdcdc;
  color: #333333;
  border-radius: 12px;
  padding: 12px 20px;
  font-size: 14px;
  width: 100%;
  min-height: 80px;
  box-sizing: border-box;
  text-align: left;
  margin-top: 8px;
}
.pill-submit-btn {
  background-color: #0b66c3;
  color: #ffffff;
  border: none;
  border-radius: 9999px;
  padding: 12px 45px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  display: inline-block;
  outline: none;
}
.pill-submit-btn:disabled {
  background-color: #a0c2e7;
  cursor: not-allowed;
}

/* Logout Loading Overlay */
.logout-loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5); /* Muted dark background */
  backdrop-filter: blur(4px); /* Blur background */
  z-index: 99999; /* Over everything */
  display: flex;
  justify-content: center;
  align-items: center;
}
.spinner-container {
  text-align: center;
  color: #ffffff;
}
.custom-spinner {
  width: 50px;
  height: 50px;
  border: 5px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: #ffffff;
  animation: spin 1s ease-in-out infinite;
  margin: 0 auto 16px auto;
}
.loading-text {
  font-size: 16px;
  font-weight: bold;
  letter-spacing: 0.5px;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
