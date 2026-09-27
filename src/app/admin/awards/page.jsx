'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter, 
  Trophy, 
  Calendar, 
  Building, 
  Star, 
  Medal, 
  Award, 
  Save, 
  X, 
  Crown, 
  Gift, 
  Tag, 
  Upload, 
  AlertCircle,
  ExternalLink
} from 'lucide-react'
import { useSession } from 'next-auth/react'

const AwardsAdmin = () => {
  const { data: session } = useSession()
  const [awards, setAwards] = useState([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAward, setEditingAward] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [levelFilter, setLevelFilter] = useState('all')
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    awardedBy: '',
    date: '',
    category: 'Academic',
    level: 'Institutional',
    image: '',
    certificateUrl: '',
    link: '',
    position: '',
    prizeValue: '',
    criteria: '',
    tags: [],
    order: 0,
    isFeatured: false
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [formError, setFormError] = useState('')

  const categories = ['Academic', 'Professional', 'Technical', 'Leadership', 'Innovation', 'Community Service', 'Competition', 'Recognition', 'Other']
  const levels = ['International', 'National', 'Regional', 'State', 'Local', 'Institutional']

  const filteredAwards = awards.filter(award => {
    const matchesSearch = award.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         award.awardedBy?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         award.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === 'all' || award.category === categoryFilter
    const matchesLevel = levelFilter === 'all' || award.level === levelFilter
    return matchesSearch && matchesCategory && matchesLevel
  })

  const fetchAwards = async () => {
    try {
      const response = await fetch('/api/awards')
      if (response.ok) {
        const data = await response.json()
        setAwards(Array.isArray(data) ? data : (data.awards || []))
      }
    } catch (error) {
      console.error('Error fetching awards:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAwards()
  }, [])

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    const uploadData = new FormData()
    uploadData.append('file', file)

    try {
      setUploadingImage(true)
      setFormError('')
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: uploadData,
      })

      if (response.ok) {
        const data = await response.json()
        setFormData(prev => ({ ...prev, image: data.url }))
      } else {
        setFormError('Failed to upload image')
      }
    } catch (error) {
      console.error('Error uploading image:', error)
      setFormError('Error uploading image')
    } finally {
      setUploadingImage(false)
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      awardedBy: '',
      date: '',
      category: 'Academic',
      level: 'Institutional',
      image: '',
      certificateUrl: '',
      link: '',
      position: '',
      prizeValue: '',
      criteria: '',
      tags: [],
      order: 0,
      isFeatured: false
    })
    setEditingAward(null)
    setFormError('')
  }

  const handleEdit = (award) => {
    setEditingAward(award)
    setFormData({
      ...award,
      date: award.date ? new Date(award.date).toISOString().split('T')[0] : '',
      tags: award.tags || []
    })
    setIsModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isSubmitting) return

    setIsSubmitting(true)
    setFormError('')

    try {
      const url = editingAward 
        ? `/api/awards/${editingAward._id}`
        : '/api/awards'
      
      const method = editingAward ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        await fetchAwards()
        setIsModalOpen(false)
        resetForm()
      } else {
        const data = await response.json()
        setFormError(data.error || 'Failed to save award')
      }
    } catch (error) {
      console.error('Error saving award:', error)
      setFormError('Error saving award')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this award?')) return

    try {
      const response = await fetch(`/api/awards/${id}`, {
        method: 'DELETE',
      })
      
      if (response.ok) {
        await fetchAwards()
      }
    } catch (error) {
      console.error('Error deleting award:', error)
    }
  }

  const handleArrayFieldChange = (field, index, value) => {
    const newArray = [...formData[field]]
    newArray[index] = value
    setFormData({ ...formData, [field]: newArray })
  }

  const addArrayField = (field) => {
    setFormData({ ...formData, [field]: [...formData[field], ''] })
  }

  const removeArrayField = (field, index) => {
    const newArray = formData[field].filter((_, i) => i !== index)
    setFormData({ ...formData, [field]: newArray })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-none animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 font-sans text-base-content">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-5 bg-base-100 border-2 border-base-content shadow-[3px_3px_0_0_currentColor]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-primary font-mono text-xs font-black tracking-widest uppercase">[HONORS]</span>
            <span className="text-base-content/40 font-mono text-xs">//</span>
            <span className="text-base-content/60 font-mono text-xs uppercase">DISTINCTIONS</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-mono font-black uppercase tracking-wider text-base-content mt-0.5">
            AWARDS_MANAGER
          </h1>
        </div>
        
        <button
          onClick={() => {
            resetForm()
            setIsModalOpen(true)
          }}
          className="bg-primary text-primary-content border-2 border-base-content px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-[2px_2px_0_0_currentColor] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none hover:brightness-110 transition-all shrink-0 self-stretch sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>ADD_AWARD</span>
        </button>
      </div>

      {/* 2x2 on Mobile, 4-col on Desktop Metric Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {[
          { label: 'Total Awards', value: awards.length, icon: Trophy, color: 'text-primary' },
          { label: 'Featured', value: awards.filter(a => a.isFeatured).length, icon: Star, color: 'text-yellow-400' },
          { label: 'National/Intl', value: awards.filter(a => a.level === 'National' || a.level === 'International').length, icon: Crown, color: 'text-amber-400' },
          { label: 'Active Filter', value: filteredAwards.length, icon: Filter, color: 'text-blue-400' },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <div 
              key={stat.label}
              className="p-3 sm:p-4 bg-base-100 border-2 border-base-content shadow-[2px_2px_0_0_currentColor] flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono font-bold uppercase text-base-content/60 truncate">
                  {stat.label}
                </span>
                <Icon className={`w-4 h-4 ${stat.color} shrink-0`} />
              </div>
              <div className="text-2xl sm:text-3xl font-mono font-black text-base-content">
                {String(stat.value).padStart(2, '0')}
              </div>
            </div>
          )
        })}
      </div>

      {/* Search and Filter Controls */}
      <div className="bg-base-100 p-3 sm:p-4 border-2 border-base-content shadow-[2px_2px_0_0_currentColor] flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40 w-4 h-4" />
          <input
            type="text"
            placeholder="Search awards, organization..."
            className="w-full pl-9 pr-3 py-2 bg-base-200/50 border border-base-content/50 font-mono text-xs text-base-content placeholder-base-content/40 focus:outline-none focus:border-primary transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <select
            className="flex-1 sm:flex-initial px-3 py-2 bg-base-100 border border-base-content/50 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all cursor-pointer"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all" className="bg-[#0b1326] text-[#dae2fd]">ALL_CATEGORIES</option>
            {categories.map(category => (
              <option key={category} value={category} className="bg-[#0b1326] text-[#dae2fd]">{category.toUpperCase()}</option>
            ))}
          </select>
          <select
            className="flex-1 sm:flex-initial px-3 py-2 bg-base-100 border border-base-content/50 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all cursor-pointer"
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
          >
            <option value="all" className="bg-[#0b1326] text-[#dae2fd]">ALL_LEVELS</option>
            {levels.map(level => (
              <option key={level} value={level} className="bg-[#0b1326] text-[#dae2fd]">{level.toUpperCase()}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Awards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {filteredAwards.length > 0 ? (
          filteredAwards.map((award) => (
            <div
              key={award._id}
              className="bg-base-100 border-2 border-base-content shadow-[3px_3px_0_0_currentColor] hover:border-primary/80 transition-all p-3.5 sm:p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap mb-1">
                      <h2 className="font-mono text-sm font-bold text-base-content uppercase truncate">
                        {award.title}
                      </h2>
                      {award.isFeatured && (
                        <span className="px-1.5 py-0.5 bg-yellow-500/10 border border-yellow-500/40 text-yellow-400 font-mono text-[9px] uppercase flex items-center gap-0.5">
                          <Star className="w-2.5 h-2.5 fill-current" />
                          FEATURED
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono text-primary font-bold truncate">
                      {award.awardedBy}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleEdit(award)}
                      className="p-1.5 bg-base-200 border border-base-content/40 hover:bg-primary hover:text-base-100 transition-colors"
                    >
                      <Edit className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleDelete(award._id)}
                      className="p-1.5 bg-error/10 border border-error/40 text-error hover:bg-error hover:text-base-100 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 mb-2 flex-wrap">
                  <span className="px-2 py-0.5 bg-base-200 border border-base-content/30 text-[10px] font-mono text-base-content/80 uppercase">
                    {award.category}
                  </span>
                  <span className="px-2 py-0.5 bg-primary/10 border border-primary/30 text-[10px] font-mono text-primary uppercase">
                    {award.level}
                  </span>
                  {award.position && (
                    <span className="text-[10px] font-mono text-base-content/70">
                      • {award.position}
                    </span>
                  )}
                </div>

                {award.description && (
                  <p className="text-xs text-base-content/80 line-clamp-2 mb-2 font-sans">
                    {award.description}
                  </p>
                )}

                {award.prizeValue && (
                  <div className="text-[10px] font-mono text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 mb-2 inline-block">
                    PRIZE: {award.prizeValue}
                  </div>
                )}
              </div>

              {award.link && (
                <div className="pt-2 border-t border-base-content/20 mt-2">
                  <a
                    href={award.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-secondary hover:underline uppercase"
                  >
                    <span>VIEW_RECORD</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="col-span-full py-12 text-center text-base-content/40 bg-base-100 border border-dashed border-base-content/30">
            <Trophy className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="font-mono text-xs uppercase">NO_AWARDS_FOUND</p>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-2 sm:p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-base-100 border-2 border-base-content w-full max-w-xl max-h-[92vh] sm:max-h-[88vh] shadow-[8px_8px_0_0_currentColor] flex flex-col overflow-hidden"
            >
              <div className="bg-base-200 px-4 py-3 sm:px-5 sm:py-3.5 flex items-center justify-between border-b-2 border-base-content shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-primary/20 border border-primary flex items-center justify-center text-primary">
                    <Trophy className="w-3.5 h-3.5" />
                  </div>
                  <h3 className="font-mono text-xs sm:text-sm font-black uppercase tracking-wider text-base-content">
                    {editingAward ? 'EDIT_AWARD_RECORD' : 'CREATE_AWARD_RECORD'}
                  </h3>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-1.5 border border-base-content/40 bg-base-100 hover:bg-base-content hover:text-base-100 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                <form id="awardForm" onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-mono font-bold text-base-content/80 uppercase">TITLE *</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                      placeholder="e.g. Best Innovation Award"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">AWARDED_BY *</label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                        value={formData.awardedBy}
                        onChange={(e) => setFormData({ ...formData, awardedBy: e.target.value })}
                        required
                        placeholder="e.g. Ministry of Electronics & IT"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">DATE *</label>
                      <input
                        type="date"
                        className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">CATEGORY</label>
                      <select
                        className="w-full px-3 py-2 bg-base-100 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all cursor-pointer"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      >
                        {categories.map(category => (
                          <option key={category} value={category} className="bg-[#0b1326] text-[#dae2fd]">{category}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">LEVEL</label>
                      <select
                        className="w-full px-3 py-2 bg-base-100 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all cursor-pointer"
                        value={formData.level}
                        onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                      >
                        {levels.map(level => (
                          <option key={level} value={level} className="bg-[#0b1326] text-[#dae2fd]">{level}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">POSITION / RANK</label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                        value={formData.position}
                        onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                        placeholder="e.g. 1st Place / Winner"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">PRIZE_VALUE</label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                        value={formData.prizeValue}
                        onChange={(e) => setFormData({ ...formData, prizeValue: e.target.value })}
                        placeholder="e.g. Gold Medal / Cash Prize"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-mono font-bold text-base-content/80 uppercase">DESCRIPTION</label>
                    <textarea
                      className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all resize-y"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={2}
                      placeholder="Details of the honor..."
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-mono font-bold text-base-content/80 uppercase">REFERENCE_LINK</label>
                    <input
                      type="url"
                      className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                      value={formData.link}
                      onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="isAwardFeatured"
                      className="w-3.5 h-3.5 accent-primary cursor-pointer"
                      checked={formData.isFeatured}
                      onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    />
                    <label htmlFor="isAwardFeatured" className="text-xs font-mono font-bold text-base-content/80 uppercase cursor-pointer flex items-center gap-1.5">
                      <Star className="w-3 h-3 text-yellow-400" />
                      FEATURED_AWARD
                    </label>
                  </div>
                </form>
              </div>

              <div className="p-3 sm:p-4 border-t-2 border-base-content bg-base-200 shrink-0 flex items-center justify-between gap-3">
                {formError ? (
                  <p className="text-error text-xs font-mono font-bold flex items-center gap-1 truncate">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />{formError}
                  </p>
                ) : <span />}
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false)
                      resetForm()
                    }}
                    className="px-4 py-2 border border-base-content/40 font-mono text-xs font-bold uppercase hover:bg-base-300 transition-colors"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    form="awardForm"
                    disabled={isSubmitting}
                    className="bg-primary text-primary-content border-2 border-base-content px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-[2px_2px_0_0_currentColor] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none hover:brightness-110 transition-all disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? 'SAVING...' : 'SAVE_AWARD'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default AwardsAdmin