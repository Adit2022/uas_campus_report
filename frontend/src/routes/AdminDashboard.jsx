import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../lib/api'
import { STATUS_LABEL, statusBadgeClass } from '../lib/status'

const ADMIN_NEXT = [
  { value: 'received', label: 'Terima laporan' },
  { value: 'in_progress', label: 'Proses perbaikan' },
  { value: 'done', label: 'Selesai (tanpa foto)' },
]

export default function AdminDashboard() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const [ok, setOk] = useState('')

  async function load() {
    setLoading(true); setErr(''); setOk('')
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

  async function updateStatus(id, status) {
    const note = prompt('Catatan timeline (opsional):', '')
    try {
      await api.patch(`/api/issues/${id}/status`, { status, note })
      setOk('Status berhasil diperbarui')
      await load()
    } catch (e) {
      alert(e?.response?.data?.message || 'Gagal update')
    }
  }

  async function uploadAfterPhoto(id) {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return
      const note = prompt('Catatan penyelesaian (opsional):', 'Fasilitas sudah diperbaiki')
      try {
        const fd = new FormData()
        fd.append('photo', file)
        if (note) fd.append('note', note)
        await api.post(`/api/issues/${id}/after-photo`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        setOk('Foto perbaikan diupload & status selesai')
        await load()
      } catch (e) {
        alert(e?.response?.data?.message || 'Gagal upload')
      }
    }
    input.click()
  }

  async function remove(id) {
    if (!confirm('Yakin hapus laporan ini?')) return
    try {
      await api.delete(`/api/issues/${id}`)
      setOk('Laporan dihapus')
      await load()
    } catch (e) {
      alert(e?.response?.data?.message || 'Gagal hapus')
    }
  }

  return (
    <div className="card-soft p-3 p-lg-4 bg-white">
      <div className="d-flex align-items-center justify-content-between mb-2">
        <div>
          <h5 className="mb-1">Dashboard Admin</h5>
          <div className="muted">Kelola laporan: update timeline, upload foto perbaikan, dan hapus.</div>
        </div>
        <button className="btn btn-outline-secondary btn-sm" onClick={load} disabled={loading}>
          {loading ? '...' : 'Refresh'}
        </button>
      </div>

      {err && <div className="alert alert-danger">{err}</div>}
      {ok && <div className="alert alert-success">{ok}</div>}

      {loading ? (
        <div className="muted">Memuat...</div>
      ) : items.length ? (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Judul</th>
                <th>Pelapor</th>
                <th>Lokasi</th>
                <th>Status</th>
                <th>Dibuat</th>
                <th className="text-end">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map(it => (
                <tr key={it.id}>
                  <td className="fw-semibold">{it.title}</td>
                  <td>{it.reporter_name}</td>
                  <td>{it.location}</td>
                  <td><span className={`badge ${statusBadgeClass(it.current_status)}`}>{STATUS_LABEL[it.current_status]}</span></td>
                  <td className="muted">{new Date(it.created_at).toLocaleString()}</td>
                  <td className="text-end">
                    <div className="d-inline-flex gap-2 flex-wrap justify-content-end">
                      <Link className="btn btn-sm btn-outline-primary" to={`/issues/${it.id}`}>Detail</Link>
                      <div className="dropdown">
                        <button className="btn btn-sm btn-outline-dark dropdown-toggle" data-bs-toggle="dropdown">Update</button>
                        <ul className="dropdown-menu">
                          {ADMIN_NEXT.map(s => (
                            <li key={s.value}>
                              <button className="dropdown-item" onClick={()=>updateStatus(it.id, s.value)}>{s.label}</button>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <button className="btn btn-sm btn-outline-success" onClick={()=>uploadAfterPhoto(it.id)}>
                        Upload Foto Selesai
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={()=>remove(it.id)}>
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="muted">Belum ada laporan masuk.</div>
      )}
    </div>
  )
}
