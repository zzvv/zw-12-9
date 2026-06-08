import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Paperclip, Wrench, CheckCircle2, Clock, XCircle } from 'lucide-react'
import moment from 'moment'
import AttachmentList from '../components/AttachmentList'
import FileUploader from '../components/FileUploader'
import { useQuality } from '../context/QualityContext'

const statusStyle = (s) => {
  if (s === '已关闭') return 'bg-green-100 text-green-700'
  if (s === '待验证') return 'bg-blue-100 text-blue-700'
  if (s === '进行中') return 'bg-yellow-100 text-yellow-700'
  return 'bg-gray-100 text-gray-600'
}

const actionStatusStyle = (s) => {
  if (s === '已完成') return 'bg-green-100 text-green-700'
  if (s === '进行中') return 'bg-blue-100 text-blue-700'
  if (s === '已延期') return 'bg-red-100 text-red-700'
  return 'bg-gray-100 text-gray-600'
}

export default function CAPADetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { capas, fetchCAPAs, fetchAttachments } = useQuality()
  const [attachments, setAttachments] = useState([])
  const [data, setData] = useState(null)

  useEffect(() => {
    if (capas.length > 0) {
      const found = capas.find(i => i._id === id)
      if (found) setData(found)
    } else {
      fetchCAPAs()
    }
  }, [id, capas, fetchCAPAs])

  useEffect(() => {
    const found = capas.find(i => i._id === id)
    if (found) setData(found)
  }, [capas, id])

  useEffect(() => {
    if (id) {
      fetchAttachments('CAPA', id).then(res => {
        if (res.success) setAttachments(res.data)
      })
    }
  }, [id, fetchAttachments])

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"><ArrowLeft size={20} /></button>
          <h1 className="text-2xl font-bold">CAPA 详情</h1>
        </div>
        <div className="card text-center py-12 text-gray-400">加载中...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"><ArrowLeft size={20} /></button>
          <h1 className="text-2xl font-bold">CAPA 详情</h1>
          <span className={`text-xs px-2.5 py-1 rounded-full ${statusStyle(data.status)}`}>{data.status}</span>
          {data.verificationResult && (
            <span className={`text-xs px-2.5 py-1 rounded-full ${data.verificationResult === '有效' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              验证{data.verificationResult}
            </span>
          )}
        </div>
      </div>

      <div className="card space-y-5">
        <div className="flex items-center gap-2">
          <Wrench size={18} className="text-gray-500" />
          <h3 className="text-sm font-semibold text-gray-700">基本信息</h3>
        </div>
        <div className="grid grid-cols-4 gap-4 text-sm">
          <div>
            <div className="text-gray-400 text-xs mb-1">CAPA 编号</div>
            <div className="font-mono">{data.capaNo}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">关联 NCR</div>
            <div>{data.ncrId?.ncrNo || (typeof data.ncrId === 'string' ? data.ncrId : '-')}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">来源类型</div>
            <div>{data.sourceType}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">创建日期</div>
            <div>{moment(data.createdAt).format('YYYY-MM-DD')}</div>
          </div>
        </div>
        <div>
          <div className="text-gray-400 text-xs mb-1">问题描述</div>
          <div className="text-sm bg-gray-50 p-3 rounded-lg whitespace-pre-wrap">{data.problemStatement}</div>
        </div>
        <div>
          <div className="text-gray-400 text-xs mb-1">根因分析</div>
          <div className="text-sm bg-gray-50 p-3 rounded-lg whitespace-pre-wrap">{data.rootCauseAnalysis}</div>
        </div>
      </div>

      <div className="card space-y-4">
        <h3 className="text-sm font-semibold text-gray-700">行动计划</h3>
        <div className="space-y-3">
          {data.actions.map((act, i) => (
            <div key={i} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="text-sm font-medium">{act.description}</div>
                  <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1"><CheckCircle2 size={14} />负责人：{act.responsible}</span>
                    <span className="flex items-center gap-1"><Clock size={14} />目标：{moment(act.targetDate).format('YYYY-MM-DD')}</span>
                    {act.completedDate && <span>完成：{moment(act.completedDate).format('YYYY-MM-DD')}</span>}
                  </div>
                  {act.evidence && (
                    <div className="mt-2 text-xs text-gray-500 bg-gray-50 p-2 rounded">证据：{act.evidence}</div>
                  )}
                </div>
                <span className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ${actionStatusStyle(act.status)}`}>{act.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card space-y-4">
        <h3 className="text-sm font-semibold text-gray-700">验证信息</h3>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <div className="text-gray-400 text-xs mb-1">验证方法</div>
            <div>{data.verificationMethod || '-'}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">验证结果</div>
            <div>{data.verificationResult || '-'}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">验证人</div>
            <div>{data.verifiedBy || '-'}</div>
          </div>
        </div>
        <div>
          <div className="text-gray-400 text-xs mb-1">验证日期</div>
          <div className="text-sm">{data.verifiedAt ? moment(data.verifiedAt).format('YYYY-MM-DD') : '-'}</div>
        </div>
      </div>

      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Paperclip size={16} className="text-gray-500" />
            <h3 className="text-sm font-semibold text-gray-700">附件（验证证据、相关文档等）</h3>
          </div>
        </div>
        <FileUploader
          relatedType="CAPA"
          relatedId={id}
          uploadedBy={data.verifiedBy}
          attachments={attachments}
          setAttachments={setAttachments}
        />
        <AttachmentList
          relatedType="CAPA"
          relatedId={id}
          attachments={attachments}
          setAttachments={setAttachments}
        />
      </div>
    </div>
  )
}
