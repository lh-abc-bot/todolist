import axios from 'axios'

const http = axios.create({ baseURL: '/api' })

export const getTodos = () => http.get('/todos')
export const addTodo = (title) => http.post('/todos', { title })
export const updateTodo = (id, data) => http.put(`/todos/${id}`, data)
export const delTodo = (id) => http.delete(`/todos/${id}`)
