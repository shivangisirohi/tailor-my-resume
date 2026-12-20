import axios from 'axios'
import apiClient from './apiClient.js'

export const RESUME_TYPES = {
  ORIGINAL: 'ORIGINAL',
  AI_GENERATED: 'AI_GENERATED',
}

export const ACCEPTED_FILE_TYPES = {
  'application/pdf': ['.pdf'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
}
export const MAX_FILE_BYTES = 5 * 1024 * 1024

/** The AI reads PDFs, so only the user's own PDF uploads can be a base resume. */
export const isTailorable = (r) => r.type !== RESUME_TYPES.AI_GENERATED && /\.pdf$/i.test(r.key ?? '')

// Keep only what the UI needs; the backend also embeds the full user row.
function toResume(raw) {
  return {
    id: raw.id,
    key: raw.resumeUrl,
    type: raw.resumeType,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  }
}

export const resumeService = {
  async getPage(page = 0, size = 50) {
    const { data } = await apiClient.get('/api/resumes', { params: { page, size } })
    return {
      items: (data.content ?? []).map(toResume),
      totalElements: data.totalElements ?? 0,
      totalPages: data.totalPages ?? 0,
      last: data.last ?? true,
    }
  },

  /** Loads every page so the list can be sorted newest-first (the API has no sort). */
  async getAll() {
    const all = []
    let page = 0
    for (;;) {
      const res = await this.getPage(page, 50)
      all.push(...res.items)
      if (res.last || page >= 20) break
      page += 1
    }
    return all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  },

  /** Short-lived S3 link to open the file in the browser, or download it. */
  async getViewUrl(id, { download = false } = {}) {
    const { data } = await apiClient.get(`/api/resumes/${id}/view-url`, { params: { download } })
    return data // { url, fileName, expiresInSeconds }
  },

  remove(id) {
    return apiClient.delete(`/api/resumes/${id}`)
  },

  /**
   * Upload flow: 1) ask the backend for a pre-signed S3 URL, 2) PUT the file
   * straight to S3, 3) save the resume record pointing at the object key.
   */
  async upload(file, { onProgress, type = RESUME_TYPES.ORIGINAL, signal } = {}) {
    const contentType = file.type || 'application/octet-stream'
    const { data: presigned } = await apiClient.get('/s3/uploadUrl', {
      params: { filename: file.name, contentType },
      signal,
    })

    // Plain axios: S3 must not receive our Authorization header.
    await axios.put(presigned.uploadUrl, file, {
      headers: { 'Content-Type': contentType },
      signal,
      onUploadProgress: (e) => {
        if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100))
      },
    })

    // The trailing slash is required: the controller maps POST "/api/resumes/".
    const { data } = await apiClient.post('/api/resumes/', {
      resumeUrl: presigned.objectKey,
      resumeType: type,
    })
    return toResume(data)
  },
}

export function validateResumeFile(file) {
  if (!file) return 'Choose a file to upload.'
  const okType = Object.keys(ACCEPTED_FILE_TYPES).includes(file.type) || /\.(pdf|docx?)$/i.test(file.name)
  if (!okType) return 'Upload a PDF or Word document (.pdf, .doc, .docx).'
  if (file.size > MAX_FILE_BYTES) return 'That file is larger than 5 MB.'
  if (file.size === 0) return 'That file is empty.'
  return null
}
