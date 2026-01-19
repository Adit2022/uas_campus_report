import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../lib/api'
import { STATUS_LABEL, statusBadgeClass } from '../lib/status'

function fullUrl(path) {
  if (!path) return null
  if (/^https?:\/\//.test(path)) return path
  const base = import.meta.env.VITE_API_BASE || 'http://localhost:5000'
  return `${base}${path}`
}

export default function IssueDetail() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [timeline, setTimeline] = useState([])
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true); setErr('')
    try {
      const res = await api.get(`/api/issues/${id}`)
      setData(res.data.issue)
      setTimeline(res.data.timeline || [])
    } catch (e) {
      setErr(e?.response?.data?.message || 'Gagal load detail')
    } finally {
      setLoading(false)
    }
  }

  useEffect(()=>{ load() }, [id])

  if (loading) return <div className="muted">Memuat...</div>
  if (err) return <div className="alert alert-danger">{err}</div>
  if (!data) return null

  return (
    <div className="row g-4">
      <div className="col-12 col-lg-7">
        <div className="card-soft p-3 p-lg-4 bg-white">
          <div className="d-flex justify-content-between align-items-start gap-2">
            <div>
              <h4 className="mb-1">{data.title}</h4>
              <div className="muted">Lokasi: <b>{data.location}</b></div>
            </div>
            <span className={`badge ${statusBadgeClass(data.current_status)}`}>{STATUS_LABEL[data.current_status]}</span>
          </div>

          <hr />

          <div className="mb-3">
            <div className="fw-semibold mb-1">Keterangan</div>
            <div>{data.description}</div>
          </div>

          <div className="row g-3">
            <div className="col-12 col-md-6">
              <div className="fw-semibold mb-1">Foto Kerusakan</div>
              {data.photo_path ? (
                <img src={fullUrl(data.photo_path)} alt="before" className="img-fluid rounded-3 border" />
              ) : (
                <div className="muted">Tidak ada foto.</div>
              )}
            </div>
            <div className="col-12 col-md-6">
              <div className="fw-semibold mb-1">Foto Setelah Perbaikan</div>
              {data.after_photo_path ? (
                <img src={fullUrl(data.after_photo_path)} alt="after" className="img-fluid rounded-3 border" />
              ) : (
                <div className="muted">Belum diupload admin.</div>
              )}
            </div>
          </div>

          <hr />
          <Link className="btn btn-outline-secondary" to="/">Kembali</Link>
        </div>
      </div>

      <div className="col-12 col-lg-5">
        <div className="card-soft p-3 p-lg-4 bg-white">
          <h5 className="mb-1">Timeline Proses</h5>
          <div className="muted mb-3">Status: dikirim → diterima → diproses → selesai</div>

          <div className="timeline">
            {timeline.map(t => (
              <div className="timeline-item" key={t.id}>
                <div className="timeline-dot" />
                <div className="d-flex justify-content-between gap-2">
                  <div>
                    <div className="fw-semibold">{STATUS_LABEL[t.status]}</div>
                    <div className="muted small">
                      {t.actor_role === 'admin' ? 'Admin' : 'Mahasiswa'} • {t.actor_name}
                    </div>
                    {t.note && <div className="small mt-1">{t.note}</div>}
                  </div>
                  <div className="muted small text-end">{new Date(t.created_at).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>

          {!timeline.length && <div className="muted">Belum ada timeline.</div>}
        </div>
      </div>
    </div>
  )
}
