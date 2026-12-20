import apiClient from './apiClient.js'

export const chatService = {
  /** [{ id, chatName, resumeId, createdAt, updatedAt }], newest first. */
  async getAll() {
    const { data } = await apiClient.get('/chat')
    return data
  },

  /** One chat with its messages and the AI's saved context summary. */
  async get(id) {
    const { data } = await apiClient.get(`/chat/${id}`)
    return data
  },

  async create({ resumeId, title }) {
    const { data } = await apiClient.post('/chat', { resumeId, title })
    return data
  },

  /** Waits for the AI's reply, which can take a minute or two. */
  async send({ chatId, resumeId, text }) {
    const { data } = await apiClient.post('/chat/gemini', { chatId, resumeId, userMessage: text })
    return data
  },

  remove(id) {
    return apiClient.delete(`/chat/${id}`)
  },
}
