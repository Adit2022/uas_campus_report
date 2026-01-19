import React from 'react'
import { Outlet, Link, useNavigate } from 'react-router-dom'

export default function Layout() {
  const navigate = useNavigate()
  const userRaw = localStorage.getItem('user')
  const user = userRaw ? JSON.parse(userRaw) : null

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <>
      <nav className="navbar bg-white border-bottom sticky-top">
        <div className="container-fluid px-3 px-lg-4">
          <div className="d-flex align-items-center gap-2">
            <img src="/logo-kampus.png" alt="Logo Kampus" style={{height:44, width:44, objectFit:"contain"}} />
            <div className="lh-1">
              <div className="fw-bold">Kampus Report</div>
              <small className="muted">Pelaporan kerusakan fasilitas kampus</small>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            {user ? (
              <>
                <span className="badge badge-soft">
                  {user.role === 'admin' ? 'Admin' : 'Mahasiswa'} • {user.username}
                </span>
                <button className="btn btn-outline-secondary btn-sm" onClick={logout}>Logout</button>
              </>
            ) : (
              <div className="d-flex gap-2">
                <Link className="btn btn-outline-primary btn-sm" to="/login">Login</Link>
                <Link className="btn btn-primary btn-sm" to="/register">Register</Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      <main className="container-fluid px-3 px-lg-4 py-4">
        <Outlet />
      </main>

      <footer className="py-4">
        <div className="container-fluid px-3 px-lg-4 text-center muted small">
          © {new Date().getFullYear()} Kampus Report • React + Express + MariaDB
        </div>
      </footer>
    </>
  )
}
