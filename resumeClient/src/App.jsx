import { RouterProvider } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider.jsx'
import { ThemeProvider } from './context/ThemeProvider.jsx'
import { ToastProvider } from './context/ToastProvider.jsx'
import { ResumesProvider } from './context/ResumesProvider.jsx'
import { ChatsProvider } from './context/ChatsProvider.jsx'
import router from './routes/router.jsx'

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <ResumesProvider>
            <ChatsProvider>
              <RouterProvider router={router} />
            </ChatsProvider>
          </ResumesProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
