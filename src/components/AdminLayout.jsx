'use client'

import { useSession, signOut } from 'next-auth/react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { LayoutDashboard, FolderOpen, Code, Award, BookOpen, Mail, LogOut, Menu, X, Users, ExternalLink, Briefcase, Trophy, Star, Search, ChevronDown, Sun, Moon, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import AdminProtection from './AdminProtection'
import { useTheme } from './theme-provider'

const sidebarItems = [
  {
    category: 'Overview',
    items: [
      {
        name: 'Dashboard',
        href: '/admin/dashboard',
        icon: LayoutDashboard,
        description: 'Overview and analytics'
      }
    ]
  },
  {
    category: 'Content Management',
    items: [
      {
        name: 'Experiences',
        href: '/admin/experiences',
        icon: Briefcase,
        description: 'Manage work experience'
      },
      {
        name: 'Projects',
        href: '/admin/projects',
        icon: FolderOpen,
        description: 'Manage project portfolio'
      },
      {
        name: 'Skills',
        href: '/admin/skills',
        icon: Code,
        description: 'Technical skills'
      },
      {
        name: 'Education',
        href: '/admin/education',
        icon: BookOpen,
        description: 'Educational background'
      },
      {
        name: 'Courses',
        href: '/admin/courses',
        icon: BookOpen,
        description: 'Course certifications'
      }
    ]
  },
  {
    category: 'Recognition',
    items: [
      {
        name: 'Certifications',
        href: '/admin/certifications',
        icon: Award,
        description: 'Professional certifications'
      },
      {
        name: 'Achievements',
        href: '/admin/achievements',
        icon: Star,
        description: 'Notable achievements'
      },
      {
        name: 'Awards',
        href: '/admin/awards',
        icon: Trophy,
        description: 'Awards and honors'
      }
    ]
  },
  {
    category: 'Settings',
    items: [
      {
        name: 'Contact',
        href: '/admin/contact',
        icon: Mail,
        description: 'Contact information & media'
      },
      {
        name: 'Admins',
        href: '/admin/admins',
        icon: Users,
        description: 'Admin management'
      }
    ]
  }
]

// Mobile dock bottom navigation items
const mobileDockItems = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Experience', href: '/admin/experiences', icon: Briefcase },
  { name: 'Projects', href: '/admin/projects', icon: FolderOpen },
  { name: 'Skills', href: '/admin/skills', icon: Code },
]

export default function AdminLayout({ children }) {
  const { data: session } = useSession()
  const pathname = usePathname()
  const { theme, toggleTheme } = useTheme()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [query, setQuery] = useState('')
  const [accountOpen, setAccountOpen] = useState(false)
  const [portfolioOpen, setPortfolioOpen] = useState(false)
  const allItems = sidebarItems.flatMap(group => group.items)
  const title = allItems.find(item => item.href === pathname)?.name || 'Admin panel'
  const username = session?.user?.username || session?.user?.name || 'Admin'
  useEffect(() => { setSidebarOpen(false); setQuery(''); setAccountOpen(false) }, [pathname])
  useEffect(() => {
    const close = event => {
      if (event.key === 'Escape') { setSidebarOpen(false); setAccountOpen(false); setPortfolioOpen(false); setQuery('') }
    }
    const outside = event => { if (!event.target.closest('.cms-account')) setAccountOpen(false) }
    document.addEventListener('keydown', close)
    document.addEventListener('click', outside)
    return () => { document.removeEventListener('keydown', close); document.removeEventListener('click', outside) }
  }, [])
  return (
    <AdminProtection>
      <div className={'cms-shell' + (collapsed ? ' cms-collapsed' : '')}>
        {sidebarOpen && <button className="cms-overlay" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
        <aside className={'cms-sidebar' + (sidebarOpen ? ' cms-open' : '')}>
          <div className="cms-brand">
            <Link href="/admin/dashboard" className="cms-brand-link"><span className="cms-monogram">GK</span><span className="cms-brand-text">Portfolio<span>Content management</span></span></Link>
            <button className="cms-icon cms-desktop" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => { setCollapsed(!collapsed); setQuery('') }}>{collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}</button>
            <button className="cms-icon cms-mobile" aria-label="Close sidebar" onClick={() => setSidebarOpen(false)}><X size={20} /></button>
          </div>
          <div className="cms-search"><Search size={16} /><input aria-label="Find admin pages" placeholder="Find a page…" value={query} onChange={e => setQuery(e.target.value)} />{query && <button aria-label="Clear search" onClick={() => setQuery('')}><X size={16} /></button>}</div>
          <nav aria-label="Admin navigation" className="cms-nav">
            {sidebarItems.map(group => {
              const items = group.items.filter(item => (item.name+' '+item.description).toLowerCase().includes(query.toLowerCase()))
              if (!items.length) return null
              return <div key={group.category} className="cms-group"><p>{group.category}</p>{items.map(({name,href,icon:Icon}) => <Link key={href} href={href} title={name} aria-current={pathname === href ? 'page' : undefined} className="cms-navlink"><Icon size={19} /><span>{name}</span></Link>)}</div>
            })}
            {query && !allItems.some(item => (item.name+' '+item.description).toLowerCase().includes(query.toLowerCase())) && <p className="cms-empty">No matching pages.</p>}
          </nav>
          <button className="cms-preview cms-navlink" onClick={() => setPortfolioOpen(true)}><ExternalLink size={18}/><span>View portfolio</span></button>
        </aside>
        <div className="cms-workspace">
          <header className="cms-topbar">
            <div className="cms-breadcrumb"><button className="cms-icon cms-mobile" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><Menu size={21}/></button><span>Workspace</span><span className="cms-slash">/</span><strong>{title}</strong></div>
            <div className="cms-tools">
              <button className="cms-icon" aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggleTheme}>{theme === 'dark' ? <Sun size={19}/> : <Moon size={19}/>}</button>
              <button className="cms-visit" onClick={() => setPortfolioOpen(true)}><ExternalLink size={16}/> <span>Live site</span></button>
              <div className="cms-account">
                <button className="cms-user" onClick={() => setAccountOpen(!accountOpen)} aria-expanded={accountOpen} aria-label="Account menu"><span className="cms-monogram">{username.charAt(0).toUpperCase()}</span><span>{username}</span><ChevronDown size={15}/></button>
                {accountOpen && <div className="cms-dropdown"><strong>{username}</strong>{session?.user?.email && <p>{session.user.email}</p>}<button onClick={() => { setAccountOpen(false); setPortfolioOpen(true) }}><ExternalLink size={16}/> View portfolio</button><button onClick={() => signOut({ callbackUrl: '/' })}><LogOut size={16}/> Sign out</button></div>}
              </div>
            </div>
          </header>
          <main className="cms-content"><div className="cms-inner">{children}</div></main>
          <nav aria-label="Quick navigation" className="cms-dock">{mobileDockItems.map(({name,href,icon:Icon}) => <Link key={href} href={href} aria-current={pathname===href?'page':undefined}><Icon size={20}/><span>{name}</span></Link>)}<button onClick={() => setSidebarOpen(true)}><Menu size={20}/><span>More</span></button></nav>
        </div>
        {portfolioOpen && <div className="cms-modal-backdrop" onClick={() => setPortfolioOpen(false)}><div className="cms-modal" role="dialog" aria-modal="true" aria-labelledby="portfolio-dialog-title" onClick={e => e.stopPropagation()}><h2 id="portfolio-dialog-title">View portfolio</h2><p>Choose where to open your public website.</p><a href="/" target="_blank" rel="noopener noreferrer" className="cms-primary" onClick={() => setPortfolioOpen(false)}>Open in new tab <ExternalLink size={16}/></a><Link href="/" className="cms-secondary">Open in this tab</Link><button className="cms-secondary" onClick={() => setPortfolioOpen(false)}>Cancel</button></div></div>}
      </div>
    </AdminProtection>
  )
}
