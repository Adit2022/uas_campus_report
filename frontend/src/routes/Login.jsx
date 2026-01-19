import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../lib/api'

export default function Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setErr('')
    setLoading(true)
    try {
      const res = await api.post('/api/auth/login', { username, password })
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      navigate(res.data.user.role === 'admin' ? '/admin' : '/mhs')
    } catch (e) {
      setErr(e?.response?.data?.message || 'Login gagal')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-7 col-lg-5">
        <div className="card-soft p-3 p-lg-4 bg-white">
          <h4 className="mb-1">Login</h4>
          <div className="muted mb-3">Masuk untuk membuat/mengelola laporan kerusakan.</div>

          {err && <div className="alert alert-danger">{err}</div>}

          <form onSubmit={submit} className="row g-3">
            <div className="col-12">
              <label className="form-label">Username</label>
              <input className="form-control" value={username} onChange={e=>setUsername(e.target.value)} required />
            </div>
            <div className="col-12">
              <label className="form-label">Password</label>
              <input type="password" className="form-control" value={password} onChange={e=>setPassword(e.target.value)} required />
            </div>
            <div className="col-12 d-grid">
              <button className="btn btn-primary" disabled={loading}>{loading ? 'Memproses...' : 'Login'}</button>
            </div>
          </form>

          <div className="mt-3 small">
            Belum punya akun mahasiswa? <Link to="/register">Registrasi</Link>
          </div>

          <hr />
          <div className="small muted">
            Akun dummy:<br/>
            Admin: <b>admin</b> / <b>admin123</b><br/>
          </div>
        </div>
      </div>
    </div>
  )
}
