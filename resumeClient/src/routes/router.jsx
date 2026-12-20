import { createBrowserRouter } from 'react-router-dom'
import { PATHS } from './paths.js'
import ProtectedRoute from './ProtectedRoute.jsx'
import PublicOnlyRoute from './PublicOnlyRoute.jsx'
import AppLayout from '../layouts/AppLayout.jsx'
import AuthLayout from '../layouts/AuthLayout.jsx'
import Landing from '../pages/Landing.jsx'
import Login from '../pages/Login.jsx'
import Register from '../pages/Register.jsx'
import Home from '../pages/Home.jsx'
import Chat from '../pages/Chat.jsx'
import Resumes from '../pages/Resumes.jsx'
import ResumeViewer from '../pages/ResumeViewer.jsx'
import Profile from '../pages/Profile.jsx'
import NotFound from '../pages/NotFound.jsx'
import ErrorPage from '../pages/ErrorPage.jsx'

const router = createBrowserRouter([
  {
    errorElement: <ErrorPage />,
    children: [
      // Signed-out visitors only; signed-in users are sent into the app.
      {
        element: <PublicOnlyRoute />,
        children: [
          { path: PATHS.LANDING, element: <Landing /> },
          {
            element: <AuthLayout />,
            children: [
              { path: PATHS.LOGIN, element: <Login /> },
              { path: PATHS.REGISTER, element: <Register /> },
            ],
          },
        ],
      },

      // Signed-in users only.
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { path: PATHS.HOME, element: <Home /> },
              { path: PATHS.CHAT, element: <Chat /> },
              { path: PATHS.RESUMES, element: <Resumes /> },
              { path: PATHS.RESUME_VIEW, element: <ResumeViewer /> },
              { path: PATHS.PROFILE, element: <Profile /> },
            ],
          },
        ],
      },

      { path: '*', element: <NotFound /> },
    ],
  },
])

export default router
