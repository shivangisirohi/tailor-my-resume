// Single source of truth for every URL in the app.
export const PATHS = {
  LANDING: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  HOME: '/new',
  RESUMES: '/resumes',
  RESUME_VIEW: '/resumes/:resumeId',
  PROFILE: '/profile',
  // Not /chat/…: that prefix belongs to the backend API.
  CHAT: '/chats/:chatId',
}

export const resumeViewPath = (id) => `/resumes/${id}`
export const chatPath = (id) => `/chats/${id}`
