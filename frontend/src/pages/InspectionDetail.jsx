import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Paperclip, Edit3, ClipboardCheck } from 'lucide-react'
import moment from 'moment'
import AttachmentList from '../components/AttachmentList'
import FileUploader from '../components/FileUploader'
import { useQuality } from '../context/QualityContext'

const conclusionStyle = (c) => {
  if (c === '合格') return 'bg-green-100 text-green-700'
  if (c === '不合格') return 'bg-red-100 text-red-700'
  return 'bg-yellow-100 text-yellow-700'
}

export default function InspectionDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { inspections, fetchInspections, fetchAttachments } = useQuality()
  const [attachments, setAttachments] = useState([])
  const [data, setData] = useState(null)

  useEffect(() => {
    if (inspections.length > 0) {
      const found = inspections.find(i => i._id === id)
      if (found) setData(found)
    } else {
      fetchInspections()
    }
  }, [id, inspections, fetchInspections])

  useEffect(() => {
    const found = inspections.find(i => i._id === id)
    if (found) setData(found)
  }, [inspections, id])

  useEffect(() => {
    if (id) {
      fetchAttachments('Inspection', id).then(res => {
        if (res.success) setAttachments(res.data)
      })
    }
  }, [id, fetchAttachments])

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"><ArrowLeft size={20} /></button>
          <h1 className="text-2xl font-bold">检验记录详情</h1>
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
          <h1 className="text-2xl font-bold">检验记录详情</h1>
          <span className={`text-xs px-2.5 py-1 rounded-full ${conclusionStyle(data.conclusion)}`}>{data.conclusion}</span>
        </div>
      </div>

      <div className="card space-y-5">
        <div className="flex items-center gap-2">
          <ClipboardCheck size={18} className="text-gray-500" />
          <h3 className="text-sm font-semibold text-gray-700">基本信息</h3>
        </div>
        <div className="grid grid-cols-4 gap-4 text-sm">
          <div>
            <div className="text-gray-400 text-xs mb-1">检验单号</div>
            <div className="font-mono">{data.inspectionNo}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">检验类型</div>
            <div>{data.type}</div>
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
            <div className="text-gray-400 text-xs mb-1">供应商</div>
            <div>{data.supplier || '-'}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">数量</div>
            <div>{data.quantity}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">抽样数</div>
            <div>{data.sampleSize}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">检验员</div>
            <div>{data.inspector}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs mb-1">检验日期</div>
            <div>{moment(data.inspectionDate).format('YYYY-MM-DD')}</div>
          </div>
          <div className="col-span-2">
            <div className="text-gray-400 text-xs mb-1">备注</div>
            <div>{data.remarks || '-'}</div>
          </div>
        </div>
      </div>

      <div className="card space-y-4">
        <h3 className="text-sm font-semibold text-gray-700">检验项目</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2 px-3 text-gray-500 font-medium">项目名称</th>
                <th className="text-left py-2 px-3 text-gray-500 font-medium">标准</th>
                <th className="text-left py-2 px-3 text-gray-500 font-medium">检测方法</th>
                <th className="text-left py-2 px-3 text-gray-500 font-medium">实测值</th>
                <th className="text-left py-2 px-3 text-gray-500 font-medium">单位</th>
                <th className="text-left py-2 px-3 text-gray-500 font-medium">结果</th>
                <th className="text-left py-2 px-3 text-gray-500 font-medium">备注</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((item, i) => (
                <tr key={i} className="border-b border-gray-50">
                  <td className="py-2 px-3">{item.name}</td>
                  <td className="py-2 px-3">{item.standard}</td>
                  <td className="py-2 px-3">{item.method || '-'}</td>
                  <td className="py-2 px-3">{item.measuredValue || '-'}</td>
                  <td className="py-2 px-3">{item.unit || '-'}</td>
                  <td className="py-2 px-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${conclusionStyle(item.result)}`}>{item.result}</span>
                  </td>
                  <td className="py-2 px-3 text-gray-500">{item.remark || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Paperclip size={16} className="text-gray-500" />
            <h3 className="text-sm font-semibold text-gray-700">附件（检验报告照片等）</h3>
          </div>
        </div>
        <FileUploader
          relatedType="Inspection"
          relatedId={id}
          uploadedBy={data.inspector}
          attachments={attachments}
          setAttachments={setAttachments}
        />
        <AttachmentList
          relatedType="Inspection"
          relatedId={id}
          attachments={attachments}
          setAttachments={setAttachments}
        />
      </div>
    </div>
  )
}
