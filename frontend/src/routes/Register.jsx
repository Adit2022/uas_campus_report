import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../lib/api'

export default function Register() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [ok, setOk] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setErr(''); setOk(''); setLoading(true)
    try {
      await api.post('/api/auth/register', { name, username, email, password })
      setOk('Registrasi berhasil. Silakan login.')
      setTimeout(()=>navigate('/login'), 700)
    } catch (e) {
      setErr(e?.response?.data?.message || 'Registrasi gagal')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-8 col-lg-6">
        <div className="card-soft p-3 p-lg-4 bg-white">
          <h4 className="mb-1">Registrasi Mahasiswa</h4>
          <div className="muted mb-3">Buat akun untuk mengirim laporan kerusakan.</div>

          {err && <div className="alert alert-danger">{err}</div>}
          {ok && <div className="alert alert-success">{ok}</div>}

          <form onSubmit={submit} className="row g-3">
            <div className="col-12 col-md-6">
              <label className="form-label">Nama</label>
              <input className="form-control" value={name} onChange={e=>setName(e.target.value)} required />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label">Username</label>
              <input className="form-control" value={username} onChange={e=>setUsername(e.target.value)} required />
            </div>
            <div className="col-12">
              <label className="form-label">Email (opsional)</label>
              <input type="email" className="form-control" value={email} onChange={e=>setEmail(e.target.value)} />
            </div>
            <div className="col-12">
              <label className="form-label">Password</label>
              <input type="password" className="form-control" value={password} onChange={e=>setPassword(e.target.value)} required />
            </div>
            <div className="col-12 d-grid">
              <button className="btn btn-primary" disabled={loading}>{loading ? 'Memproses...' : 'Daftar'}</button>
            </div>
          </form>

          <div className="mt-3 small">
            Sudah punya akun? <Link to="/login">Login</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
