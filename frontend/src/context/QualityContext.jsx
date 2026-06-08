import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import axios from 'axios'

const API_BASE = '/api'
const QualityContext = createContext()

export const QualityProvider = ({ children }) => {
  const [inspections, setInspections] = useState([])
  const [ncrs, setNcrs] = useState([])
  const [capas, setCapas] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)

  const fetchInspections = useCallback(async (filters = {}) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v) })
      const res = await axios.get(`${API_BASE}/inspections?${params}`)
      setInspections(res.data.data || [])
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }, [])

  const fetchNCRs = useCallback(async (filters = {}) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v) })
      const res = await axios.get(`${API_BASE}/ncr?${params}`)
      setNcrs(res.data.data || [])
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }, [])

  const fetchCAPAs = useCallback(async (filters = {}) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v) })
      const res = await axios.get(`${API_BASE}/capa?${params}`)
      setCapas(res.data.data || [])
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }, [])

  const fetchStats = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE}/dashboard/stats`)
      setStats(res.data.data)
    } catch (err) { console.error(err) }
  }, [])

  const createInspection = async (data) => {
    const res = await axios.post(`${API_BASE}/inspections`, data)
    await fetchInspections()
    return res.data
  }

  const createNCR = async (data) => {
    const res = await axios.post(`${API_BASE}/ncr`, data)
    await fetchNCRs()
    return res.data
  }

  const createCAPA = async (data) => {
    const res = await axios.post(`${API_BASE}/capa`, data)
    await fetchCAPAs()
    return res.data
  }

  const fetchAttachments = async (relatedType, relatedId) => {
    const res = await axios.get(`${API_BASE}/attachments/${relatedType}/${relatedId}`)
    return res.data
  }

  const uploadAttachment = async (relatedType, relatedId, file, uploadedBy = '', onProgress) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('relatedType', relatedType)
    formData.append('relatedId', relatedId)
    if (uploadedBy) formData.append('uploadedBy', uploadedBy)

    const res = await axios.post(`${API_BASE}/attachments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          onProgress(percent)
        }
      }
    })
    return res.data
  }

  const deleteAttachment = async (id) => {
    const res = await axios.delete(`${API_BASE}/attachments/${id}`)
    return res.data
  }

  const getAttachmentUrl = (attachment) => {
    if (!attachment) return ''
    if (attachment.url) return attachment.url
    const subDirMap = { Inspection: 'inspections', NCR: 'ncr', CAPA: 'capa' }
    const subDir = subDirMap[attachment.relatedType] || 'misc'
    if (attachment.fileName) return `/uploads/${subDir}/${attachment.fileName}`
    const relPath = attachment.filePath ? attachment.filePath.split('uploads')[1] : ''
    if (relPath) return `/uploads${relPath.replace(/\\/g, '/')}`
    return `/api/attachments/download/${attachment._id}`
  }

  const getAttachmentDownloadUrl = (attachment) => {
    if (!attachment) return ''
    if (attachment.downloadUrl) return attachment.downloadUrl
    return `${API_BASE}/attachments/download/${attachment._id}`
  }

  useEffect(() => {
    fetchInspections()
    fetchNCRs()
    fetchCAPAs()
    fetchStats()
  }, [fetchInspections, fetchNCRs, fetchCAPAs, fetchStats])

  return (
    <QualityContext.Provider value={{
      inspections, ncrs, capas, stats, loading,
      fetchInspections, fetchNCRs, fetchCAPAs, fetchStats,
      createInspection, createNCR, createCAPA,
      fetchAttachments, uploadAttachment, deleteAttachment,
      getAttachmentUrl, getAttachmentDownloadUrl
    }}>
      {children}
    </QualityContext.Provider>
  )
}

export const useQuality = () => useContext(QualityContext)
