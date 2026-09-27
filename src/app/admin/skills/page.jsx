'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter, 
  Code, 
  BookOpen, 
  Brain, 
  Award, 
  CheckCircle, 
  TrendingUp, 
  Zap, 
  X, 
  Save, 
  ExternalLink 
} from 'lucide-react';
import { useSession } from 'next-auth/react';

const SkillsAdmin = () => {
  const { data: session } = useSession();
  const [skills, setSkills] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formType, setFormType] = useState('skill'); // 'skill' or 'course'
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('skills');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleteType, setDeleteType] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    category: 'Languages',
    level: 'Intermediate',
    type: 'current',
    description: '',
    url: ''
  });

  const skillCategories = ['Languages', 'Web Development', 'Data Science & ML', 'Tools & Platforms'];
  const skillLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
  const courseTypes = ['current', 'completed', 'paused', 'planned'];

  const filteredSkills = skills.filter(skill => {
    const matchesSearch = skill.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         skill.category?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || skill.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || course.type === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const fetchData = async () => {
    try {
      const response = await fetch('/api/skills');
      if (response.ok) {
        const data = await response.json();
        
        const allSkills = [];
        if (data.categories) {
          data.categories.forEach(category => {
            category.skills.forEach(skill => {
              allSkills.push({ ...skill, category: category.name });
            });
          });
        }
        setSkills(allSkills);

        const allCourses = [];
        if (data.courses) {
          Object.entries(data.courses).forEach(([type, courseList]) => {
            courseList.forEach((course) => {
              if (typeof course === 'object' && course._id) {
                allCourses.push({
                  ...course,
                  type: course.type || type
                });
              }
            });
          });
        }
        setCourses(allCourses);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const resetForm = () => {
    setFormData({
      name: '',
      category: 'Languages',
      level: 'Intermediate',
      type: 'current',
      description: '',
      url: ''
    });
    setEditingItem(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const endpoint = formType === 'skill' ? '/api/skills' : '/api/courses';
      const method = editingItem ? 'PUT' : 'POST';
      const body = editingItem ? { ...formData, id: editingItem._id } : formData;

      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (response.ok) {
        await fetchData();
        setIsModalOpen(false);
        resetForm();
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClick = (item, type) => {
    setItemToDelete(item);
    setDeleteType(type);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;

    setDeletingId(itemToDelete._id);
    try {
      const endpoint = deleteType === 'skill' 
        ? `/api/skills?id=${itemToDelete._id}` 
        : `/api/courses?id=${itemToDelete._id}`;

      const response = await fetch(endpoint, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        await fetchData();
        setIsDeleteModalOpen(false);
        setItemToDelete(null);
        setDeleteType(null);
      }
    } catch (error) {
      console.error('Error deleting item:', error);
    } finally {
      setDeletingId(null);
    }
  };

  const getLevelColor = (level) => {
    switch (level) {
      case 'Expert': return 'bg-rose-500/10 text-rose-400 border-rose-500/40';
      case 'Advanced': return 'bg-amber-500/10 text-amber-400 border-amber-500/40';
      case 'Intermediate': return 'bg-blue-500/10 text-blue-400 border-blue-500/40';
      default: return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/40';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'completed': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/40';
      case 'current': return 'bg-blue-500/10 text-blue-400 border-blue-500/40';
      case 'paused': return 'bg-amber-500/10 text-amber-400 border-amber-500/40';
      default: return 'bg-base-200 text-base-content/60 border-base-content/30';
    }
  };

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
            <span className="text-primary font-mono text-xs font-black tracking-widest uppercase">[EXPERTISE]</span>
            <span className="text-base-content/40 font-mono text-xs">//</span>
            <span className="text-base-content/60 font-mono text-xs uppercase">SKILLS_&_LEARNING</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-mono font-black uppercase tracking-wider text-base-content mt-0.5">
            SKILLS_&_COURSES
          </h1>
        </div>
        
        <div className="flex items-center gap-2 self-stretch sm:self-auto">
          <button
            onClick={() => {
              setFormType('skill');
              resetForm();
              setIsModalOpen(true);
            }}
            className="flex-1 sm:flex-initial bg-primary text-primary-content border-2 border-base-content px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-[2px_2px_0_0_currentColor] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none hover:brightness-110 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>ADD_SKILL</span>
          </button>
          <button
            onClick={() => {
              setFormType('course');
              resetForm();
              setIsModalOpen(true);
            }}
            className="flex-1 sm:flex-initial bg-base-200 text-base-content border-2 border-base-content px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-[2px_2px_0_0_currentColor] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none hover:bg-base-300 transition-all"
          >
            <BookOpen className="w-3.5 h-3.5 text-secondary" />
            <span>ADD_COURSE</span>
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex p-1 bg-base-100 border-2 border-base-content shadow-[2px_2px_0_0_currentColor] w-full sm:w-fit">
        <button
          onClick={() => setActiveTab('skills')}
          className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2 text-xs font-mono font-bold uppercase tracking-wider transition-all ${
            activeTab === 'skills'
              ? 'bg-primary text-primary-content border border-base-content shadow-[2px_2px_0_0_currentColor]'
              : 'text-base-content/70 hover:text-base-content'
          }`}
        >
          <Code className="w-3.5 h-3.5" />
          <span>Skills ({skills.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('courses')}
          className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2 text-xs font-mono font-bold uppercase tracking-wider transition-all ${
            activeTab === 'courses'
              ? 'bg-secondary text-base-100 border border-base-content shadow-[2px_2px_0_0_currentColor]'
              : 'text-base-content/70 hover:text-base-content'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Courses ({courses.length})</span>
        </button>
      </div>

      {/* 2x2 on Mobile, 4-col on Desktop Metric Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {(activeTab === 'skills' ? [
          { label: 'Total Skills', value: skills.length, icon: Code, color: 'text-primary' },
          { label: 'Expert Level', value: skills.filter(s => s.level === 'Expert').length, icon: Award, color: 'text-rose-400' },
          { label: 'Categories', value: new Set(skills.map(s => s.category)).size, icon: Brain, color: 'text-secondary' },
          { label: 'Active Filter', value: filteredSkills.length, icon: Filter, color: 'text-amber-400' },
        ] : [
          { label: 'Total Courses', value: courses.length, icon: BookOpen, color: 'text-secondary' },
          { label: 'Completed', value: courses.filter(c => c.type === 'completed').length, icon: CheckCircle, color: 'text-emerald-400' },
          { label: 'In Progress', value: courses.filter(c => c.type === 'current').length, icon: TrendingUp, color: 'text-primary' },
          { label: 'Active Filter', value: filteredCourses.length, icon: Filter, color: 'text-amber-400' },
        ]).map((stat) => (
          <div 
            key={stat.label}
            className="p-3 sm:p-4 bg-base-100 border-2 border-base-content shadow-[2px_2px_0_0_currentColor] flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono font-bold uppercase text-base-content/60">
                {stat.label}
              </span>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </div>
            <div className="text-2xl sm:text-3xl font-mono font-black text-base-content">
              {String(stat.value).padStart(2, '0')}
            </div>
          </div>
        ))}
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-base-100 p-3 sm:p-4 border-2 border-base-content shadow-[2px_2px_0_0_currentColor] flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-base-content/40" />
          <input 
            type="text" 
            placeholder={`Search ${activeTab}...`} 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-base-200/50 border border-base-content/50 font-mono text-xs text-base-content placeholder-base-content/40 focus:outline-none focus:border-primary transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-base-content/40 shrink-0" />
          <select 
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="flex-1 sm:flex-initial px-3 py-2 bg-base-100 border border-base-content/50 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all cursor-pointer"
          >
            <option value="all" className="bg-[#0b1326] text-[#dae2fd]">ALL_{activeTab === 'skills' ? 'CATEGORIES' : 'TYPES'}</option>
            {activeTab === 'skills' ? (
              skillCategories.map(cat => <option key={cat} value={cat} className="bg-[#0b1326] text-[#dae2fd]">{cat}</option>)
            ) : (
              courseTypes.map(type => <option key={type} value={type} className="bg-[#0b1326] text-[#dae2fd]">{type.toUpperCase()}</option>)
            )}
          </select>
        </div>
      </div>

      {/* Content Grid */}
      <div>
        {activeTab === 'skills' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredSkills.length > 0 ? (
              filteredSkills.map((skill, index) => (
                <div
                  key={skill._id || index}
                  className="bg-base-100 border-2 border-base-content shadow-[2px_2px_0_0_currentColor] hover:border-primary/80 transition-all p-3 sm:p-4 flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="p-1.5 bg-base-200 border border-base-content/40 shrink-0 text-primary">
                        <Code className="w-3.5 h-3.5" />
                      </div>
                      <h3 className="font-mono text-xs sm:text-sm font-bold text-base-content uppercase truncate">
                        {skill.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button 
                        onClick={() => { 
                          setEditingItem(skill); 
                          setFormType('skill'); 
                          setFormData({ name: skill.name || '', category: skill.category || 'Languages', level: skill.level || 'Intermediate', type: 'current', description: '', url: '' }); 
                          setIsModalOpen(true); 
                        }} 
                        className="p-1.5 bg-base-200 border border-base-content/40 hover:bg-primary hover:text-base-100 transition-colors"
                        title="Edit skill"
                      >
                        <Edit className="w-3 h-3" />
                      </button>
                      <button 
                        onClick={() => handleDeleteClick(skill, 'skill')} 
                        className="p-1.5 bg-error/10 border border-error/40 text-error hover:bg-error hover:text-base-100 transition-colors"
                        title="Delete skill"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                    <span className="px-2 py-0.5 bg-base-200 text-base-content/70 font-mono text-[10px] uppercase border border-base-content/30">
                      {skill.category}
                    </span>
                    <span className={`px-2 py-0.5 font-mono text-[10px] uppercase border ${getLevelColor(skill.level)}`}>
                      {skill.level}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full py-12 text-center text-base-content/40 bg-base-100 border border-dashed border-base-content/30">
                <Code className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="font-mono text-xs uppercase">NO_SKILLS_FOUND</p>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            {filteredCourses.length > 0 ? (
              filteredCourses.map((course, index) => (
                <div
                  key={course._id || index}
                  className="bg-base-100 border-2 border-base-content shadow-[2px_2px_0_0_currentColor] hover:border-secondary/80 transition-all p-3.5 sm:p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-mono text-sm font-bold text-base-content uppercase truncate">
                            {course.name}
                          </h3>
                        </div>
                        <span className={`inline-block px-2 py-0.5 font-mono text-[10px] uppercase border ${getTypeColor(course.type)}`}>
                          {course.type}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button 
                          onClick={() => { 
                            setEditingItem(course); 
                            setFormType('course'); 
                            setFormData({ name: course.name || '', category: 'Languages', level: 'Intermediate', type: course.type || 'current', description: course.description || '', url: course.url || '' }); 
                            setIsModalOpen(true); 
                          }} 
                          className="p-1.5 bg-base-200 border border-base-content/40 hover:bg-secondary hover:text-base-100 transition-colors"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                        <button 
                          onClick={() => handleDeleteClick(course, 'course')} 
                          className="p-1.5 bg-error/10 border border-error/40 text-error hover:bg-error hover:text-base-100 transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {course.description && (
                      <p className="text-xs text-base-content/70 line-clamp-2 my-2 font-sans">
                        {course.description}
                      </p>
                    )}
                  </div>

                  {course.url && (
                    <div className="pt-2 border-t border-base-content/20 mt-2">
                      <a 
                        href={course.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-mono font-bold text-secondary hover:underline uppercase"
                      >
                        <span>VIEW_COURSE</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="col-span-full py-12 text-center text-base-content/40 bg-base-100 border border-dashed border-base-content/30">
                <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="font-mono text-xs uppercase">NO_COURSES_FOUND</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-base-100 border-2 border-base-content w-full max-w-lg overflow-hidden shadow-[8px_8px_0_0_currentColor] flex flex-col max-h-[92vh] sm:max-h-[85vh]"
            >
              <div className="bg-base-200 px-4 py-3 sm:px-5 sm:py-3.5 flex items-center justify-between border-b-2 border-base-content shrink-0">
                <div className="flex items-center gap-2">
                  <div className={`w-7 h-7 border flex items-center justify-center ${formType === 'skill' ? 'bg-primary/20 border-primary text-primary' : 'bg-secondary/20 border-secondary text-secondary'}`}>
                    {formType === 'skill' ? <Code className="w-3.5 h-3.5" /> : <BookOpen className="w-3.5 h-3.5" />}
                  </div>
                  <h3 className="font-mono text-xs sm:text-sm font-black uppercase tracking-wider text-base-content">
                    {editingItem ? `EDIT_${formType.toUpperCase()}_RECORD` : `ADD_${formType.toUpperCase()}_RECORD`}
                  </h3>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-1.5 border border-base-content/40 bg-base-100 hover:bg-base-content hover:text-base-100 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                <form id="metricsForm" onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-mono font-bold text-base-content/80 uppercase">NAME *</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                      placeholder={`e.g. ${formType === 'skill' ? 'React.js' : 'Advanced Architecture'}`}
                    />
                  </div>

                  {formType === 'skill' ? (
                    <>
                      <div className="space-y-1">
                        <label className="text-xs font-mono font-bold text-base-content/80 uppercase">CATEGORY</label>
                        <select
                          value={formData.category}
                          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                          className="w-full px-3 py-2 bg-base-100 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all cursor-pointer"
                        >
                          {skillCategories.map(cat => <option key={cat} value={cat} className="bg-[#0b1326] text-[#dae2fd]">{cat}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-mono font-bold text-base-content/80 uppercase">PROFICIENCY_LEVEL</label>
                        <select
                          value={formData.level}
                          onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                          className="w-full px-3 py-2 bg-base-100 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all cursor-pointer"
                        >
                          {skillLevels.map(level => <option key={level} value={level} className="bg-[#0b1326] text-[#dae2fd]">{level}</option>)}
                        </select>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="space-y-1">
                        <label className="text-xs font-mono font-bold text-base-content/80 uppercase">STATUS</label>
                        <select
                          value={formData.type}
                          onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                          className="w-full px-3 py-2 bg-base-100 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-secondary transition-all cursor-pointer"
                        >
                          {courseTypes.map(type => <option key={type} value={type} className="bg-[#0b1326] text-[#dae2fd]">{type.toUpperCase()}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-mono font-bold text-base-content/80 uppercase">DESCRIPTION</label>
                        <textarea
                          rows={3}
                          value={formData.description}
                          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                          className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-secondary transition-all resize-y"
                          placeholder="What did you learn?"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-mono font-bold text-base-content/80 uppercase">COURSE_URL</label>
                        <input
                          type="url"
                          value={formData.url}
                          onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                          className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-secondary transition-all"
                          placeholder="https://..."
                        />
                      </div>
                    </>
                  )}
                </form>
              </div>

              <div className="p-3 sm:p-4 border-t-2 border-base-content bg-base-200 shrink-0 flex justify-end gap-2">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-base-content/40 font-mono text-xs font-bold uppercase hover:bg-base-300 transition-colors"
                >
                  CANCEL
                </button>
                <button 
                  type="submit" 
                  form="metricsForm"
                  disabled={isSubmitting}
                  className="bg-primary text-primary-content border-2 border-base-content px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-[2px_2px_0_0_currentColor] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none hover:brightness-110 transition-all disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'SAVING...' : 'SAVE_RECORD'}</span>
                </button>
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
                DELETE_{deleteType?.toUpperCase()}?
              </h3>
              <p className="text-xs font-mono text-base-content/60 mb-5">
                Permanently purge <span className="text-base-content font-bold">{itemToDelete?.name}</span>?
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
                  disabled={deletingId === itemToDelete?._id}
                  className="flex-1 py-2 bg-error text-base-100 border border-base-content font-mono text-xs font-bold uppercase hover:brightness-110 transition-all shadow-[2px_2px_0_0_currentColor] flex items-center justify-center gap-1.5"
                >
                  {deletingId === itemToDelete?._id ? 'PURGING...' : 'CONFIRM'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SkillsAdmin;