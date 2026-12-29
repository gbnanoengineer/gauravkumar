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
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          <span className="font-mono text-xs text-primary font-bold uppercase tracking-widest">Loading overview…</span>
        </div>
      </div>
    );
  }

  const statItems = [
    ['Projects', stats.projects, '/admin/projects', FolderOpen],
    ['Skills', stats.skills, '/admin/skills', Code],
    ['Certifications', stats.certifications, '/admin/certifications', Award],
    ['Experience', stats.experiences, '/admin/experiences', Briefcase],
    ['Courses', stats.courses, '/admin/courses', BookOpen],
    ['Awards', stats.awards, '/admin/awards', Star],
    ['Achievements', stats.achievements, '/admin/achievements', TrendingUp]
  ];
  return (
    <div>
      <div className="cms-heading">
        <div><h1>Portfolio overview</h1><p>Manage your content and keep your portfolio up to date.</p></div>
        <Link href="/admin/projects" className="cms-primary"><Plus size={17}/> Manage projects</Link>
      </div>
      <div className="cms-stat-grid">
        {statItems.map(([label,value,href,Icon]) => <Link key={href} href={href} className="cms-stat"><div className="cms-stat-top"><span><Icon size={20}/></span><ArrowUpRight size={17}/></div><strong>{value}</strong><p>{label}</p></Link>)}
      </div>
      <div className="cms-dashboard-grid">
        <section className="cms-panel">
          <h2>Quick actions</h2>
          {[
            ['Manage projects','/admin/projects',FolderOpen],['Manage experience','/admin/experiences',Briefcase],['Manage skills','/admin/skills',Code],['Manage certifications','/admin/certifications',Award],['Edit contact and media','/admin/contact',Mail]
          ].map(([label,href,Icon])=><Link key={href} href={href} className="cms-action"><Icon size={19}/>{label}<ChevronRight size={17}/></Link>)}
        </section>
        <section className="cms-panel">
          <h2>Recent content activity</h2>
          {recentActivity.length ? recentActivity.map((activity,index)=>{
            const Icon=activity.icon;
            return <div key={activity.type+'-'+activity.id+'-'+index} className="cms-activity"><Icon size={19}/><div><strong>{activity.title}</strong><p>{activity.subtitle}</p></div><time>{Number.isNaN(activity.date.getTime()) ? '—' : getTimeAgo(activity.date)}</time></div>;
          }) : <p className="text-sm text-base-content/60">No recent content activity.</p>}
        </section>
      </div>
    </div>
  );
}
