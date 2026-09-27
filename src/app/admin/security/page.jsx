'use client'

import { useState, useEffect } from 'react'
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Clock,
  Monitor,
  User,
  MapPin,
  Calendar,
  Lock,
  Activity
} from 'lucide-react'

export default function SecurityDashboard() {
  const [securityData, setSecurityData] = useState({
    loginAttempts: [],
    blockedIPs: [],
    activeSessions: [],
    securityAlerts: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSecurityData()
  }, [])

  const fetchSecurityData = async () => {
    try {
      const mockData = {
        loginAttempts: [
          {
            id: 1,
            email: 'gaurav.12bhindwar@gmail.com',
            timestamp: new Date().toISOString(),
            success: true,
            ip: '192.168.1.1',
            userAgent: 'Mozilla/5.0 (X11; Linux x86_64)',
            location: 'Bengaluru, IN'
          },
          {
            id: 2,
            email: 'scanner@botnet.io',
            timestamp: new Date(Date.now() - 300000).toISOString(),
            success: false,
            ip: '45.33.32.156',
            userAgent: 'curl/7.68.0',
            location: 'External WAN'
          }
        ],
        blockedIPs: [
          {
            ip: '45.33.32.156',
            reason: 'Excessive credential brute force attempts',
            blockedAt: new Date(Date.now() - 600000).toISOString(),
            attempts: 10
          }
        ],
        activeSessions: [
          {
            id: 'sess-1',
            ip: '192.168.1.1',
            device: 'Desktop Chrome / Linux'
          }
        ]
      }
      setSecurityData(mockData)
    } catch (error) {
      console.error('Failed to fetch security data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent animate-spin"></div>
          <span className="text-xs uppercase tracking-widest text-base-content/60 font-mono">Running Cryptographic Audit...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="relative overflow-hidden border border-base-content/20 bg-base-100 p-5 md:p-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10 pointer-events-none" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 bg-primary"></span>
              <span className="text-xs font-mono tracking-widest uppercase text-primary">Intrusion & Audit Telemetry</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-base-content flex items-center gap-2">
              <Shield className="w-7 h-7 text-primary" />
              Security Telemetry
            </h1>
            <p className="text-xs sm:text-sm text-base-content/70">
              Live defense telemetry, blocked IP vectors, and operator access attempts.
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 border border-primary/40 bg-primary/10 text-primary font-mono text-xs uppercase self-start sm:self-auto">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            Shield Active
          </div>
        </div>
      </div>

      {/* Cyber Metrics HUD */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="border border-base-content/20 bg-base-100 p-3 sm:p-4">
          <div className="flex items-center justify-between text-base-content/60 text-xs font-mono mb-1">
            <span>VALID LOGINS</span>
            <CheckCircle className="w-4 h-4 text-success" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-success">24</div>
          <div className="text-[10px] font-mono text-success/70 mt-0.5">↑ 12% Past 7 Days</div>
        </div>

        <div className="border border-base-content/20 bg-base-100 p-3 sm:p-4">
          <div className="flex items-center justify-between text-base-content/60 text-xs font-mono mb-1">
            <span>FAILED ATTEMPTS</span>
            <XCircle className="w-4 h-4 text-error" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-error">8</div>
          <div className="text-[10px] font-mono text-base-content/50 mt-0.5">Auto-throttled</div>
        </div>

        <div className="border border-base-content/20 bg-base-100 p-3 sm:p-4">
          <div className="flex items-center justify-between text-base-content/60 text-xs font-mono mb-1">
            <span>BLOCKED IPS</span>
            <AlertTriangle className="w-4 h-4 text-warning" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-warning">
            {securityData.blockedIPs.length}
          </div>
          <div className="text-[10px] font-mono text-warning/70 mt-0.5">Active Quarantines</div>
        </div>

        <div className="border border-base-content/20 bg-base-100 p-3 sm:p-4">
          <div className="flex items-center justify-between text-base-content/60 text-xs font-mono mb-1">
            <span>SESSIONS</span>
            <Monitor className="w-4 h-4 text-secondary" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-secondary">
            {securityData.activeSessions.length}
          </div>
          <div className="text-[10px] font-mono text-base-content/50 mt-0.5">Concurrent Active</div>
        </div>
      </div>

      {/* Recent Login Attempts */}
      <div className="border border-base-content/20 bg-base-100">
        <div className="p-4 border-b border-base-content/10 flex items-center justify-between bg-base-200/40">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-primary" />
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-base-content">
              Authentication Audit Stream
            </h2>
          </div>
          <span className="text-[11px] font-mono text-base-content/50">Real-time Telemetry</span>
        </div>

        <div className="divide-y divide-base-content/10">
          {securityData.loginAttempts.map((attempt) => (
            <div key={attempt.id} className="p-4 hover:bg-base-200/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono">
              <div className="flex items-start sm:items-center gap-3">
                <div className={`w-2.5 h-2.5 mt-1 sm:mt-0 shrink-0 ${attempt.success ? 'bg-success' : 'bg-error'}`} />
                <div>
                  <div className="text-xs font-bold text-base-content flex items-center gap-2">
                    {attempt.email}
                    <span className="text-[10px] text-base-content/50 font-normal">({attempt.ip})</span>
                  </div>
                  <div className="text-[11px] text-base-content/60 flex items-center gap-3 mt-0.5">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-base-content/40" /> {attempt.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-base-content/40" /> {new Date(attempt.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              </div>

              <span className={`self-start sm:self-auto px-2 py-0.5 text-[10px] uppercase font-bold border ${
                attempt.success 
                  ? 'bg-success/10 border-success/30 text-success' 
                  : 'bg-error/10 border-error/30 text-error'
              }`}>
                {attempt.success ? 'Granted' : 'Rejected'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Blocked IP Vectors */}
      <div className="border border-base-content/20 bg-base-100">
        <div className="p-4 border-b border-base-content/10 flex items-center justify-between bg-base-200/40">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-warning" />
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-base-content">
              Quarantined IP Addresses
            </h2>
          </div>
          <span className="text-[11px] font-mono text-warning font-bold">
            {securityData.blockedIPs.length} Blocked
          </span>
        </div>

        <div className="divide-y divide-base-content/10">
          {securityData.blockedIPs.length > 0 ? (
            securityData.blockedIPs.map((block) => (
              <div key={block.ip} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono">
                <div>
                  <div className="text-xs font-bold text-base-content">{block.ip}</div>
                  <div className="text-[11px] text-base-content/60 mt-0.5">{block.reason}</div>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-xs font-bold text-error">{block.attempts} Violation Probes</span>
                  <div className="text-[10px] text-base-content/50">
                    Timestamp: {new Date(block.blockedAt).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-xs font-mono text-base-content/50">
              No IP addresses currently under quarantine.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}