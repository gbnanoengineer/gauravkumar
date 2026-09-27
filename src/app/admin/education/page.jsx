'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter, 
  GraduationCap,
  Calendar,
  MapPin,
  Award,
  BookOpen,
  Target,
  CheckCircle,
  X,
  Save,
  Clock
} from 'lucide-react';

const EducationAdminPage = () => {
  const [education, setEducation] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEducation, setEditingEducation] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [formData, setFormData] = useState({
    institution: '',
    degree: '',
    field: '',
    startDate: '',
    endDate: '',
    isCurrentlyStudying: false,
    grade: '',
    gradeType: 'GPA',
    location: '',
    description: '',
    coursework: [],
    achievements: [],
    order: 0,
    isActive: true
  });

  useEffect(() => {
    fetchEducation();
  }, []);

  const fetchEducation = async () => {
    try {
      const response = await fetch('/api/education');
      const data = await response.json();
      if (data.success) {
        setEducation(data.data);
      }
    } catch (error) {
      console.error('Error fetching education:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const url = editingEducation 
        ? `/api/education/${editingEducation._id}`
        : '/api/education';
      
      const method = editingEducation ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      
      if (result.success) {
        fetchEducation();
        resetForm();
        setShowModal(false);
      } else {
        alert('Error saving education: ' + result.error);
      }
    } catch (error) {
      console.error('Error saving education:', error);
      alert('Error saving education');
    }
  };

  const handleEdit = (edu) => {
    setEditingEducation(edu);
    setFormData({
      ...edu,
      startDate: edu.startDate ? new Date(edu.startDate).toISOString().split('T')[0] : '',
      endDate: edu.endDate ? new Date(edu.endDate).toISOString().split('T')[0] : '',
      coursework: edu.coursework || [],
      achievements: edu.achievements || []
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this education entry?')) return;
    
    try {
      const response = await fetch(`/api/education/${id}`, {
        method: 'DELETE',
      });
      
      const result = await response.json();
      
      if (result.success) {
        fetchEducation();
      } else {
        alert('Error deleting education: ' + result.error);
      }
    } catch (error) {
      console.error('Error deleting education:', error);
      alert('Error deleting education');
    }
  };

  const resetForm = () => {
    setFormData({
      institution: '',
      degree: '',
      field: '',
      startDate: '',
      endDate: '',
      isCurrentlyStudying: false,
      grade: '',
      gradeType: 'GPA',
      location: '',
      description: '',
      coursework: [],
      achievements: [],
      order: 0,
      isActive: true
    });
    setEditingEducation(null);
  };

  const handleArrayFieldChange = (fieldName, index, value) => {
    const updatedArray = [...formData[fieldName]];
    updatedArray[index] = value;
    setFormData({
      ...formData,
      [fieldName]: updatedArray
    });
  };

  const addArrayField = (fieldName) => {
    setFormData({
      ...formData,
      [fieldName]: [...formData[fieldName], '']
    });
  };

  const removeArrayField = (fieldName, index) => {
    const updatedArray = formData[fieldName].filter((_, i) => i !== index);
    setFormData({
      ...formData,
      [fieldName]: updatedArray
    });
  };

  const filteredEducation = education.filter(edu => {
    const matchesSearch = edu.institution?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         edu.degree?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         edu.field?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         edu.location?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'current' && edu.isCurrentlyStudying) ||
                         (statusFilter === 'completed' && !edu.isCurrentlyStudying);
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-none animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 font-sans text-base-content">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-5 bg-base-100 border-2 border-base-content shadow-[3px_3px_0_0_currentColor]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-primary font-mono text-xs font-black tracking-widest uppercase">[ACADEMICS]</span>
            <span className="text-base-content/40 font-mono text-xs">//</span>
            <span className="text-base-content/60 font-mono text-xs uppercase">CREDENTIALS</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-mono font-black uppercase tracking-wider text-base-content mt-0.5">
            EDUCATION_MANAGER
          </h1>
        </div>
        
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="bg-primary text-primary-content border-2 border-base-content px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-[2px_2px_0_0_currentColor] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none hover:brightness-110 transition-all shrink-0 self-stretch sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>ADD_EDUCATION</span>
        </button>
      </div>

      {/* Stats Cards - Responsive 3-col Grid */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        {[
          { label: 'Total Degrees', value: education.length, icon: GraduationCap, color: 'text-primary' },
          { label: 'In Progress', value: education.filter(edu => edu.isCurrentlyStudying).length, icon: BookOpen, color: 'text-blue-400' },
          { label: 'Graduated', value: education.filter(edu => !edu.isCurrentlyStudying).length, icon: CheckCircle, color: 'text-emerald-400' },
        ].map((stat) => {
          const Icon = stat.icon;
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
          );
        })}
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-base-100 p-3 sm:p-4 border-2 border-base-content shadow-[2px_2px_0_0_currentColor] flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-base-content/40" />
          <input
            type="text"
            placeholder="Search institution, degree, field, location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-base-200/50 border border-base-content/50 font-mono text-xs text-base-content placeholder-base-content/40 focus:outline-none focus:border-primary transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-base-content/40 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 sm:flex-initial px-3 py-2 bg-base-100 border border-base-content/50 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all cursor-pointer"
          >
            <option value="all" className="bg-[#0b1326] text-[#dae2fd]">ALL_STATUS</option>
            <option value="current" className="bg-[#0b1326] text-[#dae2fd]">CURRENT_STUDIES</option>
            <option value="completed" className="bg-[#0b1326] text-[#dae2fd]">COMPLETED</option>
          </select>
        </div>
      </div>

      {/* Education Cards */}
      <div className="space-y-3 sm:space-y-4">
        {filteredEducation.length > 0 ? (
          filteredEducation.map((edu) => (
            <div
              key={edu._id}
              className="bg-base-100 border-2 border-base-content shadow-[3px_3px_0_0_currentColor] p-3.5 sm:p-5 hover:border-primary/80 transition-all duration-150"
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h2 className="text-base sm:text-lg font-mono font-black text-base-content uppercase tracking-tight">
                      {edu.degree} {edu.field && `// ${edu.field}`}
                    </h2>
                    {edu.isCurrentlyStudying && (
                      <span className="px-2 py-0.5 bg-primary/20 border border-primary text-primary font-mono font-bold text-[10px] uppercase tracking-wider flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-primary rounded-full animate-ping"></span>
                        ACTIVE
                      </span>
                    )}
                    {edu.grade && (
                      <span className="px-1.5 py-0.5 bg-base-200 text-base-content/80 font-mono text-[10px] uppercase border border-base-content/40">
                        {edu.gradeType}: {edu.grade}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs font-mono text-base-content/70 flex-wrap">
                    <span className="text-primary font-bold">{edu.institution}</span>
                    {edu.location && (
                      <>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-base-content/40" />
                          {edu.location}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Edit & Delete Action Buttons */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleEdit(edu)}
                    className="p-2 bg-base-200 border border-base-content hover:bg-primary hover:text-base-100 hover:border-primary shadow-[1px_1px_0_0_currentColor] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
                    title="Edit record"
                  >
                    <Edit className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(edu._id)}
                    className="p-2 bg-error/20 border border-error text-error hover:bg-error hover:text-base-100 shadow-[1px_1px_0_0_currentColor] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
                    title="Delete record"
                  >
                    <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>
              </div>

              {/* Dates Bar */}
              {(edu.startDate || edu.endDate) && (
                <div className="inline-flex items-center gap-2 text-[11px] font-mono text-base-content/60 px-2 py-1 bg-base-200/60 border border-base-content/30 mb-3">
                  <Calendar className="w-3 h-3 text-base-content/40" />
                  <span>
                    {edu.startDate ? new Date(edu.startDate).getFullYear() : 'N/A'}
                    {' → '}
                    {edu.isCurrentlyStudying ? 'Present' : (edu.endDate ? new Date(edu.endDate).getFullYear() : 'N/A')}
                  </span>
                </div>
              )}

              {edu.description && (
                <p className="text-xs sm:text-sm text-base-content/80 leading-relaxed mb-3 font-sans">
                  {edu.description}
                </p>
              )}

              {/* Coursework & Achievements */}
              {(edu.coursework?.length > 0 || edu.achievements?.length > 0) && (
                <div className="pt-2 border-t border-base-content/20 space-y-2">
                  {edu.coursework?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <span className="text-[10px] font-mono font-bold text-base-content/50 uppercase mr-1">COURSEWORK:</span>
                      {edu.coursework.map((course, i) => (
                        <span key={i} className="px-2 py-0.5 text-[10px] font-mono bg-base-200 border border-base-content/30 text-base-content/80">
                          {course}
                        </span>
                      ))}
                    </div>
                  )}

                  {edu.achievements?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <span className="text-[10px] font-mono font-bold text-base-content/50 uppercase mr-1">HONORS:</span>
                      {edu.achievements.map((ach, i) => (
                        <span key={i} className="px-2 py-0.5 text-[10px] font-mono bg-primary/10 border border-primary/40 text-primary">
                          {ach}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="p-8 text-center bg-base-100 border-2 border-dashed border-base-content/40">
            <GraduationCap className="w-8 h-8 text-base-content/30 mx-auto mb-2" />
            <p className="font-mono text-xs uppercase text-base-content/60">NO_EDUCATION_RECORDS_FOUND</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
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
                    <GraduationCap className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <h3 className="font-mono text-xs sm:text-sm font-black uppercase tracking-wider text-base-content">
                    {editingEducation ? 'EDIT_EDUCATION_RECORD' : 'CREATE_EDUCATION_RECORD'}
                  </h3>
                </div>
                <button 
                  onClick={() => setShowModal(false)} 
                  className="p-1.5 border border-base-content/40 bg-base-100 hover:bg-base-content hover:text-base-100 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                <form id="educationForm" onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">INSTITUTION *</label>
                      <input
                        type="text"
                        value={formData.institution}
                        onChange={(e) => setFormData({...formData, institution: e.target.value})}
                        className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                        required
                        placeholder="e.g. Manipal University Jaipur"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">DEGREE *</label>
                      <input
                        type="text"
                        value={formData.degree}
                        onChange={(e) => setFormData({...formData, degree: e.target.value})}
                        className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                        required
                        placeholder="e.g. Bachelor of Technology"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">FIELD_OF_STUDY</label>
                      <input
                        type="text"
                        value={formData.field}
                        onChange={(e) => setFormData({...formData, field: e.target.value})}
                        className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                        placeholder="e.g. Computer Science & Engineering"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">LOCATION</label>
                      <input
                        type="text"
                        value={formData.location}
                        onChange={(e) => setFormData({...formData, location: e.target.value})}
                        className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                        placeholder="e.g. Jaipur, Rajasthan, India"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">START_DATE</label>
                      <input
                        type="date"
                        value={formData.startDate}
                        onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                        className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">END_DATE</label>
                      <input
                        type="date"
                        value={formData.endDate}
                        onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                        className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all disabled:opacity-40"
                        disabled={formData.isCurrentlyStudying}
                      />
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="checkbox"
                          id="currentlyStudying"
                          checked={formData.isCurrentlyStudying}
                          onChange={(e) => setFormData({...formData, isCurrentlyStudying: e.target.checked})}
                          className="w-3.5 h-3.5 accent-primary cursor-pointer"
                        />
                        <label htmlFor="currentlyStudying" className="text-xs font-mono text-base-content/80 cursor-pointer">
                          CURRENTLY_STUDYING
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">GRADE / SCORE</label>
                      <input
                        type="text"
                        value={formData.grade}
                        onChange={(e) => setFormData({...formData, grade: e.target.value})}
                        className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                        placeholder="e.g. 8.4 CGPA or 89%"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">GRADE_TYPE</label>
                      <select
                        value={formData.gradeType}
                        onChange={(e) => setFormData({...formData, gradeType: e.target.value})}
                        className="w-full px-3 py-2 bg-base-100 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                      >
                        <option value="GPA" className="bg-[#0b1326] text-[#dae2fd]">GPA</option>
                        <option value="Percentage" className="bg-[#0b1326] text-[#dae2fd]">Percentage</option>
                        <option value="Grade" className="bg-[#0b1326] text-[#dae2fd]">Grade</option>
                        <option value="Other" className="bg-[#0b1326] text-[#dae2fd]">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-mono font-bold text-base-content/80 uppercase">DESCRIPTION</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all resize-y"
                      rows={2}
                      placeholder="Specializations, core focus, thesis..."
                    />
                  </div>

                  {/* Coursework */}
                  <div className="space-y-2">
                    <label className="text-xs font-mono font-bold text-base-content/80 uppercase block">KEY_COURSEWORK</label>
                    <div className="space-y-2">
                      {formData.coursework.map((course, index) => (
                        <div key={index} className="flex gap-2">
                          <input
                            type="text"
                            value={course}
                            onChange={(e) => handleArrayFieldChange('coursework', index, e.target.value)}
                            className="flex-1 px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                            placeholder="Course name (e.g. Operating Systems)"
                          />
                          <button
                            type="button"
                            onClick={() => removeArrayField('coursework', index)}
                            className="p-2 border border-base-content/50 hover:bg-error hover:text-base-100 transition-colors shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => addArrayField('coursework')}
                      className="px-3 py-1.5 bg-base-200 border border-base-content/50 font-mono text-[11px] font-bold uppercase text-base-content hover:bg-base-300 transition-colors"
                    >
                      + ADD_COURSE
                    </button>
                  </div>

                  {/* Achievements */}
                  <div className="space-y-2">
                    <label className="text-xs font-mono font-bold text-base-content/80 uppercase block">ACHIEVEMENTS_&_HONORS</label>
                    <div className="space-y-2">
                      {formData.achievements.map((achievement, index) => (
                        <div key={index} className="flex gap-2">
                          <input
                            type="text"
                            value={achievement}
                            onChange={(e) => handleArrayFieldChange('achievements', index, e.target.value)}
                            className="flex-1 px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                            placeholder="Achievement or honor description"
                          />
                          <button
                            type="button"
                            onClick={() => removeArrayField('achievements', index)}
                            className="p-2 border border-base-content/50 hover:bg-error hover:text-base-100 transition-colors shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => addArrayField('achievements')}
                      className="px-3 py-1.5 bg-base-200 border border-base-content/50 font-mono text-[11px] font-bold uppercase text-base-content hover:bg-base-300 transition-colors"
                    >
                      + ADD_HONOR
                    </button>
                  </div>
                </form>
              </div>

              {/* Modal Footer */}
              <div className="p-3 sm:p-4 border-t-2 border-base-content bg-base-200 shrink-0 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-base-content/40 font-mono text-xs font-bold uppercase hover:bg-base-300 transition-colors"
                >
                  CANCEL
                </button>
                <button
                  type="submit" 
                  form="educationForm"
                  className="bg-primary text-primary-content border-2 border-base-content px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-[2px_2px_0_0_currentColor] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none hover:brightness-110 transition-all"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{editingEducation ? 'UPDATE_EDUCATION' : 'SAVE_EDUCATION'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EducationAdminPage;