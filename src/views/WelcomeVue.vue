<template>
  <div class="welcome">
    <h1>欢迎来到粤菜记忆系统</h1>
    <p>传承家的味道，记录每一道菜的故事</p>
    <el-button @click="goToRecipe" type="primary">查看菜谱</el-button>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const goToRecipe = () => {
  router.push('/recipe')
}
</script>

<style scoped>
.welcome {
  text-align: center;
  padding: 100px 20px;
}

.welcome h1 {
  font-size: 36px;
  color: #667eea;
  margin-bottom: 20px;
}

.welcome p {
  font-size: 18px;
  color: #666;
  margin-bottom: 30px;
}
</style>