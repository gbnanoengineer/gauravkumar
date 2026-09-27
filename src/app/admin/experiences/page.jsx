'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Building, 
  Calendar, 
  MapPin, 
  Briefcase, 
  Save, 
  X, 
  Search, 
  Filter, 
  Clock, 
  Upload, 
  AlertCircle, 
  Globe, 
  Check, 
  ChevronRight,
  Terminal,
  Sparkles
} from 'lucide-react';
import { useSession } from 'next-auth/react';

const ExperiencesAdmin = () => {
  const { data: session } = useSession();
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [editingExperience, setEditingExperience] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [formError, setFormError] = useState('');
  const [techInput, setTechInput] = useState('');

  const [formData, setFormData] = useState({
    company: '',
    position: '',
    location: '',
    startDate: '',
    endDate: '',
    isCurrentPosition: false,
    description: '',
    responsibilities: [],
    technologies: [],
    companyLogo: '',
    companyWebsite: '',
    employmentType: 'Full-time',
    order: 0
  });

  const filteredExperiences = experiences.filter(exp => {
    const matchesSearch = exp.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         exp.position?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         exp.location?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterType === 'all' || 
                         (filterType === 'current' && exp.isCurrentPosition) ||
                         (filterType === 'past' && !exp.isCurrentPosition) ||
                         (filterType === exp.employmentType?.toLowerCase());
    
    return matchesSearch && matchesFilter;
  });

  const fetchExperiences = async () => {
    try {
      const response = await fetch('/api/experiences');
      if (response.ok) {
        const data = await response.json();
        setExperiences(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching experiences:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperiences();
  }, []);

  const resetForm = () => {
    setFormData({
      company: '',
      position: '',
      location: '',
      startDate: '',
      endDate: '',
      isCurrentPosition: false,
      description: '',
      responsibilities: [],
      technologies: [],
      companyLogo: '',
      companyWebsite: '',
      employmentType: 'Full-time',
      order: 0
    });
    setEditingExperience(null);
    setFormError('');
    setTechInput('');
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('file', file);

    try {
      setUploadingLogo(true);
      setFormError('');
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: uploadData,
      });

      if (response.ok) {
        const data = await response.json();
        setFormData(prev => ({ ...prev, companyLogo: data.url }));
      } else {
        setFormError('Failed to upload logo');
      }
    } catch (error) {
      console.error('Error uploading logo:', error);
      setFormError('Error uploading logo');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setFormError('');
    try {
      const url = editingExperience
        ? `/api/experiences/${editingExperience._id}`
        : '/api/experiences';

      const method = editingExperience ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchExperiences();
        setIsModalOpen(false);
        resetForm();
      } else {
        const errorBody = await response.json().catch(() => ({}));
        setFormError(errorBody.error || 'Failed to save experience');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      setFormError('Error saving experience');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClick = (id) => {
    setItemToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;

    setDeletingId(itemToDelete);
    try {
      const response = await fetch(`/api/experiences/${itemToDelete}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        await fetchExperiences();
        setIsDeleteModalOpen(false);
        setItemToDelete(null);
      }
    } catch (error) {
      console.error('Error deleting experience:', error);
    } finally {
      setDeletingId(null);
    }
  };

  const handleArrayFieldChange = (field, index, value) => {
    const newArray = [...formData[field]];
    newArray[index] = value;
    setFormData({ ...formData, [field]: newArray });
  };

  const addArrayField = (field) => {
    setFormData({ ...formData, [field]: [...formData[field], ''] });
  };

  const removeArrayField = (field, index) => {
    const newArray = formData[field].filter((_, i) => i !== index);
    setFormData({ ...formData, [field]: newArray });
  };

  const addTechTag = (tag) => {
    const trimmed = tag.trim();
    if (trimmed && !formData.technologies.includes(trimmed)) {
      setFormData(prev => ({
        ...prev,
        technologies: [...prev.technologies, trimmed]
      }));
      setTechInput('');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-none animate-spin"></div>
          <span className="font-mono text-xs text-primary font-bold uppercase tracking-widest">LOADING_RECORDS...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-5 bg-base-100 border-2 border-base-content shadow-[3px_3px_0_0_currentColor]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-primary font-mono text-xs font-black tracking-widest uppercase">[RECORDS]</span>
            <span className="text-base-content/40 font-mono text-xs">//</span>
            <span className="text-base-content/60 font-mono text-xs uppercase">WORK_HISTORY</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-mono font-black uppercase tracking-wider text-base-content mt-0.5">
            EXPERIENCE_MANAGER
          </h1>
        </div>
        
        <button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="bg-primary text-primary-content border-2 border-base-content px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-[2px_2px_0_0_currentColor] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none hover:brightness-110 transition-all shrink-0 self-stretch sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>ADD_EXPERIENCE</span>
        </button>
      </div>

      {/* 2x2 on Mobile, 4-col on Desktop Metric Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {[
          { label: 'Total Roles', value: experiences.length, icon: Briefcase, color: 'text-blue-400' },
          { label: 'Active Role', value: experiences.filter(e => e.isCurrentPosition).length, icon: Clock, color: 'text-emerald-400' },
          { label: 'Companies', value: new Set(experiences.map(e => e.company)).size, icon: Building, color: 'text-purple-400' },
          { label: 'Total Tech', value: new Set(experiences.flatMap(e => e.technologies || [])).size, icon: Terminal, color: 'text-amber-400' }
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div 
              key={stat.label}
              className="p-3 sm:p-4 bg-base-100 border-2 border-base-content shadow-[2px_2px_0_0_currentColor] flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono font-bold uppercase text-base-content/60">
                  {stat.label}
                </span>
                <Icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <div className="text-2xl sm:text-3xl font-mono font-black text-base-content">
                {String(stat.value).padStart(2, '0')}
              </div>
            </div>
          );
        })}
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-base-100 p-3 sm:p-4 border-2 border-base-content shadow-[2px_2px_0_0_currentColor] flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-base-content/50" />
          <input 
            type="text" 
            placeholder="Search roles, companies, tech..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-base-200/50 border border-base-content/50 font-mono text-xs text-base-content placeholder-base-content/40 focus:outline-none focus:border-primary transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-base-content/50 shrink-0" />
          <select 
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 bg-base-100 border border-base-content/50 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all cursor-pointer"
          >
            <option value="all" className="bg-[#0b1326] text-[#dae2fd]">ALL_ROLES</option>
            <option value="current" className="bg-[#0b1326] text-[#dae2fd]">CURRENT_ONLY</option>
            <option value="past" className="bg-[#0b1326] text-[#dae2fd]">PAST_ROLES</option>
            <option value="full-time" className="bg-[#0b1326] text-[#dae2fd]">FULL_TIME</option>
          </select>
        </div>
      </div>

      {/* Experiences List */}
      <div className="space-y-3 sm:space-y-4">
        {filteredExperiences.length > 0 ? (
          filteredExperiences.map((experience) => (
            <div
              key={experience._id}
              className="bg-base-100 border-2 border-base-content shadow-[3px_3px_0_0_currentColor] p-3.5 sm:p-5 hover:border-primary/80 transition-all duration-150"
            >
              {/* Card Header: Position, Company, Action Buttons */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h2 className="text-base sm:text-lg font-mono font-black text-base-content uppercase tracking-tight">
                      {experience.position}
                    </h2>
                    {experience.isCurrentPosition && (
                      <span className="px-2 py-0.5 bg-primary/20 border border-primary text-primary font-mono font-bold text-[10px] uppercase tracking-wider flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-primary rounded-full animate-ping"></span>
                        CURRENT
                      </span>
                    )}
                    <span className="px-1.5 py-0.5 bg-base-200 text-base-content/70 font-mono text-[10px] uppercase border border-base-content/40">
                      {experience.employmentType}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-mono text-base-content/70 flex-wrap">
                    <span className="text-primary font-bold">{experience.company}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-base-content/40" />
                      {experience.location}
                    </span>
                  </div>
                </div>

                {/* Edit & Delete Action Buttons */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => {
                      setEditingExperience(experience);
                      setFormData({
                        company: experience.company || '',
                        position: experience.position || '',
                        location: experience.location || '',
                        startDate: experience.startDate ? experience.startDate.split('T')[0] : '',
                        endDate: experience.endDate ? experience.endDate.split('T')[0] : '',
                        isCurrentPosition: experience.isCurrentPosition || false,
                        description: experience.description || '',
                        responsibilities: experience.responsibilities || [],
                        technologies: experience.technologies || [],
                        companyLogo: experience.companyLogo || '',
                        companyWebsite: experience.companyWebsite || '',
                        employmentType: experience.employmentType || 'Full-time',
                        order: experience.order || 0
                      });
                      setIsModalOpen(true);
                    }}
                    className="p-2 bg-base-200 border border-base-content hover:bg-primary hover:text-base-100 hover:border-primary shadow-[1px_1px_0_0_currentColor] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
                    title="Edit record"
                  >
                    <Edit className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteClick(experience._id)}
                    className="p-2 bg-error/20 border border-error text-error hover:bg-error hover:text-base-100 shadow-[1px_1px_0_0_currentColor] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
                    title="Delete record"
                  >
                    <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>
              </div>

              {/* Dates Bar */}
              <div className="inline-flex items-center gap-2 text-[11px] font-mono text-base-content/60 px-2 py-1 bg-base-200/60 border border-base-content/30 mb-3">
                <Calendar className="w-3 h-3 text-base-content/40" />
                <span>
                  {new Date(experience.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                  {' → '}
                  {experience.isCurrentPosition ? 'Present' : new Date(experience.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                </span>
              </div>

              {/* Description */}
              {experience.description && (
                <p className="text-xs sm:text-sm text-base-content/80 leading-relaxed mb-3 font-sans">
                  {experience.description}
                </p>
              )}

              {/* Technologies Badges */}
              {experience.technologies?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-base-content/20">
                  {experience.technologies.map((tech, i) => (
                    <span 
                      key={i} 
                      className="px-2 py-0.5 text-[10px] sm:text-xs font-mono font-bold uppercase tracking-wider bg-base-200 border border-base-content/40 text-base-content/90"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="p-8 text-center bg-base-100 border-2 border-dashed border-base-content/40">
            <Briefcase className="w-8 h-8 text-base-content/30 mx-auto mb-2" />
            <p className="font-mono text-xs uppercase text-base-content/60">NO_EXPERIENCE_RECORDS_FOUND</p>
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
              className="bg-base-100 border-2 border-base-content w-full max-w-2xl max-h-[92vh] sm:max-h-[88vh] shadow-[8px_8px_0_0_currentColor] flex flex-col overflow-hidden"
            >
              {/* Modal Header */}
              <div className="px-4 py-3 sm:px-5 sm:py-3.5 bg-base-200 border-b-2 border-base-content flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-primary/20 border border-primary flex items-center justify-center text-primary">
                    <Briefcase className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-mono text-xs sm:text-sm font-black uppercase tracking-wider text-base-content">
                      {editingExperience ? 'EDIT_EXPERIENCE_RECORD' : 'CREATE_EXPERIENCE_RECORD'}
                    </h3>
                  </div>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)} 
                  className="p-1.5 border border-base-content/40 bg-base-100 hover:bg-base-content hover:text-base-100 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Form Scrollable Area */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                <form id="experienceForm" onSubmit={handleSubmit} className="space-y-4">
                  
                  {/* Position & Company */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">POSITION_TITLE *</label>
                      <input
                        type="text"
                        required
                        value={formData.position}
                        onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                        className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary focus:shadow-[2px_2px_0_0_var(--color-primary)] transition-all"
                        placeholder="e.g. Full-Stack Engineer"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">COMPANY_NAME *</label>
                      <input
                        type="text"
                        required
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary focus:shadow-[2px_2px_0_0_var(--color-primary)] transition-all"
                        placeholder="e.g. Acme Corp"
                      />
                    </div>
                  </div>

                  {/* Location & Employment Type */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">LOCATION *</label>
                      <input
                        type="text"
                        required
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary focus:shadow-[2px_2px_0_0_var(--color-primary)] transition-all"
                        placeholder="e.g. Remote / Jaipur, India"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">EMPLOYMENT_TYPE</label>
                      <select
                        value={formData.employmentType}
                        onChange={(e) => setFormData({ ...formData, employmentType: e.target.value })}
                        className="w-full px-3 py-2 bg-base-100 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all cursor-pointer"
                      >
                        <option value="Full-time" className="bg-[#0b1326] text-[#dae2fd]">Full-time</option>
                        <option value="Part-time" className="bg-[#0b1326] text-[#dae2fd]">Part-time</option>
                        <option value="Contract" className="bg-[#0b1326] text-[#dae2fd]">Contract</option>
                        <option value="Internship" className="bg-[#0b1326] text-[#dae2fd]">Internship</option>
                        <option value="Freelance" className="bg-[#0b1326] text-[#dae2fd]">Freelance</option>
                      </select>
                    </div>
                  </div>

                  {/* Dates */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">START_DATE *</label>
                      <input
                        type="date"
                        required
                        value={formData.startDate}
                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                        className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">END_DATE</label>
                      <input
                        type="date"
                        disabled={formData.isCurrentPosition}
                        value={formData.endDate}
                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                        className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all disabled:opacity-40"
                      />
                      <div className="flex items-center gap-2 pt-1">
                        <input 
                          type="checkbox" 
                          id="currentPos" 
                          checked={formData.isCurrentPosition}
                          onChange={(e) => setFormData({ 
                            ...formData, 
                            isCurrentPosition: e.target.checked,
                            endDate: e.target.checked ? '' : formData.endDate
                          })}
                          className="w-3.5 h-3.5 accent-primary cursor-pointer"
                        />
                        <label htmlFor="currentPos" className="text-xs font-mono text-base-content/80 cursor-pointer">
                          CURRENTLY_WORKING_HERE
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="space-y-1">
                    <label className="text-xs font-mono font-bold text-base-content/80 uppercase">DESCRIPTION *</label>
                    <textarea
                      required
                      rows={3}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary focus:shadow-[2px_2px_0_0_var(--color-primary)] transition-all resize-y"
                      placeholder="High-level impact and summary..."
                    />
                  </div>

                  {/* Responsibilities */}
                  <div className="space-y-2">
                    <label className="text-xs font-mono font-bold text-base-content/80 uppercase block">KEY_RESPONSIBILITIES</label>
                    <div className="space-y-2">
                      {formData.responsibilities.map((resp, index) => (
                        <div key={index} className="flex gap-2">
                          <input
                            type="text"
                            value={resp}
                            onChange={(e) => handleArrayFieldChange('responsibilities', index, e.target.value)}
                            className="flex-1 px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                            placeholder="e.g. Led migration of microservices..."
                          />
                          <button
                            type="button"
                            onClick={() => removeArrayField('responsibilities', index)}
                            className="p-2 border border-base-content/50 hover:bg-error hover:text-base-100 hover:border-error transition-colors shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => addArrayField('responsibilities')}
                      className="px-3 py-1.5 bg-base-200 border border-base-content/50 font-mono text-[11px] font-bold uppercase text-base-content hover:bg-base-300 transition-colors"
                    >
                      + ADD_RESPONSIBILITY
                    </button>
                  </div>

                  {/* Technologies & Skills */}
                  <div className="space-y-2">
                    <label className="text-xs font-mono font-bold text-base-content/80 uppercase block">TECHNOLOGIES_&_SKILLS</label>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {formData.technologies.map((tech, index) => (
                        <span key={index} className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary/10 text-primary border border-primary font-mono text-xs font-bold uppercase">
                          {tech}
                          <button 
                            type="button" 
                            onClick={() => removeArrayField('technologies', index)} 
                            className="hover:text-error"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Add skill (e.g. Python, Docker)..."
                        value={techInput}
                        onChange={(e) => setTechInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addTechTag(techInput);
                          }
                        }}
                        className="flex-1 px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                      />
                      <button 
                        type="button" 
                        onClick={() => addTechTag(techInput)}
                        className="px-4 py-2 bg-base-200 border border-base-content/60 font-mono text-xs font-bold uppercase hover:bg-base-300 transition-colors shrink-0"
                      >
                        ADD
                      </button>
                    </div>
                  </div>

                </form>
              </div>

              {/* Modal Footer */}
              <div className="p-3 sm:p-4 border-t-2 border-base-content bg-base-200 shrink-0 flex items-center justify-between gap-3">
                {formError ? (
                  <p className="text-error text-xs font-mono font-bold flex items-center gap-1.5 truncate">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {formError}
                  </p>
                ) : <span />}
                
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-3.5 py-2 font-mono text-xs font-bold uppercase border border-base-content/40 hover:bg-base-300 transition-colors"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    form="experienceForm"
                    disabled={isSubmitting}
                    className="bg-primary text-primary-content border-2 border-base-content px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-[2px_2px_0_0_currentColor] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none hover:brightness-110 transition-all disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? 'SAVING...' : 'SAVE_EXPERIENCE'}</span>
                  </button>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {isDeleteModalOpen && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-base-100 border-2 border-base-content p-5 max-w-sm w-full shadow-[6px_6px_0_0_currentColor] text-center"
            >
              <div className="w-12 h-12 bg-error/10 border border-error text-error flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-mono font-bold text-base-content uppercase tracking-wider mb-1">
                DELETE_RECORD?
              </h3>
              <p className="text-xs font-mono text-base-content/60 mb-5">
                This action will permanently purge this experience from your database.
              </p>
              
              <div className="flex gap-2">
                <button 
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="flex-1 py-2 bg-base-200 border border-base-content/40 font-mono text-xs font-bold uppercase hover:bg-base-300 transition-colors"
                >
                  CANCEL
                </button>
                <button 
                  onClick={handleConfirmDelete}
                  disabled={deletingId === itemToDelete}
                  className="flex-1 py-2 bg-error text-base-100 border border-base-content font-mono text-xs font-bold uppercase hover:brightness-110 transition-all shadow-[2px_2px_0_0_currentColor] flex items-center justify-center gap-1.5"
                >
                  {deletingId === itemToDelete ? 'PURGING...' : 'CONFIRM_DELETE'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ExperiencesAdmin;