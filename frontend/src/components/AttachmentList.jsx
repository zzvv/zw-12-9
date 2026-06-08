import { useState, useEffect } from 'react'
import { Trash2, Download, Eye, FileText, Image, FileSpreadsheet } from 'lucide-react'
import { useQuality } from '../context/QualityContext'
import ImagePreview from './ImagePreview'
import moment from 'moment'

const formatSize = (bytes) => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const isImage = (att) => {
  const ext = att.originalName?.split('.').pop()?.toLowerCase()
  return att.mimeType?.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(ext)
}

const isExcel = (att) => {
  const ext = att.originalName?.split('.').pop()?.toLowerCase()
  return att.mimeType?.includes('excel') || ['xls', 'xlsx'].includes(ext)
}

const FileIcon = ({ att }) => {
  if (isImage(att)) return <Image size={20} className="text-purple-500" />
  if (isExcel(att)) return <FileSpreadsheet size={20} className="text-green-600" />
  return <FileText size={20} className="text-blue-500" />
}

export default function AttachmentList({
  relatedType,
  relatedId,
  attachments,
  setAttachments,
  editable = true
}) {
  const { fetchAttachments, deleteAttachment, getAttachmentUrl, getAttachmentDownloadUrl } = useQuality()
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewIndex, setPreviewIndex] = useState(0)
  const [loading, setLoading] = useState(false)
  const [loadedId, setLoadedId] = useState(null)

  useEffect(() => {
    if (!relatedId) return
    const hasList = Array.isArray(attachments) && attachments.length > 0
    if (hasList && loadedId === relatedId) return
    loadAttachments()
  }, [relatedId])

  const loadAttachments = async () => {
    if (!relatedId) return
    setLoading(true)
    try {
      const res = await fetchAttachments(relatedType, relatedId)
      if (res.success && setAttachments) {
        setAttachments(res.data)
      }
      setLoadedId(relatedId)
    } finally {
      setLoading(false)
    }
  }

  const list = Array.isArray(attachments) ? attachments : []
  const imageAttachments = list.filter(a => isImage(a)).map(a => ({
    ...a,
    url: getAttachmentUrl(a),
    originalName: a.originalName
  }))

  const handleDelete = async (att) => {
    if (!editable) return
    if (!confirm(`确定删除附件「${att.originalName}」吗？`)) return
    try {
      await deleteAttachment(att._id)
      if (setAttachments) {
        setAttachments(list.filter(a => a._id !== att._id))
      }
    } catch (err) {
      alert('删除失败：' + (err.response?.data?.message || err.message))
    }
  }

  const openPreview = (att) => {
    const idx = imageAttachments.findIndex(a => a._id === att._id)
    if (idx >= 0) {
      setPreviewIndex(idx)
      setPreviewOpen(true)
    }
  }

  if (loading) {
    return <div className="text-sm text-gray-400 py-4 text-center">加载附件中...</div>
  }

  if (list.length === 0) {
    return null
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {list.map(att => {
          const isImg = isImage(att)
          const url = getAttachmentUrl(att)
          return (
            <div
              key={att._id}
              className="group relative bg-gray-50 border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
            >
              <div
                className="aspect-square bg-white flex items-center justify-center cursor-pointer overflow-hidden"
                onClick={() => isImg ? openPreview(att) : window.open(getAttachmentDownloadUrl(att), '_blank')}
              >
                {isImg ? (
                  <img
                    src={url}
                    alt={att.originalName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="p-4 flex flex-col items-center justify-center text-center">
                    <FileIcon att={att} />
                    <div className="mt-2 text-xs text-gray-500 break-all px-2">
                      {att.originalName.split('.').pop()?.toUpperCase()}
                    </div>
                  </div>
                )}
              </div>
              <div className="p-2">
                <div className="text-xs font-medium truncate" title={att.originalName}>
                  {att.originalName}
                </div>
                <div className="text-xs text-gray-400 mt-0.5 flex items-center justify-between">
                  <span>{formatSize(att.size)}</span>
                  {att.createdAt && <span>{moment(att.createdAt).format('MM-DD')}</span>}
                </div>
              </div>
              {editable && (
                <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {isImg && (
                    <button
                      type="button"
                      onClick={() => openPreview(att)}
                      className="p-1.5 bg-white rounded shadow text-gray-600 hover:text-blue-500 hover:bg-blue-50"
                      title="预览"
                    >
                      <Eye size={14} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => window.open(getAttachmentDownloadUrl(att), '_blank')}
                    className="p-1.5 bg-white rounded shadow text-gray-600 hover:text-green-600 hover:bg-green-50"
                    title="下载"
                  >
                    <Download size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(att)}
                    className="p-1.5 bg-white rounded shadow text-gray-600 hover:text-red-500 hover:bg-red-50"
                    title="删除"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {previewOpen && (
        <ImagePreview
          images={imageAttachments}
          currentIndex={previewIndex}
          onClose={() => setPreviewOpen(false)}
          onPrev={() => setPreviewIndex(i => Math.max(0, i - 1))}
          onNext={() => setPreviewIndex(i => Math.min(imageAttachments.length - 1, i + 1))}
        />
      )}
    </div>
  )
}
