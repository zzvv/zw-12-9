import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Paperclip, AlertTriangle } from 'lucide-react'
import moment from 'moment'
import AttachmentList from '../components/AttachmentList'
import FileUploader from '../components/FileUploader'
import { useQuality } from '../context/QualityContext'

const severityStyle = (s) => {
  if (s === '致命') return 'bg-red-100 text-red-700 border-red-200'
  if (s === '严重') return 'bg-orange-100 text-orange-700 border-orange-200'
  if (s === '一般') return 'bg-yellow-100 text-yellow-700 border-yellow-200'
  return 'bg-gray-100 text-gray-600 border-gray-200'
}

const statusStyle = (s) => {
  if (s === '已关闭') return 'bg-green-100 text-green-700'
  if (s === '处理中') return 'bg-blue-100 text-blue-700'
  return 'bg-red-100 text-red-700'
}

export default function NCRDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { ncrs, fetchNCRs, fetchAttachments } = useQuality()
  const [attachments, setAttachments] = useState([])
  const [data, setData] = useState(null)

  useEffect(() => {
    if (ncrs.length > 0) {
      const found = ncrs.find(i => i._id === id)
      if (found) setData(found)
    } else {
      fetchNCRs()
    }
  }, [id, ncrs, fetchNCRs])

  useEffect(() => {
    const found = ncrs.find(i => i._id === id)
    if (found) setData(found)
  }, [ncrs, id])

  useEffect(() => {
    if (id) {
      fetchAttachments('NCR', id).then(res => {
        if (res.success) setAttachments(res.data)
      })
    }
  }, [id, fetchAttachments])

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"><ArrowLeft size={20} /></button>
          <h1 className="text-2xl font-bold">NCR 详情</h1>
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
          <h1 className="text-2xl font-bold">NCR 详情</h1>
          <span className={`text-xs px-2.5 py-1 rounded-full border ${severityStyle(data.severity)}`}>{data.severity}</span>
          <span className={`text-xs px-2.5 py-1 rounded-full ${statusStyle(data.status)}`}>{data.status}</span>
        </div>
      </div>

      <div className="card space-y-5">
        <div className="flex items-center gap-2">
          <AlertTriangle size={18} className="text-gray-500" />
          <h3 className="text-sm font-semibold text-gray-700">基本信息</h3>
        </div>
        <div className="grid grid-cols-4 gap-4 text-sm">
          <div>
            <div className="text-gray-400 text-xs mb-1">NCR 编号</div>
            <div className="font-mono">{data.ncrNo}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">关联检验单号</div>
            <div>{data.inspectionId?.inspectionNo || (typeof data.inspectionId === 'string' ? data.inspectionId : '-')}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">产品名称</div>
            <div>{data.productName}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">产品编号</div>
            <div>{data.productCode}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">批次号</div>
            <div>{data.batchNo}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">缺陷类型</div>
            <div>{data.defectType}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">发现环节</div>
            <div>{data.foundAt}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">处理方案</div>
            <div>{data.disposition}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">责任部门</div>
            <div>{data.responsibleDept || '-'}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">报告人</div>
            <div>{data.reportedBy}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">报告日期</div>
            <div>{moment(data.reportedAt).format('YYYY-MM-DD')}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">关闭日期</div>
            <div>{data.closedAt ? moment(data.closedAt).format('YYYY-MM-DD') : '-'}</div>
          </div>
        </div>
      </div>

      <div className="card space-y-4">
        <h3 className="text-sm font-semibold text-gray-700">问题描述与处理</h3>
        <div>
          <div className="text-gray-400 text-xs mb-1">问题描述</div>
          <div className="text-sm bg-gray-50 p-3 rounded-lg whitespace-pre-wrap">{data.problemDescription}</div>
        </div>
        <div>
          <div className="text-gray-400 text-xs mb-1">原因分析</div>
          <div className="text-sm bg-gray-50 p-3 rounded-lg whitespace-pre-wrap">{data.rootCause || '-'}</div>
        </div>
        <div>
          <div className="text-gray-400 text-xs mb-1">处理理由</div>
          <div className="text-sm bg-gray-50 p-3 rounded-lg whitespace-pre-wrap">{data.dispositionReason || '-'}</div>
        </div>
      </div>

      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Paperclip size={16} className="text-gray-500" />
            <h3 className="text-sm font-semibold text-gray-700">附件（不合格品图片、证据等）</h3>
          </div>
        </div>
        <FileUploader
          relatedType="NCR"
          relatedId={id}
          uploadedBy={data.reportedBy}
          attachments={attachments}
          setAttachments={setAttachments}
        />
        <AttachmentList
          relatedType="NCR"
          relatedId={id}
          attachments={attachments}
          setAttachments={setAttachments}
        />
      </div>
    </div>
  )
}
