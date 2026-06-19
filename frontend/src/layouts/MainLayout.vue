<template>
  <q-layout view="hHh Lpr fFf" class="main-layout flex flex-center">
    <div class="main-container">
      <div class="main-card q-pa-lg">
        <router-view />
      </div>
    </div>
  </q-layout>
</template>

<script setup>
// MainLayout provides a clean, simplified full-screen blue wrapper
</script>

<style scoped>
.main-layout {
  background-color: #005ec4;
  min-height: 100vh;
  width: 100%;
  padding: 24px;
}
.main-container {
  width: 100%;
  max-width: 1100px;
  display: flex;
  justify-content: center;
}
.main-card {
  background-color: #ffffff;
  border-radius: 20px;
  width: 100%;
  box-shadow: 0px 8px 30px rgba(0, 0, 0, 0.2);
}
@media (max-width: 600px) {
  .main-layout {
    padding: 12px;
  }
  .main-card {
    border-radius: 12px;
    padding: 12px;
  }
}
</style>
