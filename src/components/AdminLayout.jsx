'use client'

import { useSession, signOut } from 'next-auth/react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  LayoutDashboard, 
  FolderOpen, 
  Code, 
  Award, 
  BookOpen, 
  Mail, 
  LogOut, 
  Menu, 
  X,
  User,
  Settings,
  Image,
  Users,
  ExternalLink,
  Eye,
  Briefcase,
  Trophy,
  Star,
  Search,
  Bell,
  ChevronDown,
  Shield,
  Layers,
  Sparkles
} from 'lucide-react'
import AdminProtection from './AdminProtection'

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
  const router = useRouter()
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showPortfolioModal, setShowPortfolioModal] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showUserMenu, setShowUserMenu] = useState(false)

  // Get all items for search
  const allItems = sidebarItems.flatMap(section => section.items)
  
  // Filter items based on search
  const filteredItems = searchQuery 
    ? allItems.filter(item => 
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : []

  // Get current page title
  const getCurrentPageTitle = () => {
    const currentItem = allItems.find(item => item.href === pathname)
    return currentItem?.name || 'Admin Panel'
  }

  // ESC key handler for closing modals
  useEffect(() => {
    const handleEscKey = (event) => {
      if (event.key === 'Escape') {
        if (showPortfolioModal) setShowPortfolioModal(false)
        if (showUserMenu) setShowUserMenu(false)
        if (searchQuery) setSearchQuery('')
        if (sidebarOpen) setSidebarOpen(false)
      }
    }

    const handleClickOutside = (event) => {
      if (showUserMenu && !event.target.closest('.user-menu')) {
        setShowUserMenu(false)
      }
    }

    document.addEventListener('keydown', handleEscKey)
    document.addEventListener('click', handleClickOutside)
    return () => {
      document.removeEventListener('keydown', handleEscKey)
      document.removeEventListener('click', handleClickOutside)
    }
  }, [showPortfolioModal, showUserMenu, searchQuery, sidebarOpen])

  // Close sidebar on pathname change
  useEffect(() => {
    setSidebarOpen(false)
  }, [pathname])

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/' })
  }

  const handlePortfolioClick = () => {
    setShowPortfolioModal(true)
  }

  const openPortfolio = (newTab = false) => {
    const portfolioUrl = '/'
    if (newTab) {
      window.open(portfolioUrl, '_blank', 'noopener,noreferrer')
    } else {
      window.location.href = portfolioUrl
    }
    setShowPortfolioModal(false)
  }

  const isMoreActive = !mobileDockItems.some(item => item.href === pathname)

  return (
    <AdminProtection>
      <div className="h-screen bg-base-200 flex overflow-hidden font-sans">
        {/* Sidebar Desktop & Mobile Slide-over */}
        <aside className={`fixed inset-y-0 left-0 z-50 w-72 sm:w-80 bg-base-100 border-r-2 border-base-content flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
          sidebarOpen ? 'translate-x-0 shadow-[10px_0_30px_rgba(0,0,0,0.5)]' : '-translate-x-full'
        }`}>
          {/* Sidebar Header */}
          <div className="flex items-center justify-between h-16 px-5 border-b-2 border-base-content bg-base-100 shrink-0">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary/20 border-2 border-primary flex items-center justify-center text-primary shadow-[2px_2px_0_0_currentColor]">
                <Shield className="w-4 h-4 text-primary" />
              </div>
              <div>
                <div className="text-base font-mono font-black uppercase tracking-wider text-base-content flex items-center gap-2">
                  <span>SYS_ADMIN</span>
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                </div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-primary font-bold">
                  CONTROL_INTERFACE v2.5
                </div>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 border border-base-content/40 bg-base-200 text-base-content hover:bg-base-content hover:text-base-100 transition-colors"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Search Bar */}
          <div className="p-3 border-b-2 border-base-content/60 bg-base-200/50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-base-content/50" />
              <input
                type="text"
                placeholder="SEARCH_MODULES..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-base-100 border border-base-content/40 text-xs font-mono placeholder-base-content/40 focus:outline-none focus:border-primary focus:shadow-[2px_2px_0_0_var(--color-primary)] transition-all"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-base-content/50 hover:text-base-content"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            
            {/* Search Results Dropdown */}
            {searchQuery && (
              <div className="absolute left-3 right-3 top-28 bg-base-100 border-2 border-base-content shadow-[4px_4px_0_0_currentColor] z-50 max-h-60 overflow-y-auto">
                {filteredItems.length > 0 ? (
                  filteredItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => {
                          setSearchQuery('')
                          setSidebarOpen(false)
                        }}
                        className="flex items-center px-3 py-2.5 hover:bg-primary hover:text-base-100 transition-colors border-b border-base-content/20 last:border-b-0 group"
                      >
                        <Icon className="h-4 w-4 mr-2.5 text-base-content group-hover:text-base-100" />
                        <div>
                          <div className="text-xs font-mono font-bold uppercase">{item.name}</div>
                          <div className="text-[10px] font-mono text-base-content/60 group-hover:text-base-100/80">{item.description}</div>
                        </div>
                      </Link>
                    )
                  })
                ) : (
                  <div className="px-3 py-3 text-xs font-mono text-base-content/60 uppercase">NO_MODULE_FOUND</div>
                )}
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto p-3 space-y-4">
            {sidebarItems.map((section) => (
              <div key={section.category} className="space-y-1">
                <div className="flex items-center justify-between px-2 py-1">
                  <span className="font-mono text-[10px] font-black text-base-content/50 uppercase tracking-widest">
                    // {section.category}
                  </span>
                  <span className="h-px flex-1 bg-base-content/20 ml-2"></span>
                </div>
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const Icon = item.icon
                    const isActive = pathname === item.href
                    
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={`group flex items-center px-3 py-2.5 font-mono text-xs border transition-all duration-150 ${
                          isActive
                            ? 'bg-primary/10 border-primary text-primary font-bold shadow-[2px_2px_0_0_var(--color-primary)]'
                            : 'border-transparent text-base-content/80 hover:text-base-content hover:border-base-content/40 hover:bg-base-200'
                        }`}
                      >
                        <Icon className={`mr-2.5 h-4 w-4 shrink-0 transition-transform ${
                          isActive ? 'text-primary' : 'text-base-content/60 group-hover:text-primary group-hover:scale-110'
                        }`} />
                        <div className="flex-1 min-w-0">
                          <div className={`truncate uppercase tracking-wider ${isActive ? 'font-bold text-primary' : 'font-medium'}`}>
                            {item.name}
                          </div>
                        </div>
                        {isActive && (
                          <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse ml-2 shrink-0"></span>
                        )}
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Sidebar Footer */}
          <div className="border-t-2 border-base-content p-3 bg-base-200/50 space-y-2">
            <button
              onClick={handlePortfolioClick}
              className="w-full flex items-center justify-between px-3 py-2.5 font-mono text-xs font-bold uppercase tracking-wider border border-base-content bg-base-100 hover:bg-primary hover:text-base-100 hover:border-primary shadow-[2px_2px_0_0_currentColor] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
            >
              <span className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                <span>VIEW_PORTFOLIO</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
            <div className="flex items-center justify-between px-2 pt-1 text-[10px] font-mono text-base-content/50 uppercase">
              <span>ADMIN_CONSOLE</span>
              <span>NODE_OK</span>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col h-full bg-base-200 overflow-hidden">
          {/* Top Bar Header */}
          <header className="bg-base-100 border-b-2 border-base-content shrink-0 z-30 h-14 sm:h-16 px-3 sm:px-6 flex items-center justify-between">
            <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
              {/* Hamburger Button for Mobile Drawer */}
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 border border-base-content bg-base-200 hover:bg-primary hover:text-base-100 shadow-[2px_2px_0_0_currentColor] active:shadow-none active:translate-x-0.5 active:translate-y-0.5 transition-all shrink-0"
                aria-label="Open sidebar"
              >
                <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
              
              <div className="flex items-center space-x-2 min-w-0">
                <span className="hidden sm:inline-block font-mono text-xs text-primary font-bold tracking-widest uppercase">
                  SYS://
                </span>
                <h1 className="text-sm sm:text-base md:text-lg font-mono font-black uppercase tracking-wider text-base-content truncate">
                  {getCurrentPageTitle()}
                </h1>
                <span className="hidden md:inline-flex items-center px-2 py-0.5 bg-primary/10 border border-primary text-primary text-[10px] font-mono font-bold tracking-widest uppercase">
                  ACTIVE
                </span>
              </div>
            </div>
            
            {/* Right Tools */}
            <div className="flex items-center space-x-2 sm:space-x-4 shrink-0">
              {/* Live Portfolio Shortcut Button */}
              <button 
                onClick={handlePortfolioClick}
                title="View live portfolio"
                className="flex items-center gap-1.5 px-2.5 py-1.5 border border-base-content bg-base-100 hover:bg-base-content hover:text-base-100 font-mono text-xs font-bold uppercase tracking-wider shadow-[2px_2px_0_0_currentColor] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
              >
                <Eye className="h-3.5 w-3.5 text-primary" />
                <span className="hidden md:inline">PORTFOLIO</span>
              </button>

              {/* User Menu */}
              <div className="relative user-menu">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-2 p-1.5 border border-base-content bg-base-100 shadow-[2px_2px_0_0_currentColor] hover:border-primary active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
                >
                  <div className="w-6 h-6 sm:w-7 sm:h-7 bg-primary border border-base-content flex items-center justify-center font-mono font-bold text-xs text-primary-content">
                    {session?.user?.username ? session.user.username[0].toUpperCase() : 'A'}
                  </div>
                  <div className="hidden sm:block text-left font-mono">
                    <div className="text-xs font-bold uppercase text-base-content leading-tight">
                      {session?.user?.username || 'Admin'}
                    </div>
                  </div>
                  <ChevronDown className={`h-3.5 w-3.5 text-base-content transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`} />
                </button>

                {/* User Dropdown */}
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-56 sm:w-64 bg-base-100 border-2 border-base-content shadow-[6px_6px_0_0_currentColor] z-50">
                    <div className="p-3 bg-base-200 border-b-2 border-base-content">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 bg-primary border border-base-content flex items-center justify-center shadow-[2px_2px_0_0_currentColor]">
                          <User className="h-5 w-5 text-primary-content" />
                        </div>
                        <div className="font-mono min-w-0">
                          <div className="text-xs font-bold uppercase text-base-content truncate">{session?.user?.username || 'Admin'}</div>
                          <div className="text-[10px] text-base-content/60 truncate">{session?.user?.email || 'admin@portfolio'}</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-2 space-y-1 font-mono text-xs">
                      <button
                        onClick={handlePortfolioClick}
                        className="w-full flex items-center px-3 py-2 font-bold uppercase border border-transparent hover:border-base-content hover:bg-base-200 transition-colors text-left"
                      >
                        <Eye className="mr-2 h-3.5 w-3.5" />
                        [VIEW_PORTFOLIO]
                      </button>
                      <button
                        onClick={handleSignOut}
                        className="w-full flex items-center px-3 py-2 font-bold uppercase border border-error/40 text-error hover:bg-error hover:text-base-100 transition-colors text-left"
                      >
                        <LogOut className="mr-2 h-3.5 w-3.5" />
                        [SIGN_OUT]
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Page Content Scrollable Area */}
          <main className="flex-1 overflow-y-auto pb-24 lg:pb-8">
            <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto">
              {children}
            </div>
          </main>

          {/* Mobile Bottom Dock Navigation Bar */}
          <nav className="fixed bottom-0 inset-x-0 z-40 bg-base-100/95 backdrop-blur-md border-t-2 border-base-content lg:hidden shadow-[0_-4px_16px_rgba(0,0,0,0.3)]">
            <div className="grid grid-cols-5 h-16 items-center px-1">
              {mobileDockItems.map((dockItem) => {
                const Icon = dockItem.icon
                const isActive = pathname === dockItem.href
                return (
                  <Link
                    key={dockItem.name}
                    href={dockItem.href}
                    className={`flex flex-col items-center justify-center h-full py-1 transition-all relative ${
                      isActive ? 'text-primary font-bold' : 'text-base-content/60 hover:text-base-content'
                    }`}
                  >
                    {isActive && (
                      <span className="absolute top-0 inset-x-4 h-0.5 bg-primary shadow-[0_0_8px_var(--color-primary)]"></span>
                    )}
                    <Icon className={`w-5 h-5 mb-0.5 transition-transform ${isActive ? 'scale-110 text-primary' : ''}`} />
                    <span className="text-[10px] font-mono tracking-tight uppercase truncate">
                      {dockItem.name}
                    </span>
                  </Link>
                )
              })}

              {/* More / Menu Drawer Button */}
              <button
                onClick={() => setSidebarOpen(true)}
                className={`flex flex-col items-center justify-center h-full py-1 transition-all relative ${
                  isMoreActive ? 'text-primary font-bold' : 'text-base-content/60 hover:text-base-content'
                }`}
              >
                {isMoreActive && (
                  <span className="absolute top-0 inset-x-4 h-0.5 bg-primary shadow-[0_0_8px_var(--color-primary)]"></span>
                )}
                <Menu className={`w-5 h-5 mb-0.5 transition-transform ${isMoreActive ? 'scale-110 text-primary' : ''}`} />
                <span className="text-[10px] font-mono tracking-tight uppercase truncate">
                  More
                </span>
              </button>
            </div>
          </nav>
        </div>

        {/* Sidebar Overlay on Mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Portfolio Confirmation Modal */}
        {showPortfolioModal && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-base-100 border-2 border-base-content p-6 w-full max-w-sm shadow-[8px_8px_0_0_currentColor]">
              <div className="text-center font-mono">
                <div className="mx-auto flex items-center justify-center h-12 w-12 border-2 border-base-content bg-primary text-primary-content shadow-[3px_3px_0_0_currentColor] mb-4">
                  <Eye className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold uppercase tracking-wider text-base-content mb-1">
                  [VIEW_PORTFOLIO]
                </h3>
                <p className="text-[11px] uppercase text-base-content/70 mb-5">
                  Choose launch destination:
                </p>
                <div className="space-y-2.5">
                  <button
                    onClick={() => openPortfolio(true)}
                    className="w-full border-2 border-base-content bg-primary text-primary-content py-2.5 px-4 shadow-[3px_3px_0_0_currentColor] active:shadow-none active:translate-x-0.5 active:translate-y-0.5 hover:brightness-110 transition-all flex items-center justify-center font-bold text-xs uppercase tracking-wider"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    OPEN_IN_NEW_TAB
                  </button>
                  <button
                    onClick={() => openPortfolio(false)}
                    className="w-full border-2 border-base-content bg-base-200 text-base-content py-2.5 px-4 shadow-[3px_3px_0_0_currentColor] active:shadow-none active:translate-x-0.5 active:translate-y-0.5 hover:bg-base-300 transition-all flex items-center justify-center font-bold text-xs uppercase tracking-wider"
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    OPEN_IN_CURRENT_TAB
                  </button>
                  <button
                    onClick={() => setShowPortfolioModal(false)}
                    className="w-full border border-base-content/40 bg-base-100 text-base-content/70 py-2 px-4 hover:bg-base-200 transition-colors font-bold text-xs uppercase tracking-wider"
                  >
                    CANCEL
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminProtection>
  )
}
