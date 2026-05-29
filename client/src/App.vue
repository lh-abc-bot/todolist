<template>
  <div class="container">
    <h1>📋 TodoList</h1>
    <TodoList />
  </div>
</template>

<script setup>
import TodoList from './components/TodoList.vue'
</script>

<style>
body { background: #f5f5f5; }
.container { max-width: 500px; margin: 40px auto; }
.container h1 { text-align: center; }
</style>
