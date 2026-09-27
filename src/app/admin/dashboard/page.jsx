'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import AdminProtection from '@/components/AdminProtection';
import { 
  FolderOpen, 
  Code, 
  Award, 
  Mail, 
  BookOpen, 
  TrendingUp, 
  Activity,
  Users,
  ChevronRight,
  Calendar,
  Clock,
  Zap,
  Briefcase,
  Star,
  ArrowUpRight,
  Plus,
  Terminal,
  Layers,
  Sparkles
} from 'lucide-react';

export default function AdminDashboardPage() {
  return (
    <AdminProtection>
      <AdminDashboard />
    </AdminProtection>
  );
}

function AdminDashboard() {
  const { data: session } = useSession();
  const [stats, setStats] = useState({
    projects: 0,
    skills: 0,
    certifications: 0,
    courses: 0,
    experiences: 0,
    awards: 0,
    achievements: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      if (!session) return;
      
      try {
        const fetchPromises = [
          fetch('/api/projects').then(res => res.ok ? res.json() : { projects: [] }).catch(() => ({ projects: [] })),
          fetch('/api/skills').then(res => res.ok ? res.json() : { categories: [] }).catch(() => ({ categories: [] })),
          fetch('/api/certifications').then(res => res.ok ? res.json() : { certifications: [] }).catch(() => ({ certifications: [] })),
          fetch('/api/education').then(res => res.ok ? res.json() : { education: [] }).catch(() => ({ education: [] })),
          fetch('/api/experiences').then(res => res.ok ? res.json() : []).catch(() => []),
          fetch('/api/awards').then(res => res.ok ? res.json() : { awards: [] }).catch(() => ({ awards: [] })),
          fetch('/api/achievements').then(res => res.ok ? res.json() : { achievements: [] }).catch(() => ({ achievements: [] }))
        ];

        const [projectsData, skillsData, certificationsData, educationData, experiencesData, awardsData, achievementsData] = await Promise.all(fetchPromises);
        
        const projects = Array.isArray(projectsData?.projects) ? projectsData.projects : [];
        const skills = Array.isArray(skillsData?.categories) ? skillsData.categories : [];
        const certifications = Array.isArray(certificationsData?.certifications) ? certificationsData.certifications : [];
        const education = Array.isArray(educationData?.education) ? educationData.education : [];
        const experiences = Array.isArray(experiencesData) ? experiencesData : [];
        const awards = Array.isArray(awardsData?.awards) ? awardsData.awards : [];
        const achievements = Array.isArray(achievementsData?.achievements) ? achievementsData.achievements : [];

        const coursesCount = education.filter(item => 
          item.type === 'course' || 
          item.degree?.toLowerCase().includes('course') ||
          item.degree?.toLowerCase().includes('training')
        ).length;
        
        const totalSkills = skills.reduce((total, category) => 
          total + (Array.isArray(category?.skills) ? category.skills.length : 0), 0);

        setStats({
          projects: projects.length,
          skills: totalSkills,
          certifications: certifications.length,
          courses: coursesCount,
          experiences: experiences.length,
          awards: awards.length,
          achievements: achievements.length
        });

        let allActivities = [];

        projects.forEach(project => {
          allActivities.push({
            id: project._id || project.id,
            title: project.title,
            subtitle: 'Project Updated',
            date: new Date(project.updatedAt || project.createdAt),
            type: 'project',
            tag: 'PRJ',
            icon: FolderOpen,
          });
        });

        certifications.forEach(cert => {
          allActivities.push({
            id: cert._id || cert.id,
            title: cert.title,
            subtitle: 'Certification Added',
            date: new Date(cert.createdAt || new Date()),
            type: 'certification',
            tag: 'CERT',
            icon: Award,
          });
        });

        achievements.forEach(achievement => {
          allActivities.push({
            id: achievement._id || achievement.id,
            title: achievement.title,
            subtitle: 'Achievement Unlocked',
            date: new Date(achievement.createdAt || new Date()),
            type: 'achievement',
            tag: 'ACHV',
            icon: Star,
          });
        });

        experiences.forEach(exp => {
          allActivities.push({
            id: exp._id,
            title: exp.position,
            subtitle: exp.company,
            date: new Date(exp.createdAt || new Date()),
            type: 'experience',
            tag: 'EXP',
            icon: Briefcase,
          });
        });

        allActivities.sort((a, b) => b.date - a.date);
        setRecentActivity(allActivities.slice(0, 8));

      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    }
    
    fetchStats();
  }, [session]);

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - date) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + "y";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + "mo";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + "d";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + "h";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + "m";
    return "now";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-none animate-spin"></div>
          <span className="font-mono text-xs text-primary font-bold uppercase tracking-widest">LOADING_TELEMETRY...</span>
        </div>
      </div>
    );
  }

  const statItems = [
    { 
      label: 'Projects', 
      value: stats.projects, 
      href: '/admin/projects', 
      icon: FolderOpen,
      color: 'text-blue-400', 
      borderHover: 'hover:border-blue-400',
      badge: 'PROJ',
    },
    { 
      label: 'Skills', 
      value: stats.skills, 
      href: '/admin/skills', 
      icon: Code,
      color: 'text-emerald-400', 
      borderHover: 'hover:border-emerald-400',
      badge: 'SKIL',
    },
    { 
      label: 'Certifications', 
      value: stats.certifications, 
      href: '/admin/certifications', 
      icon: Award,
      color: 'text-purple-400', 
      borderHover: 'hover:border-purple-400',
      badge: 'CERT',
    },
    { 
      label: 'Experience', 
      value: stats.experiences, 
      href: '/admin/experiences', 
      icon: Briefcase,
      color: 'text-amber-400', 
      borderHover: 'hover:border-amber-400',
      badge: 'EXPR',
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 sm:p-5 bg-base-100 border-2 border-base-content shadow-[3px_3px_0_0_currentColor]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-primary font-mono text-xs font-black tracking-widest uppercase">[OVERVIEW]</span>
            <span className="text-base-content/40 font-mono text-xs">//</span>
            <span className="text-base-content/60 font-mono text-xs uppercase">REALTIME HUD</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-mono font-black uppercase tracking-wider text-base-content mt-0.5">
            SYSTEM_DASHBOARD
          </h1>
        </div>
        
        {/* Status Indicator Pill */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center px-3 py-1 bg-primary/10 border border-primary text-primary text-xs font-mono font-bold uppercase tracking-widest shadow-[2px_2px_0_0_var(--color-primary)]">
            <span className="relative flex h-2 w-2 mr-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            SYSTEM_OPERATIONAL
          </div>
        </div>
      </div>

      {/* 2x2 on Mobile, 4-col on Desktop Bento Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {statItems.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link href={stat.href} key={stat.label} className="group block">
              <div className={`p-3.5 sm:p-5 bg-base-100 border-2 border-base-content shadow-[3px_3px_0_0_currentColor] group-hover:shadow-[1px_1px_0_0_currentColor] group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-all duration-150 relative overflow-hidden flex flex-col justify-between h-full min-h-[110px] sm:min-h-[130px] ${stat.borderHover}`}>
                {/* Top Corner Icon + Directional Arrow */}
                <div className="flex items-center justify-between mb-2">
                  <div className={`p-1.5 sm:p-2 border border-base-content/60 bg-base-200 ${stat.color}`}>
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-mono font-bold text-base-content/40 tracking-wider">
                      {stat.badge}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-base-content/50 group-hover:text-primary transition-colors" />
                  </div>
                </div>

                {/* Metric Value & Label */}
                <div>
                  <div className="text-2xl sm:text-3xl lg:text-4xl font-mono font-black tracking-wider text-base-content leading-none mb-1">
                    {String(stat.value).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] sm:text-xs font-mono font-bold uppercase tracking-widest text-base-content/60 group-hover:text-primary transition-colors truncate">
                    [{stat.label}]
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Grid: Quick Actions + Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        
        {/* Quick Actions (Compact Cyber HUD) */}
        <div className="lg:col-span-1 bg-base-100 border-2 border-base-content p-4 sm:p-5 shadow-[3px_3px_0_0_currentColor] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 pb-2 border-b-2 border-base-content/60">
              <h2 className="font-mono text-xs sm:text-sm font-black uppercase tracking-wider text-base-content flex items-center gap-2">
                <Zap className="w-4 h-4 text-warning fill-warning" />
                <span>QUICK_DISPATCH</span>
              </h2>
              <span className="text-[10px] font-mono text-base-content/40">HUD</span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
              {[
                { label: 'NEW_PROJECT', href: '/admin/projects', icon: FolderOpen, color: 'text-blue-400' },
                { label: 'ADD_EXPERIENCE', href: '/admin/experiences', icon: Briefcase, color: 'text-amber-400' },
                { label: 'ADD_SKILL', href: '/admin/skills', icon: Code, color: 'text-emerald-400' },
                { label: 'ADD_CERT', href: '/admin/certifications', icon: Award, color: 'text-purple-400' },
              ].map((action) => (
                <Link key={action.label} href={action.href} className="block group">
                  <div className="flex items-center justify-between p-2.5 border border-base-content/60 bg-base-200/50 hover:bg-base-200 hover:border-primary transition-all shadow-[2px_2px_0_0_currentColor] active:shadow-none active:translate-x-0.5 active:translate-y-0.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <action.icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${action.color}`} />
                      <span className="font-mono text-[11px] sm:text-xs font-bold uppercase tracking-wider text-base-content truncate">
                        {action.label}
                      </span>
                    </div>
                    <Plus className="w-3.5 h-3.5 text-base-content/40 group-hover:text-primary transition-colors shrink-0" />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-base-content/30">
            <Link href="/admin/contact" className="block group">
              <div className="flex items-center justify-between p-2.5 border border-primary/60 bg-primary/10 text-primary hover:bg-primary hover:text-base-100 transition-all font-mono text-xs font-bold uppercase tracking-wider shadow-[2px_2px_0_0_var(--color-primary)] active:shadow-none active:translate-x-0.5 active:translate-y-0.5">
                <span className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5" />
                  <span>EDIT_CONTACT</span>
                </span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </Link>
          </div>
        </div>

        {/* System Activity Feed (Compact Timeline) */}
        <div className="lg:col-span-2 bg-base-100 border-2 border-base-content p-4 sm:p-5 shadow-[3px_3px_0_0_currentColor]">
          <div className="flex items-center justify-between mb-3 pb-2 border-b-2 border-base-content/60">
            <h2 className="font-mono text-xs sm:text-sm font-black uppercase tracking-wider text-base-content flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              <span>SYSTEM_ACTIVITY</span>
            </h2>
            <div className="px-2 py-0.5 bg-base-200 border border-base-content text-[10px] font-mono font-bold text-base-content uppercase tracking-widest">
              LATEST_{recentActivity.length}
            </div>
          </div>

          {recentActivity.length > 0 ? (
            <div className="space-y-2">
              {recentActivity.map((activity, index) => {
                const Icon = activity.icon;
                return (
                  <div
                    key={`${activity.type}-${activity.id}-${index}`}
                    className="flex items-center justify-between p-2.5 sm:p-3 border border-base-content/40 bg-base-200/40 hover:bg-base-200 hover:border-primary/80 transition-all gap-2.5 group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`p-1.5 border border-base-content/60 shrink-0 ${
                        activity.type === 'project' ? 'text-blue-400 bg-blue-500/10' :
                        activity.type === 'certification' ? 'text-purple-400 bg-purple-500/10' :
                        activity.type === 'achievement' ? 'text-yellow-400 bg-yellow-500/10' :
                        'text-emerald-400 bg-emerald-500/10'
                      }`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] font-mono font-bold px-1 bg-base-100 border border-base-content/40 text-base-content/70">
                            {activity.tag}
                          </span>
                          <h3 className="font-mono text-xs font-bold text-base-content uppercase truncate">
                            {activity.title}
                          </h3>
                        </div>
                        <p className="text-[10px] font-mono text-base-content/50 uppercase truncate mt-0.5">
                          {activity.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="text-[10px] font-mono font-bold text-base-content/60 px-2 py-0.5 border border-base-content/30 bg-base-100 shrink-0 whitespace-nowrap">
                      {getTimeAgo(activity.date)}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-base-content/40 bg-base-200/30 border border-dashed border-base-content/40">
              <Activity className="w-6 h-6 mb-2 opacity-50" />
              <p className="text-xs font-mono font-bold uppercase tracking-widest">NO_ACTIVITY_LOGS</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
