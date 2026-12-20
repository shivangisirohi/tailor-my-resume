# Resumind — client

React 19 + Vite frontend for the resume tailoring app. Talks to the Spring Boot backend in `../resumeApp`.

## Run

```powershell
npm install
npm run dev        # http://localhost:5173
```

The backend must be running on `http://localhost:8080` (override with `VITE_BACKEND_URL`, see `.env.example`).
In dev, Vite proxies `/api`, `/auth/user`, `/s3` and `/chat` to it, so no CORS setup is needed for the backend.

## Structure

```
src/
  routes/       paths.js (every URL), router.jsx, ProtectedRoute, PublicOnlyRoute
  layouts/      AppLayout (sidebar + main), AuthLayout (login/register)
  pages/        Landing, Login, Register, Home (/new), Resumes, ResumeViewer (/resumes/:id), Profile, NotFound, ErrorPage
  components/   Sidebar, UserMenu, UploadDropzone, ResumeRow, ConfirmDialog, ...
  context/      AuthProvider, ResumesProvider, ThemeProvider, ToastProvider
  hooks/        useAuth, useResumes, useTheme, useToast
  services/     apiClient (axios + JWT), authService, resumeService
  styles/       theme.css (light/dark tokens), base, layout, components, pages
```

## Backend endpoints used

| Feature | Call |
|---|---|
| Sign up | `POST /auth/user/register` `{ email, password }` |
| Log in | `POST /auth/user/login` → JWT as plain text |
| List resumes | `GET /api/resumes?page&size` |
| Upload | `GET /s3/uploadUrl?filename&contentType` → `PUT` file to S3 → `POST /api/resumes/` `{ resumeUrl: objectKey, resumeType: "ORIGINAL" }` |
| View / download | `GET /api/resumes/{id}/view-url?download=false` → `{ url, fileName, expiresInSeconds }` (10-minute pre-signed S3 link, owner only) |
| Delete | `DELETE /api/resumes/{id}` |
| List / open / delete chats | `GET /chat`, `GET /chat/{id}`, `DELETE /chat/{id}` |
| Start a chat | `POST /chat` `{ resumeId, title }` |
| Send a message | `POST /chat/gemini` `{ chatId, resumeId, userMessage }` → `{ message, generatedResumeId, … }` (`chatId: 0` also starts a chat) |

User details (id, email, expiry) come from the JWT payload; there is no `/me` endpoint yet.

## Uploads need CORS on the S3 bucket

The browser uploads straight to S3 with the pre-signed URL, so the bucket needs a CORS rule
(S3 console → bucket → Permissions → Cross-origin resource sharing):

```json
[
  {
    "AllowedOrigins": ["http://localhost:5173"],
    "AllowedMethods": ["PUT"],
    "AllowedHeaders": ["content-type"],
    "MaxAgeSeconds": 3000
  }
]
```

Add your production origin to `AllowedOrigins` when you deploy.

## Chat

`/new` starts a chat from a job description and a base PDF; `/chats/:chatId` shows it. `ChatsProvider` sits above
the router, so a reply keeps loading while the user visits other pages, and after a page refresh the chat page
checks every few seconds until the reply is there.

The backend gives Gemini two tools: `saveResume` (HTML to PDF to S3, shown as a card under the reply) and
`saveContext` (the summary behind the chat's **Summary** button). Page URLs use `/chats`, because `/chat` is the API.
