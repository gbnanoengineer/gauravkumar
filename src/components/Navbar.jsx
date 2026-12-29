'use client'

import { useTheme } from './theme-provider'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect, useCallback } from 'react'
import { FaSun, FaMoon } from 'react-icons/fa'
import { FiMenu, FiX } from 'react-icons/fi'
import useFetch from '@/hooks/useFetch'
import ResumePreview from './ResumePreview'

// Throttle function for performance optimization
const throttle = (func, limit) => {
  let lastFunc;
  let lastRan;
  return function() {
    const context = this;
    const args = arguments;
    if (!lastRan) {
      func.apply(context, args);
      lastRan = Date.now();
    } else {
      clearTimeout(lastFunc);
      lastFunc = setTimeout(function() {
        if ((Date.now() - lastRan) >= limit) {
          func.apply(context, args);
          lastRan = Date.now();
        }
      }, limit - (Date.now() - lastRan));
    }
  }
}

// Custom hook for section detection
const useActiveSection = () => {
  const [activeSection, setActiveSection] = useState('')

  useEffect(() => {
    const updateActiveSection = throttle(() => {
      // Query sections inside the handler to catch dynamically loaded components
      const sections = Array.from(document.querySelectorAll('section[id]'));
      const scrollPosition = window.scrollY + window.innerHeight / 3; // Trigger slightly earlier
      let currentSection = '';

      for (const section of sections) {
        const sectionTop = section.offsetTop;
        const sectionBottom = sectionTop + section.offsetHeight;

        if (scrollPosition >= sectionTop && scrollPosition <= sectionBottom) {
          if (section.id === 'contact' && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 100) {
            currentSection = 'contact';
          } else {
            currentSection = section.id;
          }
          break;
        }
      }
      
      setActiveSection(currentSection);
    }, 100);

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection, { passive: true });
    
    // Also run periodically for a few seconds to catch dynamic imports loading
    const intervalId = setInterval(updateActiveSection, 1000);
    setTimeout(() => clearInterval(intervalId), 10000);

    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
      clearInterval(intervalId);
    };
  }, []); // Empty dependency array to prevent constant re-binding

  return activeSection;
}

const ThemeToggle = ({ toggleTheme, theme }) => (
  <motion.button
    onClick={() => toggleTheme()}
    className="w-10 h-10 flex items-center justify-center border-2 border-base-content/20 bg-base-100 text-base-content hover:border-primary hover:text-primary shadow-none hover:shadow-[4px_4px_0px_0px_currentColor] hover:-translate-y-1 hover:-translate-x-1 transition-all"
    whileTap={{ scale: 0.95 }}
    aria-label="Toggle theme"
  >
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={theme}
        initial={{ opacity: 0, rotate: -45, scale: 0.8 }}
        animate={{ opacity: 1, rotate: 0, scale: 1 }}
        exit={{ opacity: 0, rotate: 45, scale: 0.8 }}
        transition={{ duration: 0.2 }}
      >
        {theme === 'dark' ? (
          <FaSun className="w-5 h-5 text-primary" />
        ) : (
          <FaMoon className="w-5 h-5 text-base-content" />
        )}
      </motion.div>
    </AnimatePresence>
  </motion.button>
)

export default function Navbar() {
  const { theme, toggleTheme } = useTheme()
  const activeSection = useActiveSection()
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [currentSection, setCurrentSection] = useState('')
  const { data: contactData, loading, error } = useFetch('/api/contact')

  const navItems = [
    { href: '#home', label: 'Home', id: 'home' },
    { href: '#experience', label: 'Experience', id: 'experience' },
    { href: '#projects', label: 'Projects', id: 'projects' },
    { href: '#skills', label: 'Skills', id: 'skills' },
    { href: '#education', label: 'Education', id: 'education' },
    { href: '#certifications', label: 'Certifications', id: 'certifications' },
    { href: '#achievements', label: 'Achievements', id: 'achievements' },
    { href: '#contact', label: 'Contact', id: 'contact' }
  ]

  const downloadResume = () => {
    if (contactData && contactData.resumeLink) {
      window.open(contactData.resumeLink, '_blank', 'noopener,noreferrer')
    } else if (!loading && !error) {
      console.warn('Resume link not available')
    }
  }

  useEffect(() => {
    const handleScroll = throttle(() => {
      setIsScrolled(window.scrollY > 20);
    }, 50);

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = useCallback((e, href) => {
    e.preventDefault();
    setIsOpen(false);

    const element = document.querySelector(href);
    if (element) {
      const yOffset = -80;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;

      const sectionId = href.replace('#', '');
      setCurrentSection(sectionId);

      requestAnimationFrame(() => {
        window.scrollTo({ top: y, behavior: 'smooth' });
      });
    }
  }, []);

  useEffect(() => {
    if (activeSection) setCurrentSection(activeSection)
  }, [activeSection])

  return (
    <header className="pf-header" data-scrolled={isScrolled} onKeyDown={e=>{if(e.key==='Escape')setIsOpen(false)}}>
      <div className="pf-bar">
        <a className="pf-logo" href="#home" onClick={e=>handleNavClick(e,'#home')}><b>GK</b> Gaurav Kumar</a>
        <nav id="pf-menu" className={isOpen?'is-open':''}>
          {navItems.map(item=><a key={item.id} href={item.href} aria-current={currentSection===item.id?'location':undefined} onClick={e=>handleNavClick(e,item.href)}>{item.label}</a>)}
        </nav>
        <ThemeToggle theme={theme} toggleTheme={toggleTheme}/>
        <ResumePreview resumeUrl={contactData?.resumeLink} onTriggerClick={downloadResume} disabled={loading || !!error || !contactData?.resumeLink} triggerClassName="pf-primary">Résumé ↗</ResumePreview>
        <button className="pf-menu" aria-label="Toggle navigation" aria-controls="pf-menu" aria-expanded={isOpen} onClick={()=>setIsOpen(v=>!v)}>{isOpen?<FiX/>:<FiMenu/>}</button>
      </div>
    </header>
  )
}
