import { useState, useRef, useCallback, useEffect } from 'react'
import { UploadCloud, X, AlertCircle, FileText, Loader2, RefreshCw, Paperclip } from 'lucide-react'
import { useQuality } from '../context/QualityContext'

const MAX_SIZE = 10 * 1024 * 1024
const ALLOWED_EXT = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'pdf', 'doc', 'docx', 'xls', 'xlsx', 'txt']
const ALLOWED_MIME = [
  'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp',
  'application/pdf',
  'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain'
]

const formatSize = (bytes) => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const validateFile = (file) => {
  const ext = file.name.split('.').pop()?.toLowerCase()
  if (!ALLOWED_EXT.includes(ext) && !ALLOWED_MIME.includes(file.type)) {
    return '不支持的文件类型'
  }
  if (file.size > MAX_SIZE) {
    return `文件大小超过限制（最大 ${formatSize(MAX_SIZE)}）`
  }
  return null
}

const isImage = (file) => {
  const ext = file.name.split('.').pop()?.toLowerCase()
  return file.type.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(ext)
}

export default function FileUploader({
  relatedType,
  relatedId,
  uploadedBy = '',
  attachments,
  setAttachments,
  disabled = false,
  onUploaded
}) {
  const { uploadAttachment, getAttachmentUrl } = useQuality()
  const [dragOver, setDragOver] = useState(false)
  const [pendingFiles, setPendingFiles] = useState([])
  const inputRef = useRef(null)
  const prevRelatedIdRef = useRef(relatedId)

  useEffect(() => {
    if (relatedId && !prevRelatedIdRef.current && pendingFiles.length > 0) {
      pendingFiles.forEach(item => {
        if (item.status === 'pending') {
          uploadItem(item)
        }
      })
    }
    prevRelatedIdRef.current = relatedId
  }, [relatedId])

  const isDuplicate = useCallback((file) => {
    const inAttachments = attachments?.some(
      a => a.originalName === file.name && a.size === file.size
    )
    const inPending = pendingFiles.some(
      p => p.name === file.name && p.size === file.size
    )
    return inAttachments || inPending
  }, [attachments, pendingFiles])

  const addPendingFiles = useCallback((files) => {
    const next = [...pendingFiles]
    Array.from(files).forEach(file => {
      const error = validateFile(file)
      const duplicate = isDuplicate(file)
      next.push({
        id: `${Date.now()}_${Math.random()}`,
        file,
        name: file.name,
        size: file.size,
        type: file.type,
        preview: isImage(file) ? URL.createObjectURL(file) : null,
        progress: 0,
        status: error ? 'error' : duplicate ? 'duplicate' : 'pending',
        error: error || (duplicate ? '文件已存在，请勿重复上传' : null),
        attachmentId: null
      })
    })
    setPendingFiles(next)

    next.forEach(item => {
      if (item.status === 'pending' && relatedId) {
        uploadItem(item)
      }
    })
  }, [pendingFiles, isDuplicate, relatedId])

  const uploadItem = useCallback(async (item) => {
    if (!relatedId) return
    setPendingFiles(prev => prev.map(p =>
      p.id === item.id ? { ...p, status: 'uploading', error: null } : p
    ))
    try {
      const res = await uploadAttachment(
        relatedType,
        relatedId,
        item.file,
        uploadedBy,
        (percent) => {
          setPendingFiles(prev => prev.map(p =>
            p.id === item.id ? { ...p, progress: percent } : p
          ))
        }
      )
      if (res.success) {
        setPendingFiles(prev => prev.map(p =>
          p.id === item.id ? { ...p, status: 'success', attachmentId: res.data._id } : p
        ))
        if (setAttachments) {
          setAttachments(prev => [...(prev || []), res.data])
        }
        if (onUploaded) onUploaded(res.data)
        setTimeout(() => {
          setPendingFiles(prev => prev.filter(p => p.id !== item.id))
        }, 1000)
      } else {
        throw new Error(res.message || '上传失败')
      }
    } catch (err) {
      setPendingFiles(prev => prev.map(p =>
        p.id === item.id ? {
          ...p,
          status: 'error',
          error: err.response?.data?.message || err.message || '上传失败'
        } : p
      ))
    }
  }, [relatedId, relatedType, uploadedBy, uploadAttachment, setAttachments, onUploaded])

  const retryItem = (item) => {
    if (!relatedId) return
    uploadItem({ ...item, status: 'pending', error: null, progress: 0 })
  }

  const removePending = (id) => {
    setPendingFiles(prev => prev.filter(p => p.id !== id))
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    if (disabled) return
    if (e.dataTransfer.files?.length) {
      addPendingFiles(e.dataTransfer.files)
    }
  }

  const handleSelect = (e) => {
    if (disabled) return
    if (e.target.files?.length) {
      addPendingFiles(e.target.files)
    }
    e.target.value = ''
  }

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
          dragOver
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.gif,.webp,.bmp,.pdf,.doc,.docx,.xls,.xlsx,.txt"
          onChange={handleSelect}
          className="hidden"
          disabled={disabled}
        />
        <UploadCloud size={36} className="mx-auto text-gray-400 mb-2" />
        <div className="text-sm text-gray-600">
          点击或拖拽文件到此处上传
        </div>
        <div className="text-xs text-gray-400 mt-1">
          支持图片、PDF、Office文档，单个文件不超过 10MB
        </div>
        {!relatedId && (
          <div className="text-xs text-amber-600 mt-2 flex items-center justify-center gap-1">
            <AlertCircle size={14} />
            保存记录后自动上传附件
          </div>
        )}
      </div>

      {pendingFiles.length > 0 && (
        <div className="space-y-2">
          {pendingFiles.map(item => (
            <div
              key={item.id}
              className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg"
            >
              <div className="w-10 h-10 rounded bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                {item.preview ? (
                  <img src={item.preview} alt="" className="w-full h-full object-cover" />
                ) : (
                  <FileText size={18} className="text-gray-400" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{item.name}</div>
                <div className="text-xs text-gray-500">{formatSize(item.size)}</div>
                {item.status === 'uploading' && (
                  <div className="mt-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 transition-all duration-200"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                )}
                {item.status === 'error' && (
                  <div className="text-xs text-red-500 mt-0.5 flex items-center gap-1">
                    <AlertCircle size={12} />
                    {item.error}
                  </div>
                )}
                {item.status === 'duplicate' && (
                  <div className="text-xs text-amber-600 mt-0.5 flex items-center gap-1">
                    <AlertCircle size={12} />
                    {item.error}
                  </div>
                )}
                {item.status === 'success' && (
                  <div className="text-xs text-green-600 mt-0.5">上传成功</div>
                )}
                {item.status === 'pending' && !relatedId && (
                  <div className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                    <Paperclip size={12} />
                    等待保存记录后上传
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1">
                {item.status === 'error' && relatedId && (
                  <button
                    type="button"
                    onClick={() => retryItem(item)}
                    className="p-1.5 text-gray-400 hover:text-blue-500 rounded"
                    title="重试"
                  >
                    <RefreshCw size={16} />
                  </button>
                )}
                {item.status === 'uploading' && (
                  <Loader2 size={16} className="text-blue-500 animate-spin" />
                )}
                {(item.status === 'error' || item.status === 'duplicate' || item.status === 'pending' || item.status === 'success') && (
                  <button
                    type="button"
                    onClick={() => removePending(item.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 rounded"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <input type="hidden" />
    </div>
  )
}

export { isImage, formatSize, validateFile, MAX_SIZE }
