<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import { onMounted } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

onMounted(() => {
  // 应用启动时加载用户信息
  userStore.loadUserFromStorage()
})
</script>

<template>
  <header>
    

    <div class="wrapper">
      <!-- HelloWorld组件已移除 -->

    </div>
  </header>

  <RouterView />
</template>

<style scoped>

</style>