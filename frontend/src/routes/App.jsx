import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from '../ui/Layout.jsx'
import Login from './Login.jsx'
import Register from './Register.jsx'
import StudentDashboard from './StudentDashboard.jsx'
import AdminDashboard from './AdminDashboard.jsx'
import IssueDetail from './IssueDetail.jsx'

function getUser() {
  const raw = localStorage.getItem('user')
  try { return raw ? JSON.parse(raw) : null } catch { return null }
}

function Protected({ children, role }) {
  const user = getUser()
  const token = localStorage.getItem('token')
  if (!token || !user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomeRouter />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/mhs" element={<Protected role="mahasiswa"><StudentDashboard /></Protected>} />
        <Route path="/admin" element={<Protected role="admin"><AdminDashboard /></Protected>} />
        <Route path="/issues/:id" element={<Protected><IssueDetail /></Protected>} />
      </Route>
    </Routes>
  )
}

function HomeRouter() {
  const user = getUser()
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={user.role === 'admin' ? '/admin' : '/mhs'} replace />
}
