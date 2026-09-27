'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useRef } from 'react'
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  FileText, 
  Globe, 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  Eye, 
  Image as ImageIcon, 
  Upload, 
  ExternalLink,
  Sparkles,
  X,
  Compass,
  FileCheck,
  Trash2,
  FileUp,
  Loader2
} from 'lucide-react'
import { FaGithub, FaTwitter, FaLinkedin } from 'react-icons/fa'

export default function AdminContact() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingResume, setUploadingResume] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [message, setMessage] = useState('')
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    location: '',
    social: {
      linkedin: '',
      github: ''
    },
    resumeLink: '',
    homeImage: '',
    twitter: '',
    description: ''
  })
  const [showPreview, setShowPreview] = useState(false)
  const resumeInputRef = useRef(null)
  const imageInputRef = useRef(null)

  useEffect(() => {
    if (status === 'loading') return
    
    if (!session) {
      router.push('/admin/login')
      return
    }

    fetchContact()
  }, [session, status, router])

  useEffect(() => {
    const handleEscKey = (event) => {
      if (event.key === 'Escape' && showPreview) {
        setShowPreview(false)
      }
    }
    document.addEventListener('keydown', handleEscKey)
    return () => document.removeEventListener('keydown', handleEscKey)
  }, [showPreview])

  const fetchContact = async () => {
    try {
      const response = await fetch('/api/contact')
      const data = await response.json()
      
      setFormData({
        email: data.email || '',
        phone: data.phone || '',
        location: data.location || '',
        social: {
          linkedin: data.social?.linkedin || '',
          github: data.social?.github || ''
        },
        resumeLink: data.resumeLink || '',
        homeImage: data.homeImage || '',
        twitter: data.twitter || '',
        description: data.description || ''
      })
    } catch (error) {
      console.error('Error fetching contact:', error)
      setMessage('Error loading contact information')
    } finally {
      setLoading(false)
    }
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    const uploadData = new FormData()
    uploadData.append('file', file)

    try {
      setMessage('1/2 Uploading avatar image to cloud storage...')
      setUploadingImage(true)
      
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: uploadData,
      })

      if (response.ok) {
        const data = await response.json()
        const newImageUrl = data.url
        
        setFormData(prev => ({
          ...prev,
          homeImage: newImageUrl
        }))

        setMessage('2/2 Auto-saving avatar image to database...')

        // Auto-save immediately to database
        const saveRes = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: formData.email,
            phone: formData.phone,
            location: formData.location,
            social: {
              linkedin: formData.social?.linkedin || '',
              github: formData.social?.github || ''
            },
            resumeLink: formData.resumeLink,
            homeImage: newImageUrl,
            twitter: formData.twitter,
            description: formData.description
          })
        })

        if (saveRes.ok) {
          setMessage('✓ Avatar image uploaded and auto-saved to database!')
          try {
            await fetch('/api/contact', { cache: 'no-store', headers: { 'Cache-Control': 'no-cache' } })
          } catch {}
        } else {
          const errData = await saveRes.json()
          setMessage(`Uploaded to storage, but auto-save returned: ${errData.error || 'Check DB permissions'}`)
        }
      } else {
        const err = await response.json()
        setMessage(`Upload failed: ${err.error || 'Server error'}`)
      }
    } catch (error) {
      console.error('Error uploading:', error)
      setMessage('Error uploading image file')
    } finally {
      if (e.target) e.target.value = ''
      setUploadingImage(false)
      setTimeout(() => setMessage(''), 4500)
    }
  }

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    const uploadData = new FormData()
    uploadData.append('file', file)

    try {
      setMessage('1/2 Uploading resume PDF to cloud storage...')
      setUploadingResume(true)
      
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: uploadData,
      })

      if (response.ok) {
        const data = await response.json()
        const newResumeLink = data.url

        setFormData(prev => ({
          ...prev,
          resumeLink: newResumeLink
        }))

        setMessage('2/2 Auto-saving resume PDF to database...')

        // Auto-save immediately to database so it never rolls back!
        const saveRes = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: formData.email,
            phone: formData.phone,
            location: formData.location,
            social: {
              linkedin: formData.social?.linkedin || '',
              github: formData.social?.github || ''
            },
            resumeLink: newResumeLink,
            homeImage: formData.homeImage,
            twitter: formData.twitter,
            description: formData.description
          })
        })

        if (saveRes.ok) {
          setMessage('✓ Resume PDF uploaded and auto-saved to database!')
          try {
            await fetch('/api/contact', { cache: 'no-store', headers: { 'Cache-Control': 'no-cache' } })
          } catch {}
        } else {
          const errData = await saveRes.json()
          setMessage(`Uploaded to storage, but auto-save returned: ${errData.error || 'Check DB permissions'}`)
        }
      } else {
        const err = await response.json()
        setMessage(`Resume upload failed: ${err.error || 'Server error'}`)
      }
    } catch (error) {
      console.error('Error uploading resume:', error)
      setMessage('Error uploading resume PDF')
    } finally {
      if (e.target) e.target.value = ''
      setUploadingResume(false)
      setTimeout(() => setMessage(''), 4500)
    }
  }

  const handleClearResume = async () => {
    setFormData(prev => ({ ...prev, resumeLink: '' }))
    try {
      setMessage('Auto-saving resume removal...')
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          phone: formData.phone,
          location: formData.location,
          social: {
            linkedin: formData.social?.linkedin || '',
            github: formData.social?.github || ''
          },
          resumeLink: '',
          homeImage: formData.homeImage,
          twitter: formData.twitter,
          description: formData.description
        })
      })
      setMessage('✓ Resume cleared and auto-saved!')
      try {
        await fetch('/api/contact', { cache: 'no-store', headers: { 'Cache-Control': 'no-cache' } })
      } catch {}
    } catch {
      setMessage('Error clearing resume')
    } finally {
      setTimeout(() => setMessage(''), 3500)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    if (name === 'linkedin' || name === 'github') {
      setFormData(prev => ({
        ...prev,
        social: {
          ...prev.social,
          [name]: value
        }
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }))
    }
  }

  const handleSubmit = async (e) => {
    e?.preventDefault?.()
    setSaving(true)
    setMessage('')

    try {
      const submitData = {
        email: formData.email,
        phone: formData.phone,
        location: formData.location,
        social: {
          linkedin: formData.social.linkedin,
          github: formData.social.github
        },
        resumeLink: formData.resumeLink,
        homeImage: formData.homeImage,
        twitter: formData.twitter,
        description: formData.description
      }

      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(submitData)
      })

      if (response.ok) {
        setMessage('Contact & Media coordinates saved successfully!')
        try {
          await fetch('/api/contact', { 
            cache: 'no-store',
            headers: { 'Cache-Control': 'no-cache' }
          })
        } catch {
          // ignore cache flush errors
        }
        await fetchContact()
        setTimeout(() => setMessage(''), 3500)
      } else {
        const error = await response.json()
        setMessage(`Error: ${error.error || 'Failed to update'}`)
      }
    } catch (error) {
      console.error('Error saving contact:', error)
      setMessage('Error saving contact coordinates')
    } finally {
      setSaving(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent animate-spin"></div>
          <span className="text-xs uppercase tracking-widest text-base-content/60 font-mono">Loading Contact Profile...</span>
        </div>
      </div>
    )
  }

  if (!session) return null

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="relative overflow-hidden border border-base-content/20 bg-base-100 p-5 md:p-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10 pointer-events-none" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 bg-primary"></span>
              <span className="text-xs font-mono tracking-widest uppercase text-primary">Identity & Media Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-base-content flex items-center gap-2">
              <User className="w-7 h-7 text-primary" />
              Contact & Media
            </h1>
            <p className="text-xs sm:text-sm text-base-content/70">
              Manage your contact coordinates, profile picture, device resume PDF, and social profiles.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
            <button
              type="button"
              onClick={() => setShowPreview(true)}
              className="flex items-center gap-2 px-3 py-2 text-xs font-mono uppercase tracking-wider border border-base-content/30 bg-base-200/60 hover:bg-base-200 hover:border-primary text-base-content transition-colors"
            >
              <Eye className="w-4 h-4 text-secondary" />
              Preview HUD
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving || uploadingResume || uploadingImage}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-black font-mono font-bold text-xs uppercase tracking-wider hover:bg-primary/90 transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        {/* Status Toast Notification */}
        {message && (
          <div className={`mt-4 p-3 border text-xs font-mono flex items-center justify-between gap-2 animate-fade-in ${
            message.toLowerCase().includes('error') || message.toLowerCase().includes('fail')
              ? 'bg-error/10 border-error/40 text-error'
              : 'bg-primary/10 border-primary/40 text-primary'
          }`}>
            <div className="flex items-center gap-2">
              {message.toLowerCase().includes('error') || message.toLowerCase().includes('fail') ? (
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

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Hero & Identity Visual */}
        <div className="border border-base-content/20 bg-base-100 p-4 md:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-base-content/10">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-primary" />
              <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-base-content">
                01. Portfolio Hero Visual / Avatar
              </h2>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 border border-primary/40 bg-primary/10 text-primary uppercase">⚡ Auto-saved on upload</span>
          </div>

          <div className="flex flex-col md:flex-row gap-5 items-start">
            <div className="flex-1 w-full space-y-3">
              <label className="block text-xs font-mono uppercase tracking-wider text-base-content/70">
                Avatar Image Source
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  name="homeImage"
                  value={formData.homeImage || ''}
                  onChange={handleInputChange}
                  className="flex-1 px-3 py-2 text-xs sm:text-sm bg-base-200/50 border border-base-content/30 focus:border-primary focus:bg-base-100 outline-none text-base-content font-mono"
                  placeholder="https://... or upload from device"
                />
                <label className="cursor-pointer shrink-0 px-3.5 py-2 bg-primary/10 border border-primary/40 hover:bg-primary hover:text-black text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors text-primary">
                  {uploadingImage ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                  <input 
                    ref={imageInputRef}
                    type="file" 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploadingImage}
                  />
                </label>
              </div>
              <p className="text-[11px] text-base-content/50 font-mono">
                Square or portrait ratio recommended (min 600x600px). Upload stores the image directly to Supabase storage and auto-saves to your database.
              </p>
            </div>

            {formData.homeImage && (
              <div className="shrink-0 flex flex-col items-center gap-1.5 self-center sm:self-start">
                <div className="w-24 h-24 sm:w-28 sm:h-28 border border-base-content/30 bg-base-200 relative overflow-hidden group">
                  <img 
                    src={formData.homeImage} 
                    alt="Hero Preview" 
                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=Avatar+Error' }}
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-[10px] font-mono text-primary font-bold uppercase tracking-widest">Active</span>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-base-content/40 uppercase">Hero Avatar</span>
              </div>
            )}
          </div>
        </div>

        {/* Section 2: Resume / CV Document (Direct PDF Upload & Link) */}
        <div className="border border-base-content/20 bg-base-100 p-4 md:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-base-content/10">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-base-content">
                02. Resume / CV Document
              </h2>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 border border-primary/40 bg-primary/10 text-primary uppercase">⚡ Auto-saved on upload</span>
          </div>

          <div className="space-y-4">
            <div className="space-y-3">
              <label className="block text-xs font-mono uppercase tracking-wider text-base-content/70">
                Upload New Resume PDF from Device
              </label>

              <div className="flex flex-col sm:flex-row gap-2">
                <label className="cursor-pointer flex items-center justify-center gap-2 px-5 py-3 bg-primary text-black font-mono font-bold text-xs uppercase tracking-wider hover:bg-primary/90 transition-all shrink-0">
                  {uploadingResume ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <FileUp className="w-4 h-4" />
                  )}
                  <span>{uploadingResume ? 'Uploading & Saving...' : 'Choose PDF from Device'}</span>
                  <input 
                    ref={resumeInputRef}
                    type="file" 
                    className="hidden" 
                    accept=".pdf,application/pdf"
                    onChange={handleResumeUpload}
                    disabled={uploadingResume}
                  />
                </label>

                <div className="flex-1 flex gap-2">
                  <input
                    type="url"
                    name="resumeLink"
                    value={formData.resumeLink || ''}
                    onChange={handleInputChange}
                    className="flex-1 px-3 py-2 text-xs sm:text-sm bg-base-200/50 border border-base-content/30 focus:border-primary focus:bg-base-100 outline-none text-base-content font-mono"
                    placeholder="Or paste external URL (e.g. Google Drive / custom URL)"
                  />
                  {formData.resumeLink && (
                    <button
                      type="button"
                      onClick={handleClearResume}
                      title="Clear resume link"
                      className="px-3 py-2 border border-base-content/30 bg-base-200 hover:bg-error/20 hover:text-error text-base-content/60 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Active Resume Status Card */}
            {formData.resumeLink ? (
              <div className="p-3.5 border border-primary/40 bg-primary/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 border border-primary/50 bg-primary/10 flex items-center justify-center shrink-0">
                    <FileCheck className="w-5 h-5 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-base-content uppercase truncate">
                        Active Resume Configured
                      </span>
                      <span className="px-1.5 py-0.2 text-[9px] bg-primary text-black font-bold uppercase">
                        LIVE
                      </span>
                    </div>
                    <p className="text-[11px] text-base-content/60 truncate max-w-md">
                      {formData.resumeLink}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                  <a
                    href={formData.resumeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono uppercase font-bold border border-primary text-primary hover:bg-primary hover:text-black transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    View PDF
                  </a>
                  <button
                    type="button"
                    onClick={() => resumeInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono uppercase border border-base-content/30 text-base-content hover:bg-base-200 transition-colors"
                  >
                    Replace
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-3.5 border border-dashed border-base-content/20 bg-base-200/20 text-xs font-mono text-base-content/50 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-warning shrink-0" />
                <span>No resume PDF uploaded yet. Click "Choose PDF from Device" above to upload your resume.</span>
              </div>
            )}
          </div>
        </div>

        {/* Section 3: Core Transmission Coordinates */}
        <div className="border border-base-content/20 bg-base-100 p-4 md:p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-base-content/10">
            <Mail className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-base-content">
              03. Communication Coordinates
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-base-content/80">
                <Mail className="w-3.5 h-3.5 text-primary" />
                Primary Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-3 py-2 text-sm bg-base-200/50 border border-base-content/30 focus:border-primary focus:bg-base-100 outline-none text-base-content font-mono"
                placeholder="gaurav@example.com"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-base-content/80">
                <Phone className="w-3.5 h-3.5 text-secondary" />
                Contact Phone
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className="w-full px-3 py-2 text-sm bg-base-200/50 border border-base-content/30 focus:border-primary focus:bg-base-100 outline-none text-base-content font-mono"
                placeholder="+91 98765 43210"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-base-content/80">
                <MapPin className="w-3.5 h-3.5 text-primary" />
                Physical Location / Base
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                className="w-full px-3 py-2 text-sm bg-base-200/50 border border-base-content/30 focus:border-primary focus:bg-base-100 outline-none text-base-content font-mono"
                placeholder="Bengaluru, India or Remote / Global"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Social & Portfolio Links */}
        <div className="border border-base-content/20 bg-base-100 p-4 md:p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-base-content/10">
            <Globe className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-base-content">
              04. Social Presence & Public Profiles
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-base-content/80">
                <FaLinkedin className="w-3.5 h-3.5 text-blue-500" />
                LinkedIn URL
              </label>
              <input
                type="url"
                name="linkedin"
                value={formData.social.linkedin}
                onChange={handleInputChange}
                className="w-full px-3 py-2 text-sm bg-base-200/50 border border-base-content/30 focus:border-primary focus:bg-base-100 outline-none text-base-content font-mono"
                placeholder="https://linkedin.com/in/gauravkumar"
              />
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-base-content/80">
                <FaGithub className="w-3.5 h-3.5 text-base-content" />
                GitHub URL
              </label>
              <input
                type="url"
                name="github"
                value={formData.social.github}
                onChange={handleInputChange}
                className="w-full px-3 py-2 text-sm bg-base-200/50 border border-base-content/30 focus:border-primary focus:bg-base-100 outline-none text-base-content font-mono"
                placeholder="https://github.com/gauravbhindwar"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-base-content/80">
                <FaTwitter className="w-3.5 h-3.5 text-sky-400" />
                Twitter / X URL
              </label>
              <input
                type="url"
                name="twitter"
                value={formData.twitter}
                onChange={handleInputChange}
                className="w-full px-3 py-2 text-sm bg-base-200/50 border border-base-content/30 focus:border-primary focus:bg-base-100 outline-none text-base-content font-mono"
                placeholder="https://x.com/gaurav"
              />
            </div>
          </div>
        </div>

        {/* Section 5: Bio / Manifesto */}
        <div className="border border-base-content/20 bg-base-100 p-4 md:p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-base-content/10">
            <Sparkles className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-base-content">
              05. Bio & Philosophy Manifesto
            </h2>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono uppercase tracking-wider text-base-content/70">
              Personal Bio / Headline Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-3 py-2.5 text-sm bg-base-200/50 border border-base-content/30 focus:border-primary focus:bg-base-100 outline-none text-base-content font-mono resize-y"
              placeholder="High-performance backend & AI engineer building scalable architectures..."
            />
            <p className="text-[11px] text-base-content/50 font-mono">
              Displayed on your portfolio intro header and contact section.
            </p>
          </div>
        </div>


      </form>

      {/* Modern Cyber Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-xl bg-base-100 border border-base-content/30 shadow-2xl overflow-hidden my-auto animate-scale-up">
            <div className="flex items-center justify-between p-4 border-b border-base-content/20 bg-base-200/60">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-primary" />
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-base-content">
                  Live Terminal Preview
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="p-1 hover:bg-base-300 text-base-content/70 hover:text-base-content"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 md:p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              {/* Preview Hero Card */}
              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 border border-base-content/20 bg-base-200/30">
                {formData.homeImage && (
                  <img
                    src={formData.homeImage}
                    alt="Preview"
                    className="w-20 h-20 object-cover border border-primary/40 shrink-0"
                    onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=Avatar' }}
                  />
                )}
                <div className="space-y-1 text-center sm:text-left">
                  <div className="text-xs font-mono uppercase text-primary tracking-widest">Architect / Engineer</div>
                  <h4 className="text-base font-bold text-base-content">Contact Card</h4>
                  <p className="text-xs text-base-content/70 font-mono">
                    {formData.location || 'Location Unspecified'}
                  </p>
                </div>
              </div>

              {/* Coordinates List */}
              <div className="space-y-2 border border-base-content/20 p-4 font-mono text-xs">
                <div className="flex items-center justify-between py-1.5 border-b border-base-content/10">
                  <span className="text-base-content/60 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-primary" /> EMAIL:
                  </span>
                  <span className="text-base-content font-bold">{formData.email || 'None'}</span>
                </div>
                {formData.phone && (
                  <div className="flex items-center justify-between py-1.5 border-b border-base-content/10">
                    <span className="text-base-content/60 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-secondary" /> PHONE:
                    </span>
                    <span className="text-base-content">{formData.phone}</span>
                  </div>
                )}
                {formData.location && (
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-base-content/60 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-primary" /> BASE:
                    </span>
                    <span className="text-base-content">{formData.location}</span>
                  </div>
                )}
              </div>

              {/* Bio snippet */}
              {formData.description && (
                <div className="p-3 bg-base-200/40 border-l-2 border-primary text-xs text-base-content/80 leading-relaxed font-mono">
                  {formData.description}
                </div>
              )}

              {/* Social badges */}
              <div className="flex flex-wrap gap-2 pt-2">
                {formData.social?.linkedin && (
                  <a
                    href={formData.social.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border border-blue-500/40 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20"
                  >
                    <FaLinkedin className="w-3 h-3" /> LinkedIn <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {formData.social?.github && (
                  <a
                    href={formData.social.github}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border border-base-content/40 bg-base-200 text-base-content hover:bg-base-300"
                  >
                    <FaGithub className="w-3 h-3" /> GitHub <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {formData.twitter && (
                  <a
                    href={formData.twitter}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border border-sky-400/40 bg-sky-400/10 text-sky-400 hover:bg-sky-400/20"
                  >
                    <FaTwitter className="w-3 h-3" /> Twitter <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {formData.resumeLink && (
                  <a
                    href={formData.resumeLink}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border border-primary/40 bg-primary/10 text-primary hover:bg-primary/20"
                  >
                    <FileText className="w-3 h-3" /> Resume PDF <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>

            <div className="p-3 border-t border-base-content/20 bg-base-200/60 flex justify-end">
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="px-4 py-1.5 text-xs font-mono uppercase tracking-wider bg-base-300 hover:bg-base-content hover:text-base-100 transition-colors text-base-content"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
