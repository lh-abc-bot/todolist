<template>
  <el-input v-model="input" placeholder="添加新任务..." @keyup.enter="handleAdd" class="input" />

  <el-card v-if="list.length" class="card">
    <el-checkbox
      v-for="item in list"
      :key="item.id"
      :model-value="!!item.completed"
      @change="(val) => handleToggle(item, val)"
      :class="{ done: item.completed }"
      class="item"
    >
      {{ item.title }}
      <el-button :icon="Delete" circle size="small" @click.stop="handleDel(item.id)" />
    </el-checkbox>
  </el-card>

  <div v-else class="empty">暂无任务</div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Delete } from '@element-plus/icons-vue'
import { getTodos, addTodo, updateTodo, delTodo } from '../api/todo'

const list = ref([])
const input = ref('')

const load = async () => {
  const { data } = await getTodos()
  list.value = data.data
}

const handleAdd = async () => {
  const title = input.value.trim()
  if (!title) return
  await addTodo(title)
  input.value = ''
  load()
}

const handleToggle = async (item, val) => {
  await updateTodo(item.id, { completed: val ? 1 : 0 })
  load()
}

const handleDel = async (id) => {
  await delTodo(id)
  load()
}

onMounted(load)
</script>

<style scoped>
.input { margin-bottom: 16px; }
.card { padding: 4px 16px; }
.item { display: flex; align-items: center; justify-content: space-between; margin: 12px 0; }
.item :deep(.el-checkbox__label) { flex: 1; }
.done :deep(.el-checkbox__label) { text-decoration: line-through; color: #999; }
.empty { text-align: center; color: #999; margin-top: 40px; }
</style>
