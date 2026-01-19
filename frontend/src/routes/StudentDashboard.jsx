import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../lib/api'
import { STATUS_LABEL, statusBadgeClass } from '../lib/status'

export default function StudentDashboard() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  const [title, setTitle] = useState('')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [photo, setPhoto] = useState(null)
  const [creating, setCreating] = useState(false)
  const [ok, setOk] = useState('')

  async function load() {
    setLoading(true); setErr('')
    try {
      const res = await api.get('/api/issues')
      setItems(res.data.items || [])
    } catch (e) {
      setErr(e?.response?.data?.message || 'Gagal load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(()=>{ load() }, [])

  async function submit(e) {
    e.preventDefault()
    setCreating(true); setErr(''); setOk('')
    try {
      const fd = new FormData()
      fd.append('title', title)
      fd.append('location', location)
      fd.append('description', description)
      if (photo) fd.append('photo', photo)
      await api.post('/api/issues', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setOk('Laporan berhasil dikirim!')
      setTitle(''); setLocation(''); setDescription(''); setPhoto(null)
      await load()
    } catch (e) {
      setErr(e?.response?.data?.message || 'Gagal membuat laporan')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="row g-4">
      <div className="col-12 col-xl-5">
        <div className="card-soft p-3 p-lg-4 bg-white">
          <h5 className="mb-1">Buat Laporan Kerusakan</h5>
          <div className="muted mb-3">Upload foto + isi lokasi dan keterangan dengan jelas.</div>

          {err && <div className="alert alert-danger">{err}</div>}
          {ok && <div className="alert alert-success">{ok}</div>}

          <form className="row g-3" onSubmit={submit}>
            <div className="col-12">
              <label className="form-label">Judul laporan</label>
              <input className="form-control" value={title} onChange={e=>setTitle(e.target.value)} required />
            </div>
            <div className="col-12">
              <label className="form-label">Lokasi</label>
              <input className="form-control" value={location} onChange={e=>setLocation(e.target.value)} required />
            </div>
            <div className="col-12">
              <label className="form-label">Keterangan</label>
              <textarea className="form-control" rows="4" value={description} onChange={e=>setDescription(e.target.value)} required />
            </div>
            <div className="col-12">
              <label className="form-label">Foto kerusakan (opsional)</label>
              <input className="form-control" type="file" accept="image/*" onChange={e=>setPhoto(e.target.files?.[0] || null)} />
              <div className="muted small mt-1">Maks 5MB (jpg/png/webp)</div>
            </div>
            <div className="col-12 d-grid">
              <button className="btn btn-primary" disabled={creating}>{creating ? 'Mengirim...' : 'Kirim Laporan'}</button>
            </div>
          </form>
        </div>
      </div>

      <div className="col-12 col-xl-7">
        <div className="card-soft p-3 p-lg-4 bg-white">
          <div className="d-flex align-items-center justify-content-between mb-2">
            <div>
              <h5 className="mb-1">Riwayat Laporan Saya</h5>
              <div className="muted">Klik detail untuk lihat timeline proses.</div>
            </div>
            <button className="btn btn-outline-secondary btn-sm" onClick={load} disabled={loading}>
              {loading ? '...' : 'Refresh'}
            </button>
          </div>

          {loading ? (
            <div className="muted">Memuat...</div>
          ) : items.length ? (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Judul</th>
                    <th>Lokasi</th>
                    <th>Status</th>
                    <th>Dibuat</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(it => (
                    <tr key={it.id}>
                      <td className="fw-semibold">{it.title}</td>
                      <td>{it.location}</td>
                      <td><span className={`badge ${statusBadgeClass(it.current_status)}`}>{STATUS_LABEL[it.current_status]}</span></td>
                      <td className="muted">{new Date(it.created_at).toLocaleString()}</td>
                      <td className="text-end">
                        <Link className="btn btn-sm btn-outline-primary" to={`/issues/${it.id}`}>Detail</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="muted">Belum ada laporan. Silakan buat laporan pertama kamu.</div>
          )}
        </div>
      </div>
    </div>
  )
}
