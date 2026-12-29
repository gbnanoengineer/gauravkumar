'use client'

import { useState } from 'react'
import Image from 'next/image'
import { FiGithub, FiLinkedin, FiDownload } from 'react-icons/fi'
import ResumePreview from '@/components/ResumePreview'
import PortfolioScene from '@/components/PortfolioScene'

export default function Hero({ contact }) {
  const [photo, setPhoto] = useState(true)
  const social = contact?.social || contact || {}
  return (
    <section id="home" className="pf-home">
      <article>
        <small className="pf-status">Available for New Opportunities</small>
        <h1>Gaurav Kumar<span>.</span></h1>
        <h2>Software Architect × AI Engineer</h2>
        <p>{contact?.description || 'Crafting sophisticated digital experiences with precise engineering. Specializing in scalable architecture, intelligent systems, and modern web development.'}</p>
        <div className="pf-actions">
          <a href="#projects" className="pf-primary">View projects ↓</a>
          <a href="#contact" className="pf-secondary">Get in touch ↗</a>
          {social.github && <a aria-label="GitHub" href={social.github} target="_blank" rel="noreferrer"><FiGithub /></a>}
          {social.linkedin && <a aria-label="LinkedIn" href={social.linkedin} target="_blank" rel="noreferrer"><FiLinkedin /></a>}
          {contact?.resumeLink && <ResumePreview resumeUrl={contact.resumeLink} onTriggerClick={() => window.open(contact.resumeLink, '_blank', 'noopener,noreferrer')}><FiDownload aria-label="Download résumé" /></ResumePreview>}
        </div>
        <div className="pf-stats"><span>2+ Years Exp</span><span>6+ Projects</span><span>5+ Technologies</span></div>
      </article>
      <figure>
        <div className="pf-stage">
          {photo ? <Image src={contact?.homeImage || "/gaurav.jpg"} alt="Gaurav Kumar" fill sizes="(max-width:760px) 90vw, 42vw" className="pf-photo" /> :
            <><span className="pf-initials" aria-hidden="true">GK</span><PortfolioScene index={0}/></>}
        </div>
        {<figcaption>{['3D','Photo'].map((name,i)=><button key={name} type="button" aria-pressed={photo===Boolean(i)} onClick={()=>setPhoto(Boolean(i))}>{name}</button>)}</figcaption>}
      </figure>
      <div className="pf-stack">{['React / Next.js','Node.js','Python','AI / ML','AWS','Docker'].map(t=><span key={t}>{t}</span>)}</div>
    </section>
  )
}
