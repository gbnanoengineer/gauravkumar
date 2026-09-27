'use client'

import { useState, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import AdminProtection from '@/components/AdminProtection'
import { 
  Users, 
  Plus, 
  Edit, 
  Trash2, 
  Shield, 
  Crown,
  Eye,
  EyeOff,
  AlertCircle,
  Timer,
  LogOut,
  AlertTriangle,
  Search,
  CheckCircle2,
  X,
  UserCheck
} from 'lucide-react'

export default function AdminsPage() {
  return (
    <AdminProtection>
      <AdminManagement />
    </AdminProtection>
  )
}

function AdminManagement() {
  const { data: session } = useSession()
  const router = useRouter()
  const [admins, setAdmins] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingAdmin, setEditingAdmin] = useState(null)
  const [showPassword, setShowPassword] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const [logoutTimer, setLogoutTimer] = useState(5)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [adminToDelete, setAdminToDelete] = useState(null)
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'admin',
    isActive: true
  })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')

  const filteredAdmins = admins.filter(admin => 
    admin.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  useEffect(() => {
    fetchAdmins()
  }, [])

  useEffect(() => {
    const handleEscKey = (event) => {
      if (event.key === 'Escape') {
        if (showForm) resetForm()
        if (showDeleteModal) {
          setShowDeleteModal(false)
          setAdminToDelete(null)
        }
      }
    }
    document.addEventListener('keydown', handleEscKey)
    return () => document.removeEventListener('keydown', handleEscKey)
  }, [showForm, showDeleteModal])

  useEffect(() => {
    let timer
    if (showLogoutModal && logoutTimer > 0) {
      timer = setTimeout(() => {
        setLogoutTimer(prev => prev - 1)
      }, 1000)
    } else if (showLogoutModal && logoutTimer === 0) {
      handleForceLogout()
    }
    return () => clearTimeout(timer)
  }, [showLogoutModal, logoutTimer])

  const fetchAdmins = async () => {
    try {
      const response = await fetch('/api/admin/admins')
      const data = await response.json()
      if (response.ok) {
        setAdmins(data.admins || [])
      } else {
        setMessage(data.error || 'Failed to fetch admins')
      }
    } catch {
      setMessage('Error loading admins')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors = {}
    if (!formData.username.trim()) newErrors.username = 'Username is required'
    if (!formData.email.trim()) newErrors.email = 'Email is required'
    if (!editingAdmin && !formData.password) newErrors.password = 'Password is required'
    if (formData.password && formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }
    if (formData.password && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    try {
      const url = editingAdmin 
        ? `/api/admin/admins/${editingAdmin._id}`
        : '/api/admin/admins'
      const method = editingAdmin ? 'PUT' : 'POST'

      const submitData = { ...formData }
      if (editingAdmin && !submitData.password) {
        delete submitData.password
      }
      delete submitData.confirmPassword

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitData)
      })

      const result = await response.json()

      if (response.ok) {
        setMessage(editingAdmin ? 'Admin updated successfully' : 'Admin created successfully')
        resetForm()
        fetchAdmins()

        if (editingAdmin && editingAdmin._id === session?.user?.id && (submitData.password || submitData.role !== editingAdmin.role)) {
          setShowLogoutModal(true)
        }
      } else {
        setMessage(result.error || 'Failed to save admin')
      }
    } catch {
      setMessage('Error saving admin')
    }
  }

  const handleEdit = (admin) => {
    setEditingAdmin(admin)
    setFormData({
      username: admin.username,
      email: admin.email,
      password: '',
      confirmPassword: '',
      role: admin.role,
      isActive: admin.isActive
    })
    setShowForm(true)
    setErrors({})
    setMessage('')
  }

  const handleDelete = async (admin) => {
    if (admin._id === session?.user?.id) {
      setMessage('You cannot delete your own account')
      return
    }
    setAdminToDelete(admin)
    setShowDeleteModal(true)
  }

  const confirmDelete = async () => {
    if (!adminToDelete) return
    try {
      const response = await fetch(`/api/admin/admins/${adminToDelete._id}`, {
        method: 'DELETE',
      })
      const result = await response.json()
      if (response.ok) {
        setMessage('Admin deleted successfully')
        fetchAdmins()
      } else {
        setMessage(result.error || 'Failed to delete admin')
      }
    } catch {
      setMessage('Error deleting admin')
    } finally {
      setShowDeleteModal(false)
      setAdminToDelete(null)
    }
  }

  const resetForm = () => {
    setFormData({
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'admin',
      isActive: true
    })
    setEditingAdmin(null)
    setShowForm(false)
    setErrors({})
    setShowPassword(false)
  }

  const handleForceLogout = async () => {
    await signOut({ redirect: false })
    router.push('/admin/login')
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Never'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const superAdminsCount = admins.filter(a => a.role === 'super_admin').length
  const activeAdminsCount = admins.filter(a => a.isActive).length

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent animate-spin"></div>
          <span className="text-xs uppercase tracking-widest text-base-content/60 font-mono">Loading Security Operators...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="relative overflow-hidden border border-base-content/20 bg-base-100 p-5 md:p-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10 pointer-events-none" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 bg-primary"></span>
              <span className="text-xs font-mono tracking-widest uppercase text-primary">Access Control & Credentials</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-base-content flex items-center gap-2">
              <Users className="w-7 h-7 text-primary" />
              Admin Operators
            </h1>
            <p className="text-xs sm:text-sm text-base-content/70">
              Manage cryptographic accounts, superuser privileges, and access tokens.
            </p>
          </div>

          <button
            onClick={() => { resetForm(); setShowForm(true); }}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-black font-mono font-bold text-xs uppercase tracking-wider hover:bg-primary/90 transition-all self-start sm:self-auto shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Operator
          </button>
        </div>

        {/* Message Banner */}
        {message && (
          <div className={`mt-4 p-3 border text-xs font-mono flex items-center justify-between gap-2 animate-fade-in ${
            message.toLowerCase().includes('error') || message.toLowerCase().includes('failed') || message.toLowerCase().includes('cannot')
              ? 'bg-error/10 border-error/40 text-error'
              : 'bg-primary/10 border-primary/40 text-primary'
          }`}>
            <div className="flex items-center gap-2">
              {message.toLowerCase().includes('error') || message.toLowerCase().includes('failed') ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>{message}</span>
            </div>
            <button onClick={() => setMessage('')} className="text-base-content/50 hover:text-base-content">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Cyber Metrics HUD */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <div className="border border-base-content/20 bg-base-100 p-3 sm:p-4">
          <div className="flex items-center justify-between text-base-content/60 text-xs font-mono mb-1">
            <span>TOTAL OPERATORS</span>
            <Users className="w-4 h-4 text-primary" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-base-content">{admins.length}</div>
          <div className="text-[10px] font-mono text-base-content/50 uppercase mt-0.5">Configured Accounts</div>
        </div>

        <div className="border border-base-content/20 bg-base-100 p-3 sm:p-4">
          <div className="flex items-center justify-between text-base-content/60 text-xs font-mono mb-1">
            <span>SUPER ADMINS</span>
            <Crown className="w-4 h-4 text-warning" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-warning">{superAdminsCount}</div>
          <div className="text-[10px] font-mono text-base-content/50 uppercase mt-0.5">Root Authority</div>
        </div>

        <div className="col-span-2 md:col-span-1 border border-base-content/20 bg-base-100 p-3 sm:p-4">
          <div className="flex items-center justify-between text-base-content/60 text-xs font-mono mb-1">
            <span>ACTIVE STATUS</span>
            <UserCheck className="w-4 h-4 text-success" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-success">{activeAdminsCount}</div>
          <div className="text-[10px] font-mono text-base-content/50 uppercase mt-0.5">Enabled Logins</div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="border border-base-content/20 bg-base-100 p-3 flex items-center gap-2">
        <Search className="w-4 h-4 text-base-content/50 ml-1" />
        <input
          type="text"
          placeholder="Filter by operator username or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-transparent text-xs sm:text-sm font-mono outline-none text-base-content placeholder:text-base-content/40"
        />
        {searchTerm && (
          <button onClick={() => setSearchTerm('')} className="text-xs font-mono text-base-content/50 hover:text-base-content px-2">
            CLEAR
          </button>
        )}
      </div>

      {/* Mobile Card List (md:hidden) */}
      <div className="md:hidden space-y-3">
        {filteredAdmins.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-base-content/20 bg-base-100 text-xs font-mono text-base-content/60">
            No admin operators matched search criteria.
          </div>
        ) : (
          filteredAdmins.map((admin) => (
            <div key={admin._id} className="border border-base-content/20 bg-base-100 p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-base-content font-mono">{admin.username}</span>
                    {admin._id === session?.user?.id && (
                      <span className="px-1.5 py-0.5 text-[10px] font-mono bg-primary/20 text-primary border border-primary/40 uppercase">
                        You
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-base-content/60 font-mono mt-0.5">{admin.email}</div>
                </div>

                <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono uppercase ${
                  admin.isActive ? 'bg-success/15 text-success border border-success/30' : 'bg-error/15 text-error border border-error/30'
                }`}>
                  {admin.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs font-mono pt-2 border-t border-base-content/10">
                <div className="flex items-center gap-1.5">
                  {admin.role === 'super_admin' ? (
                    <Crown className="w-3.5 h-3.5 text-warning" />
                  ) : (
                    <Shield className="w-3.5 h-3.5 text-primary" />
                  )}
                  <span className={admin.role === 'super_admin' ? 'text-warning' : 'text-primary'}>
                    {admin.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                  </span>
                </div>
                <span className="text-[11px] text-base-content/50">
                  Last: {formatDate(admin.lastLogin)}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-base-content/10 justify-end">
                <button
                  onClick={() => handleEdit(admin)}
                  className="flex items-center gap-1 px-3 py-1 text-xs font-mono uppercase border border-base-content/30 text-base-content hover:border-primary"
                >
                  <Edit className="w-3 h-3 text-primary" /> Edit
                </button>
                {admin._id !== session?.user?.id && (
                  <button
                    onClick={() => handleDelete(admin)}
                    className="flex items-center gap-1 px-3 py-1 text-xs font-mono uppercase border border-error/40 text-error hover:bg-error/10"
                  >
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table View (hidden md:block) */}
      <div className="hidden md:block border border-base-content/20 bg-base-100 overflow-hidden">
        <table className="min-w-full divide-y divide-base-content/10 font-mono text-xs">
          <thead className="bg-base-200/60 uppercase text-base-content/60 tracking-wider text-[11px]">
            <tr>
              <th className="px-5 py-3 text-left">Operator</th>
              <th className="px-5 py-3 text-left">Clearance</th>
              <th className="px-5 py-3 text-left">Status</th>
              <th className="px-5 py-3 text-left">Last Activity</th>
              <th className="px-5 py-3 text-left">Created</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-base-content/10">
            {filteredAdmins.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-base-content/50">
                  No operators matched your filter.
                </td>
              </tr>
            ) : (
              filteredAdmins.map((admin) => (
                <tr key={admin._id} className="hover:bg-base-200/40 transition-colors">
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <div className="font-bold text-base-content flex items-center gap-2">
                      {admin.username}
                      {admin._id === session?.user?.id && (
                        <span className="px-1.5 py-0.5 text-[10px] bg-primary/20 text-primary border border-primary/40 uppercase">
                          You
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-base-content/60">{admin.email}</div>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      {admin.role === 'super_admin' ? (
                        <Crown className="w-3.5 h-3.5 text-warning" />
                      ) : (
                        <Shield className="w-3.5 h-3.5 text-primary" />
                      )}
                      <span className={admin.role === 'super_admin' ? 'text-warning font-bold' : 'text-primary'}>
                        {admin.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-0.5 text-[10px] font-mono uppercase ${
                      admin.isActive 
                        ? 'bg-success/15 text-success border border-success/30' 
                        : 'bg-error/15 text-error border border-error/30'
                    }`}>
                      {admin.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-base-content/60">
                    {formatDate(admin.lastLogin)}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-base-content/60">
                    {formatDate(admin.createdAt)}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEdit(admin)}
                        className="p-1.5 hover:bg-base-200 text-base-content/70 hover:text-primary transition-colors"
                        title="Edit Admin"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      {admin._id !== session?.user?.id && (
                        <button
                          onClick={() => handleDelete(admin)}
                          className="p-1.5 hover:bg-error/10 text-base-content/70 hover:text-error transition-colors"
                          title="Delete Admin"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-md bg-base-100 border border-base-content/30 shadow-2xl overflow-hidden my-auto animate-scale-up">
            <div className="flex items-center justify-between p-4 border-b border-base-content/20 bg-base-200/60">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-base-content">
                  {editingAdmin ? 'Edit Operator Credentials' : 'Provision New Operator'}
                </h2>
              </div>
              <button
                type="button"
                onClick={resetForm}
                className="p-1 hover:bg-base-300 text-base-content/70 hover:text-base-content"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 font-mono text-xs">
              <div className="space-y-1">
                <label className="block uppercase text-base-content/70">Username *</label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-base-200/50 border text-base-content outline-none focus:border-primary text-xs ${
                    errors.username ? 'border-error' : 'border-base-content/30'
                  }`}
                  placeholder="admin_root"
                />
                {errors.username && <p className="text-error text-[11px]">{errors.username}</p>}
              </div>

              <div className="space-y-1">
                <label className="block uppercase text-base-content/70">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-base-200/50 border text-base-content outline-none focus:border-primary text-xs ${
                    errors.email ? 'border-error' : 'border-base-content/30'
                  }`}
                  placeholder="operator@system.io"
                />
                {errors.email && <p className="text-error text-[11px]">{errors.email}</p>}
              </div>

              <div className="space-y-1">
                <label className="block uppercase text-base-content/70">
                  Password {editingAdmin && '(leave blank to keep current)'}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 pr-9 bg-base-200/50 border text-base-content outline-none focus:border-primary text-xs ${
                      errors.password ? 'border-error' : 'border-base-content/30'
                    }`}
                    placeholder={editingAdmin ? '••••••••' : 'Min 6 characters'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-base-content/50 hover:text-base-content"
                  >
                    {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
                {errors.password && <p className="text-error text-[11px]">{errors.password}</p>}
              </div>

              {(formData.password || formData.confirmPassword) && (
                <div className="space-y-1">
                  <label className="block uppercase text-base-content/70">Confirm Password</label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 bg-base-200/50 border text-base-content outline-none focus:border-primary text-xs ${
                      errors.confirmPassword ? 'border-error' : 'border-base-content/30'
                    }`}
                    placeholder="Repeat password"
                  />
                  {errors.confirmPassword && (
                    <p className="text-error text-[11px]">{errors.confirmPassword}</p>
                  )}
                </div>
              )}

              <div className="space-y-1">
                <label className="block uppercase text-base-content/70">Access Role</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-base-100 border border-base-content/30 text-base-content outline-none focus:border-primary text-xs cursor-pointer"
                >
                  <option value="admin" className="bg-[#0b1326] text-[#dae2fd]">Admin</option>
                  <option value="super_admin" className="bg-[#0b1326] text-[#dae2fd]">Super Admin</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  name="isActive"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                  className="w-4 h-4 accent-primary rounded-none"
                />
                <label htmlFor="isActive" className="text-xs text-base-content cursor-pointer uppercase">
                  Account Active & Enabled
                </label>
              </div>

              <div className="flex gap-2 pt-3 border-t border-base-content/10">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 py-2 border border-base-content/30 text-base-content hover:bg-base-200 uppercase tracking-wider text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-primary text-black font-bold uppercase tracking-wider text-xs hover:bg-primary/90"
                >
                  {editingAdmin ? 'Update Account' : 'Create Operator'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Force Logout Notice Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-base-100 border border-warning/50 p-6 text-center space-y-4">
            <div className="w-12 h-12 mx-auto border border-warning/40 bg-warning/10 flex items-center justify-center">
              <Timer className="w-6 h-6 text-warning" />
            </div>
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-base-content">
              Credentials Renewed
            </h3>
            <p className="text-xs font-mono text-base-content/70">
              Your own authorization credentials were modified. Session termination will occur for security protocol.
            </p>
            <div className="text-3xl font-black font-mono text-warning">
              {logoutTimer}s
            </div>
            <button
              onClick={handleForceLogout}
              className="w-full py-2 bg-warning text-black font-mono font-bold text-xs uppercase tracking-wider hover:bg-warning/90 flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" /> Terminate Now
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && adminToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-base-100 border border-error/50 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 border border-error/40 bg-error/10 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-error" />
              </div>
              <div>
                <h3 className="text-sm font-mono font-bold uppercase text-base-content">Revoke Operator</h3>
                <p className="text-xs font-mono text-base-content/60">Irreversible action</p>
              </div>
            </div>
            <p className="text-xs font-mono text-base-content/80">
              Are you sure you want to permanently delete account <span className="font-bold text-error">"{adminToDelete.username}"</span>?
            </p>
            <div className="flex gap-2 pt-2 border-t border-base-content/10">
              <button
                onClick={() => { setShowDeleteModal(false); setAdminToDelete(null); }}
                className="flex-1 py-2 border border-base-content/30 text-xs font-mono uppercase text-base-content hover:bg-base-200"
              >
                Abort
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-2 bg-error text-white text-xs font-mono font-bold uppercase hover:bg-error/90 flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" /> Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
