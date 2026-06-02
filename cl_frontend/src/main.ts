import './style.css'
import DOMPurify from 'dompurify'
import { marked } from 'marked'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? ''
const STORAGE_KEY = 'chefai-thread-id'
const DEFAULT_THREAD_PREFIX = 'chefai-thread'
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGE_SIZE = 10 * 1024 * 1024
const COPY = {
  statusConnected: '\u5df2\u8fde\u63a5 ChefAI\u00b7\u667a\u80fd\u7f8e\u98df\u52a9\u624b',
  productName: 'ChefAI\u00b7\u667a\u80fd\u7f8e\u98df\u52a9\u624b',
  productSubtitle: '\u79c1\u4eba AI \u83dc\u8c31\u987e\u95ee',
  navNote: '\u79c1\u4ebaAI\u83dc\u8c31\u987e\u95ee',
  heroKicker: '\u98df\u6750\u8bc6\u522b \u00b7 \u667a\u80fd\u63a8\u8350',
  heroTitle: '\u4e0a\u4f20\u98df\u6750\u6216\u76f4\u63a5\u63d0\u95ee\uff0cChefAI \u4f1a\u5e2e\u4f60\u66f4\u5feb\u51b3\u5b9a\u8fd9\u987f\u5403\u4ec0\u4e48\u3002',
  heroDescription:
    '\u57fa\u4e8e\u56fe\u7247\u3001\u98df\u6750\u540d\u79f0\u6216\u53e3\u5473\u504f\u597d\uff0c\u5feb\u901f\u83b7\u5f97\u83dc\u8c31\u65b9\u5411\u3001\u5236\u4f5c\u6b65\u9aa4\u548c\u7f8e\u98df\u5efa\u8bae\u3002',
  quickLabelOne: '\u56fe\u7247\u8bc6\u522b',
  quickValueOne: '\u652f\u6301\u4e0a\u4f20\u98df\u6750\u7167',
  quickLabelTwo: '\u5bf9\u8bdd\u5efa\u8bae',
  quickValueTwo: '\u4fdd\u7559\u5f53\u524d\u4f1a\u8bdd\u4e0a\u4e0b\u6587',
  quickLabelThree: '\u8fd0\u884c\u72b6\u6001',
  quickValueThree: '\u540e\u7aef\u5df2\u8fde\u63a5',
  sectionTitle: '\u804a\u5929\u5bf9\u8bdd',
  sectionDescription:
    '\u76f4\u63a5\u53d1\u9001\u98df\u6750\u3001\u53e3\u5473\u504f\u597d\u6216\u4e0a\u4f20\u56fe\u7247\uff0cChefAI \u4f1a\u8fde\u7eed\u7ed9\u51fa\u5efa\u8bae\u3002',
  newThread: '\u65b0\u5efa\u4f1a\u8bdd',
  statusThinking: 'ChefAI \u6b63\u5728\u6574\u7406\u83dc\u8c31',
  hintUpload: '\u652f\u6301 JPG / PNG / WebP\uff0c\u5355\u5f20 10MB \u4ee5\u5185',
  previewAlt: '\u5df2\u9009\u98df\u6750\u56fe\u7247\u9884\u89c8',
  defaultImageName: '\u98df\u6750\u56fe\u7247',
  removeImage: '\u79fb\u9664\u56fe\u7247',
  uploadImage: '\u4e0a\u4f20\u56fe\u7247',
  inputPlaceholder:
    '\u4f8b\u5982\uff1a\u6211\u6709\u9e21\u86cb\u3001\u725b\u8089\u548c\u4e00\u5f20\u51b0\u7bb1\u7167\u7247\uff0c\u60f3\u505a\u4e24\u9053 20 \u5206\u949f\u5185\u80fd\u5b8c\u6210\u7684\u665a\u9910\u3002',
  sending: '\u53d1\u9001\u4e2d',
  send: '\u53d1\u9001',
  loadingHistoryTitle: '\u6b63\u5728\u6062\u590d\u5bf9\u8bdd',
  loadingHistoryDescription:
    'ChefAI \u6b63\u5728\u52a0\u8f7d\u8fd9\u6b21\u4f1a\u8bdd\u7684\u5386\u53f2\u6d88\u606f\u3002',
  emptyTitle: '\u4e0a\u4f20\u98df\u6750\uff0c\u5f00\u59cb\u4e00\u6b21\u66f4\u9ad8\u6548\u7684\u505a\u996d\u5bf9\u8bdd',
  emptyDescription:
    '\u4f60\u53ef\u4ee5\u53d1\u56fe\u7247\u3001\u5217\u98df\u6750\uff0c\u6216\u76f4\u63a5\u8bf4\u51fa\u60f3\u5403\u7684\u53e3\u5473\u4e0e\u573a\u666f\uff0cChefAI \u4f1a\u8fd4\u56de\u66f4\u63a5\u8fd1\u771f\u5b9e\u4f7f\u7528\u7684\u83dc\u8c31\u5efa\u8bae\u3002',
  loadingHistoryStatus: '\u6b63\u5728\u6062\u590d\u4f1a\u8bdd\u8bb0\u5f55',
  restoredStatus: '\u5df2\u6062\u590d\u5f53\u524d\u4f1a\u8bdd',
  readyStatus: '\u65b0\u4f1a\u8bdd\u5df2\u51c6\u5907\u5c31\u7eea',
  loadHistoryFailedStatus: '\u5386\u53f2\u6d88\u606f\u52a0\u8f7d\u5931\u8d25\uff0c\u5df2\u5207\u6362\u5230\u65b0\u4f1a\u8bdd',
  loadHistoryFailedMessage:
    '\u6682\u65f6\u6ca1\u80fd\u6062\u590d\u5386\u53f2\u6d88\u606f\uff0c\u4f60\u53ef\u4ee5\u76f4\u63a5\u5f00\u542f\u65b0\u7684\u83dc\u8c31\u5bf9\u8bdd\u3002',
  emptyInputStatus: '\u8bf7\u8f93\u5165\u6d88\u606f\u5185\u5bb9\u6216\u4e0a\u4f20\u98df\u6750\u56fe\u7247',
  uploadingStatus: '\u6b63\u5728\u4e0a\u4f20\u56fe\u7247',
  sendingStatus: '\u6b63\u5728\u53d1\u9001\u6d88\u606f',
  uploadedStatus: '\u56fe\u7247\u4e0a\u4f20\u5b8c\u6210\uff0c\u6b63\u5728\u63d0\u4ea4\u7ed9 ChefAI',
  generatingStatus: 'ChefAI \u6b63\u5728\u751f\u6210\u56de\u590d',
  finishedStatus: '\u56de\u590d\u5df2\u5b8c\u6210',
  sendFailedStatus: '\u6d88\u606f\u53d1\u9001\u5931\u8d25\uff0c\u8bf7\u7a0d\u540e\u91cd\u8bd5',
  sendFailedMessage:
    '\u8fd9\u6b21\u8bf7\u6c42\u6ca1\u6709\u6210\u529f\u5b8c\u6210\uff0c\u8bf7\u68c0\u67e5\u540e\u7aef\u670d\u52a1\u540e\u518d\u8bd5\u3002',
  fileTypeError: '\u4ec5\u652f\u6301 JPG\u3001PNG \u6216 WebP \u56fe\u7247',
  fileSizeError: '\u56fe\u7247\u4e0d\u80fd\u8d85\u8fc7 10MB',
  fileReadyStatus: '\u56fe\u7247\u5df2\u5c31\u7eea\uff0c\u53d1\u9001\u540e\u4f1a\u81ea\u52a8\u4e0a\u4f20',
  imageRemovedStatus: '\u5df2\u79fb\u9664\u56fe\u7247',
  newThreadStatus: '\u5df2\u521b\u5efa\u65b0\u4f1a\u8bdd',
  roleAssistant: 'ChefAI',
  roleUser: '\u4f60',
  assistantImageAlt: '\u7f8e\u98df\u53c2\u8003\u56fe',
  userImageAlt: '\u7528\u6237\u4e0a\u4f20\u56fe\u7247',
  uploadedOnlyMessage: '\u5df2\u4e0a\u4f20\u4e00\u5f20\u56fe\u7247',
  streamingLabel: '\u6b63\u5728\u56de\u590d\u4e2d...',
  timePrefix: '\u4eca\u5929',
  previewPromptSuffix:
    '\n\n\u3010\u56fe\u7247\u8fd4\u56de\u8981\u6c42\u3011\u5982\u679c\u7528\u6237\u5728\u7d22\u8981\u6210\u54c1\u56fe\u3001\u9884\u89c8\u56fe\u6216\u83dc\u54c1\u56fe\uff0c\u8bf7\u76f4\u63a5\u8fd4\u56de 2 \u5230 4 \u5f20\u53ef\u8bbf\u95ee\u7684\u6210\u54c1\u56fe\u94fe\u63a5\uff0c\u5e76\u4f7f\u7528 Markdown \u56fe\u7247\u683c\u5f0f `![\u83dc\u54c1\u540d](https://...)` \u8f93\u51fa\u3002\u4e0d\u8981\u56de\u590d\u201c\u65e0\u6cd5\u76f4\u63a5\u5c55\u793a\u56fe\u7247\u201d\uff0c\u4e0d\u8981\u53ea\u7ed9\u6587\u5b57\u63cf\u8ff0\uff0c\u56fe\u7247\u4e0b\u65b9\u518d\u8865\u5145\u7b80\u77ed\u8bf4\u660e\u5373\u53ef\u3002',
} as const

type ApiMessageContentItem =
  | {
      type: 'text'
      text: string
    }
  | {
      type: 'image'
      url: string
    }

type ApiMessage = {
  role: 'user' | 'assistant'
  content: string | ApiMessageContentItem[]
}

type Message = {
  id: string
  role: 'user' | 'assistant'
  text: string
  html?: string
  imageUrl?: string
  createdAt: number
  isStreaming?: boolean
  isError?: boolean
}

type PresignResponse = {
  uploadUrl: string
  contentType: string
  accessUrl: string
}

type MessagesResponse = {
  messages: ApiMessage[]
}

type PreviewImage = {
  alt: string
  src: string
}

type AppState = {
  threadId: string
  messages: Message[]
  isLoadingHistory: boolean
  isSending: boolean
  uploadPreviewUrl: string
  selectedFile: File | null
  statusText: string
}

marked.setOptions({
  breaks: true,
  gfm: true,
})

const state: AppState = {
  threadId: getOrCreateThreadId(),
  messages: [],
  isLoadingHistory: true,
  isSending: false,
  uploadPreviewUrl: '',
  selectedFile: null,
  statusText: COPY.statusConnected,
}

const app = document.querySelector<HTMLDivElement>('#app')

if (!app) {
  throw new Error('App root not found')
}

renderApp()
void loadHistory()

function renderApp() {
  app!.innerHTML = `
    <div class="shell">
      <div class="backdrop backdrop-left"></div>
      <div class="backdrop backdrop-right"></div>
      <main class="app">
        <header class="topbar">
          <div class="brand">
            <div class="brand-mark" aria-hidden="true">
              ${chefHatIcon()}
            </div>
            <div class="brand-copy">
              <span class="brand-title">${COPY.productName}</span>
              <span class="brand-subtitle">${COPY.productSubtitle}</span>
            </div>
          </div>
          <div class="topbar-note">${COPY.navNote}</div>
        </header>

        <section class="hero-panel">
          <div class="hero-copy">
            <span class="hero-kicker">${COPY.heroKicker}</span>
            <h1>${COPY.heroTitle}</h1>
            <p>${COPY.heroDescription}</p>
          </div>
          <div class="hero-highlights">
            <article class="highlight-chip">
              <span class="highlight-label">${COPY.quickLabelOne}</span>
              <strong class="highlight-value">${COPY.quickValueOne}</strong>
            </article>
            <article class="highlight-chip">
              <span class="highlight-label">${COPY.quickLabelTwo}</span>
              <strong class="highlight-value">${COPY.quickValueTwo}</strong>
            </article>
            <article class="highlight-chip">
              <span class="highlight-label">${COPY.quickLabelThree}</span>
              <strong class="highlight-value">${COPY.quickValueThree}</strong>
            </article>
          </div>
        </section>

        <section class="chat-panel">
          <div class="chat-panel-header">
            <div>
              <h2>${COPY.sectionTitle}</h2>
              <p>${COPY.sectionDescription}</p>
            </div>
            <button class="ghost-button" id="new-thread-button" type="button">${COPY.newThread}</button>
          </div>

          <div class="chat-window" id="chat-window">
            ${renderMessages()}
          </div>

          <form class="composer" id="composer-form">
            <div class="composer-topline">
              <span class="status-pill">${escapeHtml(state.isSending ? COPY.statusThinking : state.statusText)}</span>
              <span class="hint-text">${COPY.hintUpload}</span>
            </div>

            ${
              state.uploadPreviewUrl
                ? `
              <div class="upload-preview">
                <img src="${state.uploadPreviewUrl}" alt="${COPY.previewAlt}" />
                <div class="upload-preview-copy">
                  <strong>${escapeHtml(state.selectedFile?.name ?? COPY.defaultImageName)}</strong>
                  <span>${formatFileSize(state.selectedFile?.size ?? 0)}</span>
                </div>
                <button type="button" class="icon-button" id="remove-image-button" aria-label="${COPY.removeImage}">
                  ${closeIcon()}
                </button>
              </div>
            `
                : ''
            }

            <div class="composer-row">
              <label class="upload-button" for="image-input">
                ${imageIcon()}
                <span>${COPY.uploadImage}</span>
              </label>
              <input id="image-input" type="file" accept="image/jpeg,image/png,image/webp" hidden />

              <textarea
                id="message-input"
                class="message-input"
                rows="1"
                maxlength="4000"
                placeholder="${COPY.inputPlaceholder}"
                ${state.isSending ? 'disabled' : ''}
              ></textarea>

              <button class="send-button" id="send-button" type="submit" ${state.isSending ? 'disabled' : ''}>
                ${sendIcon()}
                <span>${state.isSending ? COPY.sending : COPY.send}</span>
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  `

  bindEvents()
  bindPreviewImageErrorHandlers()
  hydrateMessageInput()
  scrollChatToBottom(false)
}

function bindEvents() {
  const form = document.querySelector<HTMLFormElement>('#composer-form')
  const messageInput = document.querySelector<HTMLTextAreaElement>('#message-input')
  const imageInput = document.querySelector<HTMLInputElement>('#image-input')
  const removeImageButton = document.querySelector<HTMLButtonElement>('#remove-image-button')
  const newThreadButton = document.querySelector<HTMLButtonElement>('#new-thread-button')

  form?.addEventListener('submit', (event) => {
    event.preventDefault()
    void handleSubmit()
  })

  messageInput?.addEventListener('input', () => {
    autoResizeTextarea(messageInput)
  })

  messageInput?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      void handleSubmit()
    }
  })

  imageInput?.addEventListener('change', (event) => {
    const target = event.target as HTMLInputElement
    const file = target.files?.[0] ?? null
    void handleFileSelected(file)
  })

  removeImageButton?.addEventListener('click', () => {
    clearSelectedImage()
  })

  newThreadButton?.addEventListener('click', () => {
    void resetThread()
  })
}

function hydrateMessageInput() {
  const messageInput = document.querySelector<HTMLTextAreaElement>('#message-input')
  if (!messageInput || state.isSending) {
    return
  }
  autoResizeTextarea(messageInput)
  messageInput.focus()
}

async function loadHistory() {
  state.isLoadingHistory = true
  state.statusText = COPY.loadingHistoryStatus
  renderApp()

  try {
    const response = await fetch(buildApiUrl(`/api/v1/chat/messages?thread_id=${encodeURIComponent(state.threadId)}`))
    if (!response.ok) {
      throw new Error(`Failed to load history: ${response.status}`)
    }

    const payload = (await response.json()) as MessagesResponse
    state.messages = payload.messages.map(normalizeApiMessage)
    state.statusText = state.messages.length > 0 ? COPY.restoredStatus : COPY.readyStatus
  } catch (error) {
    console.error(error)
    state.statusText = COPY.loadHistoryFailedStatus
    state.messages = []
    appendSystemError(COPY.loadHistoryFailedMessage)
  } finally {
    state.isLoadingHistory = false
    renderApp()
  }
}

async function handleSubmit() {
  if (state.isSending) {
    return
  }

  const messageInput = document.querySelector<HTMLTextAreaElement>('#message-input')
  const text = messageInput?.value.trim() ?? ''

  if (!text && !state.selectedFile) {
    state.statusText = COPY.emptyInputStatus
    renderApp()
    return
  }

  const draftText = text
  if (messageInput) {
    messageInput.value = ''
  }

  let imageUrl = ''
  const selectedFile = state.selectedFile

  state.isSending = true
  state.statusText = selectedFile ? COPY.uploadingStatus : COPY.sendingStatus

  const userMessage: Message = {
    id: crypto.randomUUID(),
    role: 'user',
    text: draftText,
    imageUrl: state.uploadPreviewUrl || undefined,
    createdAt: Date.now(),
  }

  state.messages.push(userMessage)
  renderApp()

  try {
    if (selectedFile) {
      imageUrl = await uploadImage(selectedFile)
      userMessage.imageUrl = imageUrl
      clearSelectedImage(false)
      state.statusText = COPY.uploadedStatus
      renderApp()
    }

    const assistantMessage: Message = {
      id: crypto.randomUUID(),
      role: 'assistant',
      text: '',
      html: '',
      createdAt: Date.now(),
      isStreaming: true,
    }

    state.messages.push(assistantMessage)
    state.statusText = COPY.generatingStatus
    renderApp()

    const outboundText = buildOutboundMessage(draftText)

    await streamAssistantReply({
      message: outboundText,
      imageUrl,
      onChunk: (chunk) => {
        const shouldStickToBottom = isChatNearBottom()
        assistantMessage.text += chunk
        assistantMessage.html = renderMarkdown(assistantMessage.text)
        updateStreamingAssistantMessage(assistantMessage, shouldStickToBottom)
      },
    })

    assistantMessage.isStreaming = false
    assistantMessage.html = renderMarkdown(assistantMessage.text)
    state.statusText = COPY.finishedStatus
  } catch (error) {
    console.error(error)
    state.statusText = COPY.sendFailedStatus
    appendSystemError(COPY.sendFailedMessage)
  } finally {
    state.isSending = false
    renderApp()
  }
}

async function handleFileSelected(file: File | null) {
  if (!file) {
    return
  }

  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    state.statusText = COPY.fileTypeError
    renderApp()
    return
  }

  if (file.size > MAX_IMAGE_SIZE) {
    state.statusText = COPY.fileSizeError
    renderApp()
    return
  }

  clearSelectedImage(false)
  state.selectedFile = file
  state.uploadPreviewUrl = URL.createObjectURL(file)
  state.statusText = COPY.fileReadyStatus
  renderApp()
}

function clearSelectedImage(shouldRerender = true) {
  if (state.uploadPreviewUrl) {
    URL.revokeObjectURL(state.uploadPreviewUrl)
  }

  state.selectedFile = null
  state.uploadPreviewUrl = ''

  const imageInput = document.querySelector<HTMLInputElement>('#image-input')
  if (imageInput) {
    imageInput.value = ''
  }

  if (shouldRerender) {
    state.statusText = COPY.imageRemovedStatus
    renderApp()
  }
}

async function resetThread() {
  if (state.isSending) {
    return
  }

  clearSelectedImage(false)
  state.threadId = createThreadId()
  localStorage.setItem(STORAGE_KEY, state.threadId)
  state.messages = []
  state.statusText = COPY.newThreadStatus
  renderApp()
}

async function uploadImage(file: File): Promise<string> {
  const fileName = `${Date.now()}-${sanitizeFileName(file.name)}`
  const presignResponse = await fetch(
    buildApiUrl(`/api/v1/oss/presign?filename=${encodeURIComponent(fileName)}`),
  )

  if (!presignResponse.ok) {
    throw new Error(`Failed to get upload signature: ${presignResponse.status}`)
  }

  const payload = (await presignResponse.json()) as PresignResponse
  const uploadResponse = await fetch(payload.uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': payload.contentType || file.type || 'application/octet-stream',
    },
    body: file,
  })

  if (!uploadResponse.ok) {
    throw new Error(`Failed to upload image: ${uploadResponse.status}`)
  }

  return payload.accessUrl
}

async function streamAssistantReply(params: {
  message: string
  imageUrl: string
  onChunk: (chunk: string) => void
}) {
  const response = await fetch(buildApiUrl('/api/v1/chat/stream'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: params.message,
      image_url: params.imageUrl || null,
      thread_id: state.threadId,
    }),
  })

  if (!response.ok || !response.body) {
    throw new Error(`Failed to stream response: ${response.status}`)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()

  while (true) {
    const { done, value } = await reader.read()
    if (done) {
      break
    }

    const chunk = decoder.decode(value, { stream: true })
    if (chunk) {
      params.onChunk(chunk)
    }
  }
}

function normalizeApiMessage(message: ApiMessage): Message {
  if (message.role === 'assistant') {
    const text = typeof message.content === 'string' ? message.content : ''
    return {
      id: crypto.randomUUID(),
      role: 'assistant',
      text,
      html: renderMarkdown(text),
      createdAt: Date.now(),
    }
  }

  let text = ''
  let imageUrl = ''

  if (Array.isArray(message.content)) {
    for (const item of message.content) {
      if (item.type === 'text') {
        text = item.text
      }
      if (item.type === 'image') {
        imageUrl = item.url
      }
    }
  } else {
    text = String(message.content ?? '')
  }

  return {
    id: crypto.randomUUID(),
    role: 'user',
    text,
    imageUrl: imageUrl || undefined,
    createdAt: Date.now(),
  }
}

function renderMessages() {
  if (state.isLoadingHistory) {
    return `
      <div class="empty-state">
        <div class="empty-illustration">${sparkIcon()}</div>
        <strong>${COPY.loadingHistoryTitle}</strong>
        <p>${COPY.loadingHistoryDescription}</p>
      </div>
    `
  }

  if (state.messages.length === 0) {
    return `
      <div class="empty-state">
        <div class="empty-illustration">${sparkIcon()}</div>
        <strong>${COPY.emptyTitle}</strong>
        <p>${COPY.emptyDescription}</p>
      </div>
    `
  }

  return state.messages
    .map((message) => {
      const avatar = message.role === 'assistant' ? chefAvatarIcon() : userAvatarIcon()
      const roleName = message.role === 'assistant' ? COPY.roleAssistant : COPY.roleUser
      const bubbleClass = message.role === 'assistant' ? 'bubble bubble-assistant' : 'bubble bubble-user'
      const imageMarkup = message.imageUrl
        ? `<img class="message-image" src="${message.imageUrl}" alt="${message.role === 'assistant' ? COPY.assistantImageAlt : COPY.userImageAlt}" />`
        : ''
      const messageContent =
        message.role === 'assistant'
          ? renderAssistantContent(message.text)
          : `<p class="message-text">${escapeHtml(message.text || COPY.uploadedOnlyMessage)}</p>`

      return `
        <article class="message-row ${message.role === 'assistant' ? 'message-row-assistant' : 'message-row-user'}" data-message-id="${message.id}">
          <div class="avatar">${avatar}</div>
          <div class="${bubbleClass}">
            <div class="bubble-meta">
              <strong>${roleName}</strong>
              <span>${message.isStreaming ? COPY.streamingLabel : `${COPY.timePrefix} ${formatTime(message.createdAt)}`}</span>
            </div>
            <div class="message-body">
              ${imageMarkup}
              ${messageContent}
            </div>
          </div>
        </article>
      `
    })
    .join('')
}

function appendSystemError(text: string) {
  state.messages.push({
    id: crypto.randomUUID(),
    role: 'assistant',
    text,
    html: renderMarkdown(`> ${text}`),
    createdAt: Date.now(),
    isError: true,
  })
}

function renderMarkdown(input: string) {
  const parsed = marked.parse(input) as string
  return DOMPurify.sanitize(parsed)
}

function renderAssistantContent(text: string) {
  const previewImages = extractPreviewImages(text)
  const bodyText = stripPreviewImages(text)
  const galleryHtml = previewImages.length > 0 ? renderPreviewGallery(previewImages) : ''
  const bodyHtml = bodyText ? `<div class="message-markdown">${renderMarkdown(bodyText)}</div>` : ''
  return `${galleryHtml}${bodyHtml}`
}

function renderPreviewGallery(images: PreviewImage[]) {
  const cards = images
    .map((image, index) => {
      const fallbackAlt = `${COPY.assistantImageAlt} ${index + 1}`
      const alt = image.alt || fallbackAlt
      return `
        <figure class="preview-card">
          <img class="preview-card-image" src="${escapeHtml(image.src)}" alt="${escapeHtml(alt)}" loading="lazy" referrerpolicy="no-referrer" />
          <figcaption class="preview-card-caption">${escapeHtml(alt)}</figcaption>
          <a class="preview-card-link" href="${escapeHtml(image.src)}" target="_blank" rel="noreferrer">????</a>
        </figure>
      `
    })
    .join('')

  return `
    <section class="preview-gallery" aria-label="${COPY.assistantImageAlt}">
      ${cards}
    </section>
  `
}

function extractPreviewImages(text: string): PreviewImage[] {
  const markdownImagePattern = /!\[([^\]]*)\]\((https?:\/\/[^\s)]+(?:\?[^\s)]*)?)\)/gi
  const rawImageUrlPattern = /(https?:\/\/[^\s<>"`]+?\.(?:png|jpe?g|webp|gif)(?:\?[^\s<>"`]*)?)/gi
  const seen = new Set<string>()
  const images: PreviewImage[] = []

  for (const match of text.matchAll(markdownImagePattern)) {
    const alt = (match[1] ?? '').trim()
    const src = (match[2] ?? '').trim()
    if (!isSafeImageUrl(src) || seen.has(src)) {
      continue
    }
    seen.add(src)
    images.push({
      alt,
      src,
    })
  }

  for (const match of text.matchAll(rawImageUrlPattern)) {
    const src = (match[1] ?? '').trim()
    if (!isSafeImageUrl(src) || seen.has(src)) {
      continue
    }
    seen.add(src)
    images.push({
      alt: '',
      src,
    })
  }

  return images
}

function stripPreviewImages(text: string) {
  const markdownImagePattern = /!\[([^\]]*)\]\((https?:\/\/[^\s)]+(?:\?[^\s)]*)?)\)/gi
  const rawImageUrlPattern = /(https?:\/\/[^\s<>"`]+?\.(?:png|jpe?g|webp|gif)(?:\?[^\s<>"`]*)?)/gi
  return text
    .replace(markdownImagePattern, '')
    .replace(rawImageUrlPattern, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function isSafeImageUrl(url: string) {
  return /^https?:\/\//i.test(url)
}

function buildOutboundMessage(text: string) {
  if (!shouldRequestPreviewImages(text)) {
    return text
  }
  return `${text}${COPY.previewPromptSuffix}`
}

function shouldRequestPreviewImages(text: string) {
  const normalized = text.trim().toLowerCase()
  if (!normalized) {
    return false
  }

  return /(成品图|成品图片|菜品图|展示图片|展示成品|预览图|效果图|图片展示|来张图|看图|上图)/i.test(normalized)
}

function buildApiUrl(path: string) {
  return API_BASE_URL ? `${API_BASE_URL}${path}` : path
}

function bindPreviewImageErrorHandlers() {
  const images = document.querySelectorAll<HTMLImageElement>('.preview-card-image')
  images.forEach((image) => {
    if (image.dataset.errorBound === 'true') {
      return
    }

    image.dataset.errorBound = 'true'
    image.addEventListener('error', handlePreviewImageError)
  })
}

function handlePreviewImageError(event: Event) {
  const image = event.currentTarget as HTMLImageElement
  const card = image.closest<HTMLElement>('.preview-card')
  const gallery = image.closest<HTMLElement>('.preview-gallery')

  card?.remove()

  if (gallery && gallery.querySelector('.preview-card') === null) {
    gallery.remove()
  }
}

function updateStreamingAssistantMessage(message: Message, shouldStickToBottom: boolean) {
  const row = document.querySelector<HTMLElement>(`.message-row[data-message-id="${message.id}"]`)
  if (!row) {
    renderApp()
    return
  }

  const body = row.querySelector<HTMLDivElement>('.message-body')
  const meta = row.querySelector<HTMLElement>('.bubble-meta span')

  if (body) {
    body.innerHTML = renderAssistantContent(message.text)
    bindPreviewImageErrorHandlers()
  }

  if (meta) {
    meta.textContent = message.isStreaming ? COPY.streamingLabel : `${COPY.timePrefix} ${formatTime(message.createdAt)}`
  }

  if (shouldStickToBottom) {
    scrollChatToBottom(false)
  }
}

function getOrCreateThreadId() {
  const existing = localStorage.getItem(STORAGE_KEY)
  if (existing) {
    return existing
  }

  const next = createThreadId()
  localStorage.setItem(STORAGE_KEY, next)
  return next
}

function createThreadId() {
  return `${DEFAULT_THREAD_PREFIX}-${crypto.randomUUID()}`
}

function autoResizeTextarea(element: HTMLTextAreaElement) {
  element.style.height = '0px'
  element.style.height = `${Math.min(element.scrollHeight, 180)}px`
}

function isChatNearBottom(threshold = 96) {
  const chatWindow = document.querySelector<HTMLDivElement>('#chat-window')
  if (!chatWindow) {
    return true
  }

  return chatWindow.scrollHeight - chatWindow.scrollTop - chatWindow.clientHeight <= threshold
}

function scrollChatToBottom(smooth: boolean) {
  const chatWindow = document.querySelector<HTMLDivElement>('#chat-window')
  if (!chatWindow) {
    return
  }

  chatWindow.scrollTo({
    top: chatWindow.scrollHeight,
    behavior: smooth ? 'smooth' : 'auto',
  })
}

function sanitizeFileName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, '-')
}

function formatTime(timestamp: number) {
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(timestamp)
}

function formatFileSize(size: number) {
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`
  }
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

function escapeHtml(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function chefHatIcon() {
  return `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8 9.25a3.75 3.75 0 0 1 7.18-1.52A3.25 3.25 0 1 1 18 13H6.75A2.75 2.75 0 1 1 8 9.25Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M8 13h8v4.25A1.75 1.75 0 0 1 14.25 19h-4.5A1.75 1.75 0 0 1 8 17.25V13Z" fill="currentColor" opacity=".18"/>
      <path d="M8 13h8v4.25A1.75 1.75 0 0 1 14.25 19h-4.5A1.75 1.75 0 0 1 8 17.25V13Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `
}

function chefAvatarIcon() {
  return `
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="16" fill="currentColor" fill-opacity=".12"/>
      <path d="M10.2 13.2a3.9 3.9 0 0 1 7.48-1.6 3.4 3.4 0 1 1 2.94 5.52H8.95a2.95 2.95 0 1 1 1.25-3.92Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M11 17.15h10v2.65A3.2 3.2 0 0 1 17.8 23h-3.6A3.2 3.2 0 0 1 11 19.8v-2.65Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `
}

function userAvatarIcon() {
  return `
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="16" fill="currentColor" fill-opacity=".12"/>
      <circle cx="16" cy="12.25" r="4.25" stroke="currentColor" stroke-width="1.8"/>
      <path d="M9.5 24a6.5 6.5 0 0 1 13 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    </svg>
  `
}

function sendIcon() {
  return `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 11.8 19.5 4l-3.1 16-4.4-5-4.8-1.2L4 11.8Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="m19.5 4-7.4 11" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
    </svg>
  `
}

function imageIcon() {
  return `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="4.5" width="17" height="15" rx="3" stroke="currentColor" stroke-width="1.7"/>
      <circle cx="9" cy="10" r="1.5" fill="currentColor"/>
      <path d="m6.5 17 4.5-4 2.8 2.4L16 13l4 4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `
}

function closeIcon() {
  return `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 7 17 17M17 7 7 17" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    </svg>
  `
}

function sparkIcon() {
  return `
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M16 4.5 18.86 13 27.5 16l-8.64 3-2.86 8.5L13.14 19 4.5 16l8.64-3L16 4.5Z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
    </svg>
  `
}
