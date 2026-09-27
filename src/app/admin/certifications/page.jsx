'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Award, 
  ExternalLink, 
  Plus, 
  Search, 
  Grid, 
  List, 
  Calendar, 
  Edit, 
  Trash2, 
  CheckCircle, 
  Globe, 
  X,
  FileText,
  Save,
  Loader2,
  Users,
  AlertTriangle,
  Upload
} from 'lucide-react';

export default function AdminCertifications() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCertification, setEditingCertification] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    issuer: '',
    date: '',
    credentialId: '',
    credentialLink: '',
    pdfFile: '',
    description: '',
    skills: [],
    order: 0
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [certificationToDelete, setCertificationToDelete] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [formError, setFormError] = useState('');

  const parseDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return !isNaN(date.getTime()) ? date : null;
  };

  const formatDateForInput = (dateString) => {
    const date = parseDate(dateString);
    return date ? date.toISOString().split('T')[0] : '';
  };

  const formatDateForDisplay = (dateString) => {
    const date = parseDate(dateString);
    return date ? date.toLocaleDateString() : dateString;
  };

  const filteredCertifications = certifications.filter(cert => {
    const matchesSearch = cert.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         cert.issuer?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         cert.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (cert.skills && cert.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase())));
    return matchesSearch;
  });

  useEffect(() => {
    if (status === 'loading') return;
    if (!session) {
      router.push('/admin/login');
      return;
    }
    fetchCertifications();
  }, [session, status, router]);

  const fetchCertifications = async () => {
    try {
      const response = await fetch('/api/certifications');
      const data = await response.json();
      setCertifications(data.certifications || []);
    } catch (error) {
      console.error('Error fetching certifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('file', file);

    try {
      setUploadingPdf(true);
      setFormError('');
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: uploadData,
      });

      if (response.ok) {
        const data = await response.json();
        setFormData(prev => ({ ...prev, pdfFile: data.url }));
      } else {
        setFormError('Failed to upload certificate file');
      }
    } catch (error) {
      console.error('Error uploading PDF:', error);
      setFormError('Error uploading certificate file');
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setFormError('');

    try {
      const url = editingCertification 
        ? `/api/certifications/${editingCertification._id}`
        : '/api/certifications';
      
      const method = editingCertification ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchCertifications();
        setShowForm(false);
        resetForm();
      } else {
        const data = await response.json();
        setFormError(data.error || 'Failed to save certification');
      }
    } catch (error) {
      console.error('Error saving certification:', error);
      setFormError('Error saving certification');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!certificationToDelete) return;

    try {
      const response = await fetch(`/api/certifications/${certificationToDelete._id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchCertifications();
        setShowDeleteModal(false);
        setCertificationToDelete(null);
      }
    } catch (error) {
      console.error('Error deleting certification:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      issuer: '',
      date: '',
      credentialId: '',
      credentialLink: '',
      pdfFile: '',
      description: '',
      skills: [],
      order: 0
    });
    setEditingCertification(null);
    setFormError('');
  };

  const handleEdit = (cert) => {
    setEditingCertification(cert);
    setFormData({
      ...cert,
      date: formatDateForInput(cert.date),
      skills: cert.skills || []
    });
    setShowForm(true);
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
            <span className="text-primary font-mono text-xs font-black tracking-widest uppercase">[CREDENTIALS]</span>
            <span className="text-base-content/40 font-mono text-xs">//</span>
            <span className="text-base-content/60 font-mono text-xs uppercase">ACCREDITATIONS</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-mono font-black uppercase tracking-wider text-base-content mt-0.5">
            CERTIFICATIONS_MANAGER
          </h1>
        </div>
        
        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="bg-primary text-primary-content border-2 border-base-content px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-[2px_2px_0_0_currentColor] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none hover:brightness-110 transition-all shrink-0 self-stretch sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>ADD_CERTIFICATION</span>
        </button>
      </div>

      {/* 2x2 on Mobile, 4-col on Desktop Metric Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {[
          { label: 'Total Certs', value: certifications.length, icon: Award, color: 'text-primary' },
          { label: 'Unique Issuers', value: new Set(certifications.map(c => c.issuer)).size, icon: Users, color: 'text-blue-400' },
          { label: 'Verified Links', value: certifications.filter(c => c.credentialLink || c.pdfFile).length, icon: FileText, color: 'text-emerald-400' },
          { label: 'Active Filter', value: filteredCertifications.length, icon: CheckCircle, color: 'text-amber-400' }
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

      {/* Search & View Mode Bar */}
      <div className="bg-base-100 p-3 sm:p-4 border-2 border-base-content shadow-[2px_2px_0_0_currentColor] flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-base-content/40" />
          <input 
            type="text" 
            placeholder="Search certifications, issuer, skills..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-base-200/50 border border-base-content/50 font-mono text-xs text-base-content placeholder-base-content/40 focus:outline-none focus:border-primary transition-all"
          />
        </div>
        <div className="flex items-center gap-1 bg-base-200 p-1 border border-base-content/40 self-end sm:self-auto">
          <button 
            onClick={() => setViewMode('grid')}
            className={`p-1.5 border border-base-content/40 transition-all ${viewMode === 'grid' ? 'bg-primary text-primary-content font-bold' : 'text-base-content/60 hover:text-base-content'}`}
            title="Grid view"
          >
            <Grid className="w-3.5 h-3.5" />
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className={`p-1.5 border border-base-content/40 transition-all ${viewMode === 'list' ? 'bg-primary text-primary-content font-bold' : 'text-base-content/60 hover:text-base-content'}`}
            title="List view"
          >
            <List className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Certifications List */}
      <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4' : 'space-y-3'}>
        {filteredCertifications.length > 0 ? (
          filteredCertifications.map((cert, index) => (
            <div
              key={cert._id || cert.id || index}
              className={`bg-base-100 border-2 border-base-content shadow-[3px_3px_0_0_currentColor] hover:border-primary/80 transition-all p-3.5 sm:p-5 flex flex-col justify-between ${viewMode === 'list' ? 'md:flex-row md:items-center' : ''}`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 bg-primary/20 border border-primary text-primary flex items-center justify-center shrink-0">
                      <Award className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-mono text-sm font-bold text-base-content uppercase truncate">
                        {cert.title}
                      </h2>
                      <p className="text-xs font-mono text-primary font-bold truncate">
                        {cert.issuer}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button 
                      onClick={() => handleEdit(cert)}
                      className="p-1.5 bg-base-200 border border-base-content/40 hover:bg-primary hover:text-base-100 transition-colors"
                    >
                      <Edit className="w-3 h-3" />
                    </button>
                    <button 
                      onClick={() => {
                        setCertificationToDelete(cert);
                        setShowDeleteModal(true);
                      }}
                      className="p-1.5 bg-error/10 border border-error/40 text-error hover:bg-error hover:text-base-100 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {cert.date && (
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-mono text-base-content/60 px-2 py-0.5 bg-base-200/60 border border-base-content/30 mb-2">
                    <Calendar className="w-3 h-3 text-base-content/40" />
                    <span>{formatDateForDisplay(cert.date)}</span>
                  </div>
                )}

                {/* Links: Credential & PDF */}
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  {(cert.credentialLink || cert.credentialUrl) && (
                    <a 
                      href={cert.credentialLink || cert.credentialUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-[10px] font-mono font-bold uppercase text-primary bg-primary/10 border border-primary/40 px-2 py-0.5 hover:bg-primary hover:text-base-100 transition-colors flex items-center gap-1"
                    >
                      <Globe className="w-2.5 h-2.5" /> VERIFY
                    </a>
                  )}
                  {cert.pdfFile && (
                    <a 
                      href={cert.pdfFile} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-[10px] font-mono font-bold uppercase text-secondary bg-secondary/10 border border-secondary/40 px-2 py-0.5 hover:bg-secondary hover:text-base-100 transition-colors flex items-center gap-1"
                    >
                      <FileText className="w-2.5 h-2.5" /> PDF_DOC
                    </a>
                  )}
                </div>

                {cert.skills && cert.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-2 border-t border-base-content/20">
                    {cert.skills.map((skill, i) => (
                      <span key={i} className="px-1.5 py-0.5 bg-base-200 border border-base-content/30 text-[10px] font-mono text-base-content/80">
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-12 text-center text-base-content/40 bg-base-100 border border-dashed border-base-content/30">
            <Award className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="font-mono text-xs uppercase">NO_CERTIFICATIONS_FOUND</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showForm && (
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
                    <Award className="w-3.5 h-3.5" />
                  </div>
                  <h3 className="font-mono text-xs sm:text-sm font-black uppercase tracking-wider text-base-content">
                    {editingCertification ? 'EDIT_CERTIFICATION_RECORD' : 'ADD_CERTIFICATION_RECORD'}
                  </h3>
                </div>
                <button onClick={() => setShowForm(false)} className="p-1.5 border border-base-content/40 bg-base-100 hover:bg-base-content hover:text-base-100 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                <form id="certForm" onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-mono font-bold text-base-content/80 uppercase">TITLE *</label>
                    <input 
                      required
                      type="text" 
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                      placeholder="e.g. AWS Certified Solutions Architect"
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">ISSUER *</label>
                      <input 
                        required
                        type="text" 
                        value={formData.issuer}
                        onChange={(e) => setFormData({...formData, issuer: e.target.value})}
                        className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                        placeholder="e.g. Amazon Web Services"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-bold text-base-content/80 uppercase">ISSUE_DATE</label>
                      <input 
                        type="date" 
                        value={formData.date}
                        onChange={(e) => setFormData({...formData, date: e.target.value})}
                        className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-mono font-bold text-base-content/80 uppercase">CREDENTIAL_URL</label>
                    <input
                      type="url"
                      value={formData.credentialLink}
                      onChange={(e) => setFormData({...formData, credentialLink: e.target.value})}
                      className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                      placeholder="https://..."
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-mono font-bold text-base-content/80 uppercase">CERTIFICATE_PDF / UPLOAD</label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={formData.pdfFile}
                        onChange={(e) => setFormData({...formData, pdfFile: e.target.value})}
                        className="flex-1 px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all"
                        placeholder="https://... or upload below"
                      />
                      <label className="cursor-pointer px-3 py-2 bg-base-200 border border-base-content/60 hover:bg-base-300 font-mono text-xs font-bold uppercase transition-colors flex items-center gap-1.5 shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingPdf ? '...' : 'UPLOAD'}</span>
                        <input
                          type="file"
                          className="hidden"
                          accept="application/pdf,image/*"
                          disabled={uploadingPdf}
                          onChange={handlePdfUpload}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-mono font-bold text-base-content/80 uppercase">SKILLS (COMMA SEPARATED)</label>
                    <textarea 
                      rows={2}
                      value={Array.isArray(formData.skills) ? formData.skills.join(', ') : formData.skills}
                      onChange={(e) => setFormData({...formData, skills: e.target.value.split(',').map(s => s.trim())})}
                      className="w-full px-3 py-2 bg-base-200/50 border border-base-content/60 font-mono text-xs text-base-content focus:outline-none focus:border-primary transition-all resize-none"
                      placeholder="Cloud Computing, React, Docker..."
                    />
                  </div>
                </form>
              </div>

              <div className="p-3 sm:p-4 border-t-2 border-base-content bg-base-200 shrink-0 flex items-center justify-between gap-3">
                {formError ? (
                  <p className="text-error text-xs font-mono font-bold flex items-center gap-1 truncate">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />{formError}
                  </p>
                ) : <span />}
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-4 py-2 border border-base-content/40 font-mono text-xs font-bold uppercase hover:bg-base-300 transition-colors"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    form="certForm"
                    disabled={isSubmitting}
                    className="bg-primary text-primary-content border-2 border-base-content px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-[2px_2px_0_0_currentColor] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none hover:brightness-110 transition-all disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? 'SAVING...' : 'SAVE_CERTIFICATION'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-base-100 border-2 border-base-content shadow-[6px_6px_0_0_currentColor] max-w-sm w-full p-5 text-center"
            >
              <div className="w-12 h-12 bg-error/10 border border-error text-error flex items-center justify-center mx-auto mb-3">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-mono font-bold text-base-content uppercase tracking-wider mb-1">
                DELETE_CERTIFICATION?
              </h3>
              <p className="text-xs font-mono text-base-content/60 mb-5">
                Permanently purge <span className="text-base-content font-bold">{certificationToDelete?.title}</span>?
              </p>
              <div className="flex gap-2">
                <button 
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 py-2 bg-base-200 border border-base-content/40 font-mono text-xs font-bold uppercase hover:bg-base-300 transition-colors"
                >
                  CANCEL
                </button>
                <button 
                  onClick={handleDelete}
                  className="flex-1 py-2 bg-error text-base-100 border border-base-content font-mono text-xs font-bold uppercase hover:brightness-110 transition-all shadow-[2px_2px_0_0_currentColor]"
                >
                  CONFIRM
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
