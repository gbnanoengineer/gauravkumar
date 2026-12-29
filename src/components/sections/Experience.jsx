'use client'

import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiBriefcase, FiCalendar, FiMapPin, FiGlobe } from 'react-icons/fi'
import SectionHeading from '@/components/ui/SectionHeading'
import TechBadge from '@/components/ui/TechBadge'
import useFetch from '@/hooks/useFetch'
import { optimizeImageUrl } from '@/utils/imageOptimization'

const ExperienceModal = ({ isOpen, onClose, exp }) => {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    
    if (isOpen) {
      window.addEventListener('keydown', handleKey)
      document.body.style.overflow = 'hidden'
    }
    
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {(isOpen && exp) && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100]"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            className="fixed inset-0 z-[100] overflow-y-auto"
            onClick={onClose}
          >
            <div className="min-h-screen px-4 flex items-center justify-center py-8 pointer-events-none">
              <div 
                className="relative bg-base-300/95 backdrop-blur-md border border-base-content/20 shadow-[0_0_50px_rgba(255,175,211,0.1)] max-w-4xl w-full p-8 pointer-events-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={onClose}
                  className="group absolute top-4 right-4 z-10 inline-flex items-center justify-center px-4 py-2 bg-base-100 border-2 border-base-content/50 text-base-content font-mono text-xs font-bold uppercase tracking-widest transition-all duration-200 shadow-[3px_3px_0px_0px_currentColor] hover:shadow-none hover:translate-x-[3px] hover:translate-y-[3px]"
                >
                  CLOSE
                </button>

                <div className="mb-6 mt-4 md:mt-0 flex items-start gap-4">
                  {exp.companyLogo && (
                    <img
                      src={optimizeImageUrl(exp.companyLogo, { width: 100 })}
                      alt={`${exp.company} logo`}
                      className="w-14 h-14 object-contain bg-base-100 border border-base-content/20 p-1.5 shrink-0"
                    />
                  )}
                  <div>
                    <h2 className="text-3xl font-display font-black uppercase text-base-content mb-2">{exp.position}</h2>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-primary font-mono text-sm tracking-widest">{exp.company}</span>
                      {exp.companyWebsite && (
                        <a
                          href={exp.companyWebsite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-mono text-base-content/50 hover:text-primary transition-colors"
                        >
                          <FiGlobe className="w-3 h-3" /> WEBSITE
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-xs font-mono text-base-content/60 mb-8 pb-4 border-b border-base-content/10">
                  <div className="flex items-center gap-1.5 bg-base-200/50 px-2 py-1">
                    <FiCalendar className="w-3 h-3" />
                    <span>
                      {new Date(exp.startDate).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })} - 
                      {exp.endDate ? new Date(exp.endDate).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : ' Present'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 px-2 py-1">
                    <FiMapPin className="w-3 h-3" />
                    {exp.location}
                  </div>
                </div>

                <div className="space-y-8">
                  <p className="text-base-content/80 leading-relaxed font-mono text-sm">{exp.description}</p>
                  
                  {exp.responsibilities?.length > 0 && (
                    <div>
                      <h3 className="text-xs font-mono text-primary uppercase tracking-widest mb-4">[ SYS.RESPONSIBILITIES ]</h3>
                      <div className="space-y-3">
                        {exp.responsibilities.map((item, i) => (
                          <div key={i} className="flex items-start gap-3 text-sm font-mono text-base-content/70">
                            <div className="mt-1 shrink-0 text-primary/50">›</div>
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {exp.technologies?.length > 0 && (
                    <div>
                      <h3 className="text-xs font-mono text-primary uppercase tracking-widest mb-4">[ SYS.TECHNOLOGIES ]</h3>
                      <div className="flex flex-wrap gap-2">
                        {exp.technologies.map((tech, i) => (
                          <TechBadge key={i} variant="neutral">{tech}</TechBadge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  )
}

const month = value => value ? new Date(value).toLocaleDateString('en-US', {month:'short',year:'numeric',timeZone:'UTC'}) : 'Present'

function ExperienceCard({exp,onInspect}) {
  return <article className="pf-job">
    <small>{month(exp.startDate)} – {month(exp.endDate)}</small>
    <div>
      <h3><button onClick={()=>onInspect(exp)}>{exp.position} ↗</button></h3>
      <div className="pf-company">
        {exp.companyLogo && <img src={optimizeImageUrl(exp.companyLogo,{width:80})} alt="" width="26" height="26"/>}
        {exp.companyWebsite ? <a href={exp.companyWebsite} target="_blank" rel="noreferrer">{exp.company} ↗</a> : exp.company}
        {exp.location && <span> · {exp.location}</span>}
      </div>
      <p>{exp.description}</p>
      <div className="pf-tags">{exp.technologies?.map(t=><span key={t}>{t}</span>)}</div>
      <button className="pf-details" onClick={()=>onInspect(exp)}>View responsibilities ↗</button>
    </div>
  </article>
}

const Experience = () => {
  const [selectedExp, setSelectedExp] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const containerRef = useRef(null)

  const { data, loading, error } = useFetch('/api/experiences', { revalidate: 600000 })
  const experiences = Array.isArray(data) ? data : []

  const openModal = (exp) => {
    setSelectedExp(exp)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    // small delay to allow exit animation before clearing data
    setTimeout(() => setSelectedExp(null), 300)
  }

  if (loading) {
    return (
      <section className="py-20 min-h-screen flex items-center justify-center">
        <div className="loading loading-spinner loading-lg text-primary"></div>
      </section>
    )
  }

  if (error) {
    return null 
  }

  return (
    <section className="py-20 relative overflow-hidden" id="experience" ref={containerRef}>
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 opacity-20">
        
        
      </div>

      <div className="container mx-auto px-4 sm:px-6">
        <SectionHeading
          icon={FiBriefcase}
          eyebrow="Career Path"
          title="Professional Experience"
        />

        {experiences.length ? experiences.map((exp,index)=><ExperienceCard key={exp._id || index} exp={exp} onInspect={openModal}/>) : <p>No experience records found.</p>}
      </div>

      <ExperienceModal 
        isOpen={isModalOpen}
        onClose={closeModal}
        exp={selectedExp}
      />
    </section>
  )
}

export default Experience
