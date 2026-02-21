'use client'

import React, { useState, useCallback, useRef, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import { callAIAgent } from '@/lib/aiAgent'
import { FiSend, FiCalendar, FiEdit3, FiHome, FiFileText, FiClock, FiSettings, FiChevronDown, FiChevronUp, FiHash, FiTrendingUp, FiRefreshCw, FiCheck, FiX, FiAlertCircle, FiSearch, FiPlus, FiMail, FiPlay, FiZap, FiCopy, FiExternalLink, FiInfo, FiChevronRight } from 'react-icons/fi'

// ─── Agent IDs ───────────────────────────────────────────────
const MANAGER_AGENT_ID = '6999366037b6d94b64a41a92'
const CALENDAR_AGENT_ID = '6999367d02de7ae3dd4c1a7c'
const GMAIL_AGENT_ID = '6999368c93fc697812ccad61'

// ─── Theme ───────────────────────────────────────────────────
const THEME_VARS = {
  '--background': '30 40% 98%',
  '--foreground': '20 40% 10%',
  '--card': '30 40% 96%',
  '--card-foreground': '20 40% 10%',
  '--primary': '24 95% 53%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '30 30% 90%',
  '--secondary-foreground': '20 40% 10%',
  '--muted': '30 30% 90%',
  '--muted-foreground': '20 15% 45%',
  '--accent': '12 80% 50%',
  '--accent-foreground': '0 0% 100%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '0 0% 100%',
  '--border': '30 35% 88%',
  '--input': '30 35% 88%',
  '--ring': '24 95% 53%',
  '--radius': '0.875rem',
  '--sidebar-background': '30 38% 95%',
  '--sidebar-foreground': '20 40% 10%',
  '--sidebar-primary': '24 95% 53%',
  '--sidebar-primary-foreground': '0 0% 100%',
  '--sidebar-accent': '30 30% 90%',
  '--sidebar-accent-foreground': '20 40% 10%',
  '--sidebar-border': '30 35% 88%',
  '--sidebar-ring': '24 95% 53%',
} as React.CSSProperties

// ─── TypeScript Interfaces ───────────────────────────────────
interface TrendInsights {
  trending_topics: string[]
  hashtags: {
    instagram: string[]
    facebook: string[]
    tiktok: string[]
  }
  viral_formats: string[]
  engagement_insights: string
}

interface InstagramScript {
  hook: string
  body: string
  hashtags: string[]
  cta: string
}

interface FacebookScript {
  headline: string
  body: string
  hashtags: string[]
  engagement_question: string
}

interface TikTokScript {
  hook: string
  script: string
  cta: string
  sound_suggestion: string
}

interface Scripts {
  instagram: InstagramScript
  facebook: FacebookScript
  tiktok: TikTokScript
}

interface ManagerResponse {
  trend_insights: TrendInsights
  scripts: Scripts
  status: string
  revision_notes: string
}

interface CalendarEvent {
  platform: string
  event_title: string
  scheduled_date: string
  scheduled_time: string
  status: string
}

interface CalendarResponse {
  events_created: CalendarEvent[]
  calendar_name: string
  summary: string
}

interface GmailResponse {
  email_sent: boolean
  recipient: string
  subject: string
  send_timestamp: string
  summary: string
}

interface ContentRecord {
  id: string
  topic: string
  platforms: string[]
  tone: string
  createdAt: string
  status: 'draft' | 'revised' | 'scheduled' | 'sent'
  trendInsights: TrendInsights | null
  scripts: Scripts | null
  scheduledDates?: CalendarEvent[]
  approvalEmail?: string
}

interface ScheduleForm {
  instagram: { date: string; time: string }
  facebook: { date: string; time: string }
  tiktok: { date: string; time: string }
}

interface SettingsData {
  defaultApproverEmail: string
  defaultPlatforms: { instagram: boolean; facebook: boolean; tiktok: boolean }
  tonePreference: string
}

// ─── Sample Data ─────────────────────────────────────────────
const SAMPLE_TREND_INSIGHTS: TrendInsights = {
  trending_topics: ['Behind-the-scenes creator vlogs', 'Day in the life transitions', 'POV storytelling hooks', 'Duet reaction chains', 'Mini documentary format'],
  hashtags: {
    instagram: ['#ReelsViral', '#CreatorLife', '#ContentCreator', '#ExplorePage', '#InstaVibes'],
    facebook: ['#ViralContent', '#ShareWorthy', '#CreatorCommunity', '#TrendAlert', '#Engage'],
    tiktok: ['#FYP', '#ForYouPage', '#TikTokTrend', '#ViralHook', '#CreatorFund'],
  },
  viral_formats: ['3-second hook + story arc + CTA', 'Before/After transformation reveal', 'Listicle with text overlay', 'Trending audio + original twist', 'Comment reply to video'],
  engagement_insights: 'Short-form vertical video under 60 seconds continues to dominate engagement metrics across all platforms. Authenticity and raw, unpolished content outperforms studio-quality production. Hooks in the first 1.5 seconds are critical for retention rates above 40%.',
}

const SAMPLE_SCRIPTS: Scripts = {
  instagram: {
    hook: 'Wait... you have been doing content wrong this whole time?',
    body: 'Here are 3 things every creator needs to stop doing RIGHT NOW if they want to grow in 2025.\n\n1. Posting without a hook - your first 1.5 seconds decide everything\n2. Ignoring trends - ride the wave or get left behind\n3. Not engaging with your comments - the algorithm LOVES conversation\n\nI used to make all these mistakes. Then I changed my strategy and went from 500 to 50K followers in 3 months.',
    hashtags: ['#CreatorTips', '#GrowOnInstagram', '#ReelsStrategy', '#ContentCreator2025', '#InstaGrowth'],
    cta: 'Save this for later and follow for more creator tips every week!',
  },
  facebook: {
    headline: '3 Content Mistakes That Are Killing Your Reach (And How to Fix Them)',
    body: 'I spent 6 months wondering why my content was not getting any traction. Turns out, I was making 3 critical mistakes that most creators do not even know about.\n\nMistake #1: No hook in the first 2 seconds\nMistake #2: Ignoring trending formats\nMistake #3: Zero community engagement\n\nOnce I fixed these, my reach went up 10x. Here is exactly what I changed and how you can too.',
    hashtags: ['#ContentStrategy', '#SocialMediaTips', '#CreatorEconomy', '#DigitalMarketing', '#GrowYourBrand'],
    engagement_question: 'Which of these mistakes are YOU making? Drop a number (1, 2, or 3) in the comments!',
  },
  tiktok: {
    hook: 'POV: You just discovered why your content is flopping',
    script: 'So you have been posting every day, making great content, and getting absolutely ZERO views. Here is why.\n\n*transition*\n\nYour hook is weak. The algorithm gives you 1.5 seconds. That is it. If they do not stop scrolling, your video is dead.\n\n*cut to screen recording*\n\nHere is the formula: Curiosity + Relatability + Pattern Interrupt. Use all three and watch what happens.\n\n*show analytics going up*',
    cta: 'Follow for part 2 where I show you my exact hook templates!',
    sound_suggestion: 'Use trending "Oh No" remix or "Blade Runner 2049" ambient track for dramatic effect',
  },
}

const SAMPLE_HISTORY: ContentRecord[] = [
  {
    id: 'sample-1',
    topic: 'Content Creation Tips for Beginners',
    platforms: ['instagram', 'facebook', 'tiktok'],
    tone: 'Creative/Comedy',
    createdAt: '2025-02-20T14:30:00Z',
    status: 'sent',
    trendInsights: SAMPLE_TREND_INSIGHTS,
    scripts: SAMPLE_SCRIPTS,
    scheduledDates: [
      { platform: 'Instagram', event_title: 'Content Tips - IG Post', scheduled_date: '2025-02-22', scheduled_time: '10:00 AM', status: 'confirmed' },
      { platform: 'TikTok', event_title: 'Content Tips - TikTok Post', scheduled_date: '2025-02-22', scheduled_time: '2:00 PM', status: 'confirmed' },
    ],
    approvalEmail: 'client@example.com',
  },
  {
    id: 'sample-2',
    topic: 'Morning Routine Productivity Hacks',
    platforms: ['instagram', 'tiktok'],
    tone: 'Educational',
    createdAt: '2025-02-19T09:15:00Z',
    status: 'scheduled',
    trendInsights: null,
    scripts: null,
  },
  {
    id: 'sample-3',
    topic: 'Studio Setup Tour 2025',
    platforms: ['facebook', 'tiktok'],
    tone: 'Visual Arts',
    createdAt: '2025-02-18T16:45:00Z',
    status: 'draft',
    trendInsights: null,
    scripts: null,
  },
]

// ─── Helpers ─────────────────────────────────────────────────
function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function parseAgentResult(rawResult: unknown): Record<string, unknown> {
  if (!rawResult) return {}
  if (typeof rawResult === 'string') {
    try { return JSON.parse(rawResult) } catch { return {} }
  }
  if (typeof rawResult === 'object') return rawResult as Record<string, unknown>
  return {}
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'draft': return 'bg-muted text-muted-foreground'
    case 'revised': return 'bg-blue-100 text-blue-800'
    case 'scheduled': return 'bg-green-100 text-green-800'
    case 'sent': return 'bg-orange-100 text-orange-800'
    default: return 'bg-muted text-muted-foreground'
  }
}

function getPlatformIcon(platform: string) {
  switch (platform.toLowerCase()) {
    case 'instagram': return <FiPlay className="w-3.5 h-3.5" />
    case 'facebook': return <FiExternalLink className="w-3.5 h-3.5" />
    case 'tiktok': return <FiZap className="w-3.5 h-3.5" />
    default: return <FiFileText className="w-3.5 h-3.5" />
  }
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return dateStr
  }
}

// ─── ErrorBoundary ───────────────────────────────────────────
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Sidebar Navigation ─────────────────────────────────────
function Sidebar({ activeTab, setActiveTab }: { activeTab: string; setActiveTab: (t: string) => void }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: FiHome },
    { id: 'review', label: 'Content Review', icon: FiEdit3 },
    { id: 'content-history', label: 'Content History', icon: FiClock },
    { id: 'settings', label: 'Settings', icon: FiSettings },
  ]

  return (
    <div className="w-64 min-h-screen border-r border-border bg-[hsl(30,38%,95%)] flex flex-col">
      <div className="p-5 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[0.875rem] bg-primary flex items-center justify-center">
            <FiZap className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-serif text-lg font-semibold tracking-tight text-foreground">ContentFlow</h1>
            <p className="text-[11px] text-muted-foreground leading-none">AI Content Production</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3">
        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[0.875rem] text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            )
          })}
        </div>
      </nav>
      <div className="p-4 border-t border-border">
        <AgentStatusPanel />
      </div>
    </div>
  )
}

// ─── Agent Status Panel ──────────────────────────────────────
function AgentStatusPanel() {
  const agents = [
    { id: MANAGER_AGENT_ID, name: 'Content Manager', desc: 'Orchestrates research & scripts' },
    { id: CALENDAR_AGENT_ID, name: 'Calendar Agent', desc: 'Google Calendar scheduling' },
    { id: GMAIL_AGENT_ID, name: 'Gmail Agent', desc: 'Approval email delivery' },
  ]
  return (
    <div className="space-y-2">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium px-1">AI Agents</p>
      {agents.map((a) => (
        <div key={a.id} className="flex items-center gap-2 px-2 py-1.5 rounded-lg">
          <div className="w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-medium text-foreground truncate">{a.name}</p>
            <p className="text-[10px] text-muted-foreground truncate">{a.desc}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Loading Overlay ─────────────────────────────────────────
function LoadingOverlay({ message, progress }: { message: string; progress?: number }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm flex items-center justify-center">
      <Card className="w-96 border-border shadow-2xl">
        <CardContent className="pt-6 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
            <FiRefreshCw className="w-6 h-6 text-primary animate-spin" />
          </div>
          <div>
            <p className="font-medium text-foreground text-sm">{message}</p>
            <p className="text-xs text-muted-foreground mt-1">This may take a moment...</p>
          </div>
          {typeof progress === 'number' && <Progress value={progress} className="h-1.5" />}
        </CardContent>
      </Card>
    </div>
  )
}

// ─── Dashboard Screen ────────────────────────────────────────
function DashboardScreen({
  onGenerate,
  isLoading,
  contentHistory,
  sampleMode,
  settings,
}: {
  onGenerate: (topic: string, platforms: string[], tone: string) => void
  isLoading: boolean
  contentHistory: ContentRecord[]
  sampleMode: boolean
  settings: SettingsData
}) {
  const [topic, setTopic] = useState('')
  const [platforms, setPlatforms] = useState<Record<string, boolean>>({
    instagram: settings.defaultPlatforms.instagram,
    facebook: settings.defaultPlatforms.facebook,
    tiktok: settings.defaultPlatforms.tiktok,
  })
  const [tone, setTone] = useState(settings.tonePreference || '')

  const togglePlatform = (p: string) => {
    setPlatforms(prev => ({ ...prev, [p]: !prev[p] }))
  }

  const selectedPlatforms = Object.entries(platforms).filter(([, v]) => v).map(([k]) => k)

  const handleGenerate = () => {
    if (!topic.trim() || selectedPlatforms.length === 0) return
    onGenerate(topic.trim(), selectedPlatforms, tone)
  }

  const recentItems = sampleMode ? SAMPLE_HISTORY : contentHistory.slice(0, 5)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 p-6">
      {/* Left: Content Brief Input */}
      <div className="lg:col-span-2">
        <Card className="border-border backdrop-blur-[16px] bg-card/75 shadow-lg">
          <CardHeader>
            <CardTitle className="font-serif tracking-tight text-lg flex items-center gap-2">
              <FiEdit3 className="w-5 h-5 text-primary" />
              Content Brief
            </CardTitle>
            <CardDescription className="text-xs leading-relaxed">Describe your content topic and select platforms to generate AI-powered scripts.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="topic" className="text-xs font-medium">Topic / Idea</Label>
              <Textarea id="topic" placeholder="e.g. 3 content creation mistakes every beginner makes..." value={sampleMode ? 'Content Creation Tips for Beginners' : topic} onChange={(e) => setTopic(e.target.value)} rows={3} className="resize-none text-sm bg-background border-border rounded-[0.875rem]" />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium">Platforms</Label>
              <div className="grid grid-cols-3 gap-2">
                {(['instagram', 'facebook', 'tiktok'] as const).map((p) => (
                  <label key={p} className={`flex items-center gap-2 px-3 py-2.5 rounded-[0.875rem] border cursor-pointer transition-all duration-200 text-sm ${platforms[p] ? 'border-primary bg-primary/5 text-foreground' : 'border-border bg-background text-muted-foreground hover:border-primary/40'}`}>
                    <Checkbox checked={platforms[p]} onCheckedChange={() => togglePlatform(p)} className="data-[state=checked]:bg-primary data-[state=checked]:border-primary" />
                    <span className="capitalize text-xs font-medium">{p}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tone" className="text-xs font-medium">Tone / Style</Label>
              <Select value={sampleMode ? 'Creative/Comedy' : tone} onValueChange={setTone}>
                <SelectTrigger className="bg-background border-border rounded-[0.875rem] text-sm">
                  <SelectValue placeholder="Select a tone..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Creative/Comedy">Creative / Comedy</SelectItem>
                  <SelectItem value="Music">Music</SelectItem>
                  <SelectItem value="Visual Arts">Visual Arts</SelectItem>
                  <SelectItem value="Educational">Educational</SelectItem>
                  <SelectItem value="Lifestyle">Lifestyle</SelectItem>
                  <SelectItem value="Tech/Gaming">Tech / Gaming</SelectItem>
                  <SelectItem value="Fitness/Wellness">Fitness / Wellness</SelectItem>
                  <SelectItem value="Business/Professional">Business / Professional</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={handleGenerate} disabled={isLoading || (!sampleMode && (!topic.trim() || selectedPlatforms.length === 0))} className="w-full rounded-[0.875rem] bg-primary text-primary-foreground hover:bg-primary/90 shadow-md shadow-primary/20 transition-all duration-200">
              {isLoading ? (
                <span className="flex items-center gap-2"><FiRefreshCw className="w-4 h-4 animate-spin" /> Generating...</span>
              ) : (
                <span className="flex items-center gap-2"><FiZap className="w-4 h-4" /> Generate Scripts</span>
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>

      {/* Right: Stats & Recent */}
      <div className="lg:col-span-3 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Scripts', value: sampleMode ? '12' : String(contentHistory.length), icon: FiFileText, color: 'text-primary' },
            { label: 'Scheduled', value: sampleMode ? '5' : String(contentHistory.filter(c => c.status === 'scheduled' || c.status === 'sent').length), icon: FiCalendar, color: 'text-green-600' },
            { label: 'Sent', value: sampleMode ? '3' : String(contentHistory.filter(c => c.status === 'sent').length), icon: FiSend, color: 'text-blue-600' },
          ].map((stat) => {
            const Icon = stat.icon
            return (
              <Card key={stat.label} className="border-border backdrop-blur-[16px] bg-card/75">
                <CardContent className="pt-4 pb-4 text-center">
                  <Icon className={`w-5 h-5 mx-auto mb-2 ${stat.color}`} />
                  <p className="text-2xl font-bold text-foreground tracking-tight">{stat.value}</p>
                  <p className="text-[11px] text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Recent Activity */}
        <Card className="border-border backdrop-blur-[16px] bg-card/75 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif tracking-tight text-base flex items-center gap-2">
              <FiClock className="w-4 h-4 text-muted-foreground" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentItems.length === 0 ? (
              <div className="text-center py-8">
                <FiFileText className="w-8 h-8 mx-auto text-muted-foreground/40 mb-3" />
                <p className="text-sm text-muted-foreground">No content generated yet.</p>
                <p className="text-xs text-muted-foreground mt-1">Create your first content brief to get started.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between px-3 py-2.5 rounded-[0.875rem] bg-background/60 border border-border/50 hover:border-border transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex gap-1">
                        {Array.isArray(item.platforms) && item.platforms.map((p) => (
                          <span key={p} className="text-muted-foreground">{getPlatformIcon(p)}</span>
                        ))}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{item.topic}</p>
                        <p className="text-[11px] text-muted-foreground">{formatDate(item.createdAt)}</p>
                      </div>
                    </div>
                    <Badge variant="secondary" className={`text-[10px] ${getStatusColor(item.status)} border-0`}>{item.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ─── Content Review Screen ───────────────────────────────────
function ContentReviewScreen({
  currentRecord,
  onUpdate,
  onRevise,
  onSchedule,
  onSendApproval,
  isLoading,
  loadingMessage,
  activeAgentId,
  statusMessage,
  settings,
}: {
  currentRecord: ContentRecord | null
  onUpdate: (r: ContentRecord) => void
  onRevise: (feedback: string) => void
  onSchedule: (scheduleForm: ScheduleForm) => void
  onSendApproval: (email: string, customMessage: string) => void
  isLoading: boolean
  loadingMessage: string
  activeAgentId: string | null
  statusMessage: { type: 'success' | 'error'; text: string } | null
  settings: SettingsData
}) {
  const [insightsOpen, setInsightsOpen] = useState(true)
  const [revisionText, setRevisionText] = useState('')
  const [approverEmail, setApproverEmail] = useState(settings.defaultApproverEmail || '')
  const [customApprovalMsg, setCustomApprovalMsg] = useState('')
  const [scheduleForm, setScheduleForm] = useState<ScheduleForm>({
    instagram: { date: '', time: '10:00' },
    facebook: { date: '', time: '12:00' },
    tiktok: { date: '', time: '14:00' },
  })

  // Editable scripts state
  const [editedScripts, setEditedScripts] = useState<Scripts | null>(null)

  useEffect(() => {
    if (currentRecord?.scripts) {
      setEditedScripts(JSON.parse(JSON.stringify(currentRecord.scripts)))
    }
  }, [currentRecord?.scripts])

  if (!currentRecord) {
    return (
      <div className="flex items-center justify-center h-full p-6">
        <Card className="border-border backdrop-blur-[16px] bg-card/75 max-w-md w-full">
          <CardContent className="pt-8 pb-8 text-center space-y-3">
            <FiEdit3 className="w-10 h-10 mx-auto text-muted-foreground/30" />
            <h3 className="font-serif text-lg font-medium text-foreground">No Content to Review</h3>
            <p className="text-sm text-muted-foreground">Generate content from the Dashboard first, then come here to review and refine your scripts.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const insights = currentRecord.trendInsights
  const scripts = editedScripts
  const activePlatforms = Array.isArray(currentRecord.platforms) ? currentRecord.platforms : []

  // Status flow
  const statusSteps = ['draft', 'revised', 'scheduled', 'sent']
  const currentStepIdx = statusSteps.indexOf(currentRecord.status)

  return (
    <ScrollArea className="h-[calc(100vh-3rem)]">
      <div className="p-6 space-y-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-serif text-xl font-semibold tracking-tight text-foreground">{currentRecord.topic}</h2>
            <div className="flex items-center gap-2 mt-1.5">
              {activePlatforms.map(p => (
                <Badge key={p} variant="secondary" className="text-[10px] gap-1 capitalize border-0 bg-muted">
                  {getPlatformIcon(p)} {p}
                </Badge>
              ))}
              {currentRecord.tone && <Badge variant="outline" className="text-[10px] border-border">{currentRecord.tone}</Badge>}
            </div>
          </div>
          <Badge variant="secondary" className={`${getStatusColor(currentRecord.status)} text-xs border-0`}>{currentRecord.status}</Badge>
        </div>

        {/* Status Progress */}
        <div className="flex items-center gap-2">
          {statusSteps.map((step, idx) => (
            <React.Fragment key={step}>
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium transition-colors ${idx <= currentStepIdx ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                {idx < currentStepIdx ? <FiCheck className="w-3 h-3" /> : idx === currentStepIdx ? <div className="w-1.5 h-1.5 rounded-full bg-primary" /> : <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />}
                <span className="capitalize">{step}</span>
              </div>
              {idx < statusSteps.length - 1 && <FiChevronRight className="w-3 h-3 text-muted-foreground/40" />}
            </React.Fragment>
          ))}
        </div>

        {/* Inline Status Message */}
        {statusMessage && (
          <div className={`flex items-center gap-2 px-4 py-3 rounded-[0.875rem] text-sm ${statusMessage.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
            {statusMessage.type === 'success' ? <FiCheck className="w-4 h-4" /> : <FiAlertCircle className="w-4 h-4" />}
            {statusMessage.text}
          </div>
        )}

        {/* Trend Insights */}
        {insights && (
          <Collapsible open={insightsOpen} onOpenChange={setInsightsOpen}>
            <Card className="border-border backdrop-blur-[16px] bg-card/75">
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors rounded-t-[0.875rem]">
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-serif tracking-tight text-base flex items-center gap-2">
                      <FiTrendingUp className="w-4 h-4 text-primary" />
                      Trend Insights
                    </CardTitle>
                    {insightsOpen ? <FiChevronUp className="w-4 h-4 text-muted-foreground" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground" />}
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="space-y-5 pt-0">
                  {/* Trending Topics */}
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1.5"><FiTrendingUp className="w-3 h-3" /> Trending Topics</p>
                    <div className="flex flex-wrap gap-1.5">
                      {Array.isArray(insights.trending_topics) && insights.trending_topics.map((t, i) => (
                        <Badge key={i} variant="secondary" className="text-xs border-0 bg-primary/5 text-primary">{t}</Badge>
                      ))}
                    </div>
                  </div>

                  {/* Hashtags by platform */}
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1.5"><FiHash className="w-3 h-3" /> Platform Hashtags</p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {(['instagram', 'facebook', 'tiktok'] as const).map((p) => (
                        <div key={p} className="p-3 rounded-[0.875rem] bg-background/60 border border-border/50">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5 capitalize">{p}</p>
                          <div className="flex flex-wrap gap-1">
                            {Array.isArray(insights.hashtags?.[p]) && insights.hashtags[p].map((h, i) => (
                              <span key={i} className="text-[11px] text-primary font-medium">{h}</span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Viral Formats */}
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1.5"><FiZap className="w-3 h-3" /> Viral Formats</p>
                    <div className="flex flex-wrap gap-1.5">
                      {Array.isArray(insights.viral_formats) && insights.viral_formats.map((f, i) => (
                        <Badge key={i} variant="outline" className="text-xs border-border">{f}</Badge>
                      ))}
                    </div>
                  </div>

                  {/* Engagement Insights */}
                  {insights.engagement_insights && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1.5"><FiInfo className="w-3 h-3" /> Engagement Insights</p>
                      <div className="p-3 rounded-[0.875rem] bg-background/60 border border-border/50">
                        {renderMarkdown(insights.engagement_insights)}
                      </div>
                    </div>
                  )}
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        )}

        {/* Scripts Tabs */}
        {scripts && (
          <Card className="border-border backdrop-blur-[16px] bg-card/75">
            <CardHeader className="pb-2">
              <CardTitle className="font-serif tracking-tight text-base flex items-center gap-2">
                <FiFileText className="w-4 h-4 text-primary" />
                Platform Scripts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue={activePlatforms[0] || 'instagram'}>
                <TabsList className="mb-4 bg-muted/50">
                  {activePlatforms.includes('instagram') && <TabsTrigger value="instagram" className="text-xs gap-1.5"><FiPlay className="w-3 h-3" /> Instagram</TabsTrigger>}
                  {activePlatforms.includes('facebook') && <TabsTrigger value="facebook" className="text-xs gap-1.5"><FiExternalLink className="w-3 h-3" /> Facebook</TabsTrigger>}
                  {activePlatforms.includes('tiktok') && <TabsTrigger value="tiktok" className="text-xs gap-1.5"><FiZap className="w-3 h-3" /> TikTok</TabsTrigger>}
                </TabsList>

                {/* Instagram Tab */}
                <TabsContent value="instagram" className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Hook</Label>
                    <Textarea value={scripts?.instagram?.hook ?? ''} onChange={(e) => setEditedScripts(prev => prev ? { ...prev, instagram: { ...prev.instagram, hook: e.target.value } } : prev)} rows={2} className="text-sm bg-background border-border rounded-[0.875rem] resize-none" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Body</Label>
                    <Textarea value={scripts?.instagram?.body ?? ''} onChange={(e) => setEditedScripts(prev => prev ? { ...prev, instagram: { ...prev.instagram, body: e.target.value } } : prev)} rows={6} className="text-sm bg-background border-border rounded-[0.875rem] resize-none" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">CTA</Label>
                    <Textarea value={scripts?.instagram?.cta ?? ''} onChange={(e) => setEditedScripts(prev => prev ? { ...prev, instagram: { ...prev.instagram, cta: e.target.value } } : prev)} rows={2} className="text-sm bg-background border-border rounded-[0.875rem] resize-none" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Hashtags</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {Array.isArray(scripts?.instagram?.hashtags) && scripts.instagram.hashtags.map((h, i) => (
                        <Badge key={i} variant="secondary" className="text-xs border-0">{h}</Badge>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                {/* Facebook Tab */}
                <TabsContent value="facebook" className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Headline</Label>
                    <Textarea value={scripts?.facebook?.headline ?? ''} onChange={(e) => setEditedScripts(prev => prev ? { ...prev, facebook: { ...prev.facebook, headline: e.target.value } } : prev)} rows={2} className="text-sm bg-background border-border rounded-[0.875rem] resize-none" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Body</Label>
                    <Textarea value={scripts?.facebook?.body ?? ''} onChange={(e) => setEditedScripts(prev => prev ? { ...prev, facebook: { ...prev.facebook, body: e.target.value } } : prev)} rows={6} className="text-sm bg-background border-border rounded-[0.875rem] resize-none" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Engagement Question</Label>
                    <Textarea value={scripts?.facebook?.engagement_question ?? ''} onChange={(e) => setEditedScripts(prev => prev ? { ...prev, facebook: { ...prev.facebook, engagement_question: e.target.value } } : prev)} rows={2} className="text-sm bg-background border-border rounded-[0.875rem] resize-none" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Hashtags</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {Array.isArray(scripts?.facebook?.hashtags) && scripts.facebook.hashtags.map((h, i) => (
                        <Badge key={i} variant="secondary" className="text-xs border-0">{h}</Badge>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                {/* TikTok Tab */}
                <TabsContent value="tiktok" className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Hook</Label>
                    <Textarea value={scripts?.tiktok?.hook ?? ''} onChange={(e) => setEditedScripts(prev => prev ? { ...prev, tiktok: { ...prev.tiktok, hook: e.target.value } } : prev)} rows={2} className="text-sm bg-background border-border rounded-[0.875rem] resize-none" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Script</Label>
                    <Textarea value={scripts?.tiktok?.script ?? ''} onChange={(e) => setEditedScripts(prev => prev ? { ...prev, tiktok: { ...prev.tiktok, script: e.target.value } } : prev)} rows={6} className="text-sm bg-background border-border rounded-[0.875rem] resize-none" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">CTA</Label>
                    <Textarea value={scripts?.tiktok?.cta ?? ''} onChange={(e) => setEditedScripts(prev => prev ? { ...prev, tiktok: { ...prev.tiktok, cta: e.target.value } } : prev)} rows={2} className="text-sm bg-background border-border rounded-[0.875rem] resize-none" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Sound Suggestion</Label>
                    <div className="p-3 rounded-[0.875rem] bg-background/60 border border-border/50 text-sm text-muted-foreground">{scripts?.tiktok?.sound_suggestion ?? 'No suggestion'}</div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}

        {/* Revision Section */}
        {currentRecord.scripts && (
          <Card className="border-border backdrop-blur-[16px] bg-card/75">
            <CardHeader className="pb-2">
              <CardTitle className="font-serif tracking-tight text-base flex items-center gap-2">
                <FiRefreshCw className="w-4 h-4 text-blue-500" />
                Revise Scripts
              </CardTitle>
              <CardDescription className="text-xs">Provide feedback to regenerate scripts with modifications.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea placeholder="e.g. Make the Instagram hook more attention-grabbing, add humor to the TikTok script..." value={revisionText} onChange={(e) => setRevisionText(e.target.value)} rows={3} className="text-sm bg-background border-border rounded-[0.875rem] resize-none" />
              <Button onClick={() => { onRevise(revisionText); setRevisionText('') }} disabled={isLoading || !revisionText.trim()} variant="outline" className="rounded-[0.875rem] border-border text-sm">
                {isLoading && activeAgentId === MANAGER_AGENT_ID ? <span className="flex items-center gap-2"><FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> Revising...</span> : <span className="flex items-center gap-2"><FiRefreshCw className="w-3.5 h-3.5" /> Revise</span>}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Scheduling Section */}
        {currentRecord.scripts && (
          <Card className="border-border backdrop-blur-[16px] bg-card/75">
            <CardHeader className="pb-2">
              <CardTitle className="font-serif tracking-tight text-base flex items-center gap-2">
                <FiCalendar className="w-4 h-4 text-green-600" />
                Schedule Content
              </CardTitle>
              <CardDescription className="text-xs">Set date and time for each platform post to create Google Calendar events.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {activePlatforms.map((p) => (
                <div key={p} className="flex items-center gap-3 p-3 rounded-[0.875rem] bg-background/60 border border-border/50">
                  <div className="flex items-center gap-2 min-w-[100px]">
                    {getPlatformIcon(p)}
                    <span className="text-sm font-medium capitalize">{p}</span>
                  </div>
                  <Input type="date" value={scheduleForm[p as keyof ScheduleForm]?.date ?? ''} onChange={(e) => setScheduleForm(prev => ({ ...prev, [p]: { ...prev[p as keyof ScheduleForm], date: e.target.value } }))} className="text-sm bg-background border-border rounded-[0.875rem] max-w-[180px]" />
                  <Input type="time" value={scheduleForm[p as keyof ScheduleForm]?.time ?? ''} onChange={(e) => setScheduleForm(prev => ({ ...prev, [p]: { ...prev[p as keyof ScheduleForm], time: e.target.value } }))} className="text-sm bg-background border-border rounded-[0.875rem] max-w-[140px]" />
                </div>
              ))}
              <Button onClick={() => onSchedule(scheduleForm)} disabled={isLoading || activePlatforms.some(p => !scheduleForm[p as keyof ScheduleForm]?.date)} className="rounded-[0.875rem] bg-green-600 hover:bg-green-700 text-white text-sm">
                {isLoading && activeAgentId === CALENDAR_AGENT_ID ? <span className="flex items-center gap-2"><FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> Scheduling...</span> : <span className="flex items-center gap-2"><FiCalendar className="w-3.5 h-3.5" /> Schedule Content</span>}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Approval Section */}
        {currentRecord.scripts && (
          <Card className="border-border backdrop-blur-[16px] bg-card/75">
            <CardHeader className="pb-2">
              <CardTitle className="font-serif tracking-tight text-base flex items-center gap-2">
                <FiMail className="w-4 h-4 text-orange-500" />
                Send for Approval
              </CardTitle>
              <CardDescription className="text-xs">Email the finalized scripts to your client or team for approval via Gmail.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="approver-email" className="text-xs font-medium">Approver Email *</Label>
                <Input id="approver-email" type="email" placeholder="client@example.com" value={approverEmail} onChange={(e) => setApproverEmail(e.target.value)} className="text-sm bg-background border-border rounded-[0.875rem]" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="custom-msg" className="text-xs font-medium">Custom Message (optional)</Label>
                <Textarea id="custom-msg" placeholder="Any additional notes for the approver..." value={customApprovalMsg} onChange={(e) => setCustomApprovalMsg(e.target.value)} rows={2} className="text-sm bg-background border-border rounded-[0.875rem] resize-none" />
              </div>
              <Button onClick={() => onSendApproval(approverEmail, customApprovalMsg)} disabled={isLoading || !approverEmail.trim()} className="rounded-[0.875rem] bg-primary text-primary-foreground hover:bg-primary/90 text-sm">
                {isLoading && activeAgentId === GMAIL_AGENT_ID ? <span className="flex items-center gap-2"><FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> Sending...</span> : <span className="flex items-center gap-2"><FiSend className="w-3.5 h-3.5" /> Send for Approval</span>}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </ScrollArea>
  )
}

// ─── Content History Screen ──────────────────────────────────
function ContentHistoryScreen({
  contentHistory,
  sampleMode,
  onSelectRecord,
  onSetActiveTab,
}: {
  contentHistory: ContentRecord[]
  sampleMode: boolean
  onSelectRecord: (r: ContentRecord) => void
  onSetActiveTab: (t: string) => void
}) {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const items = sampleMode ? SAMPLE_HISTORY : contentHistory
  const filtered = items.filter((item) => {
    const matchesSearch = !search.trim() || item.topic.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus
    return matchesSearch && matchesStatus
  })

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl font-semibold tracking-tight text-foreground">Content History</h2>
        <Badge variant="secondary" className="text-xs border-0">{filtered.length} item{filtered.length !== 1 ? 's' : ''}</Badge>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by topic..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 text-sm bg-background border-border rounded-[0.875rem]" />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[140px] text-sm bg-background border-border rounded-[0.875rem]">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="revised">Revised</SelectItem>
            <SelectItem value="scheduled">Scheduled</SelectItem>
            <SelectItem value="sent">Sent</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Content Cards */}
      {filtered.length === 0 ? (
        <Card className="border-border backdrop-blur-[16px] bg-card/75">
          <CardContent className="pt-8 pb-8 text-center">
            <FiClock className="w-8 h-8 mx-auto text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground">No content found.</p>
            {!sampleMode && <p className="text-xs text-muted-foreground mt-1">Generate content from the Dashboard to see it here.</p>}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const isExpanded = expandedId === item.id
            return (
              <Card key={item.id} className="border-border backdrop-blur-[16px] bg-card/75 overflow-hidden">
                <div className="px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-muted/20 transition-colors" onClick={() => setExpandedId(isExpanded ? null : item.id)}>
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="flex gap-1.5">
                      {Array.isArray(item.platforms) && item.platforms.map(p => (
                        <span key={p} className="text-muted-foreground">{getPlatformIcon(p)}</span>
                      ))}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{item.topic}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <p className="text-[11px] text-muted-foreground">{formatDate(item.createdAt)}</p>
                        {item.tone && <p className="text-[11px] text-muted-foreground">| {item.tone}</p>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className={`text-[10px] ${getStatusColor(item.status)} border-0`}>{item.status}</Badge>
                    {isExpanded ? <FiChevronUp className="w-4 h-4 text-muted-foreground" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-5 pb-4 pt-0 border-t border-border/50">
                    <div className="pt-4 space-y-4">
                      {/* Quick Script Preview */}
                      {item.scripts && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {item.scripts?.instagram && (
                            <div className="p-3 rounded-[0.875rem] bg-background/60 border border-border/50">
                              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1">Instagram</p>
                              <p className="text-xs text-foreground font-medium">{item.scripts.instagram.hook}</p>
                              <p className="text-[11px] text-muted-foreground mt-1 line-clamp-3">{item.scripts.instagram.body}</p>
                            </div>
                          )}
                          {item.scripts?.facebook && (
                            <div className="p-3 rounded-[0.875rem] bg-background/60 border border-border/50">
                              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1">Facebook</p>
                              <p className="text-xs text-foreground font-medium">{item.scripts.facebook.headline}</p>
                              <p className="text-[11px] text-muted-foreground mt-1 line-clamp-3">{item.scripts.facebook.body}</p>
                            </div>
                          )}
                          {item.scripts?.tiktok && (
                            <div className="p-3 rounded-[0.875rem] bg-background/60 border border-border/50">
                              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1">TikTok</p>
                              <p className="text-xs text-foreground font-medium">{item.scripts.tiktok.hook}</p>
                              <p className="text-[11px] text-muted-foreground mt-1 line-clamp-3">{item.scripts.tiktok.script}</p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Scheduled Dates */}
                      {Array.isArray(item.scheduledDates) && item.scheduledDates.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-2">Scheduled Events</p>
                          <div className="flex flex-wrap gap-2">
                            {item.scheduledDates.map((ev, idx) => (
                              <Badge key={idx} variant="outline" className="text-[11px] border-border gap-1.5">
                                <FiCalendar className="w-3 h-3" />
                                {ev?.platform} - {ev?.scheduled_date} {ev?.scheduled_time}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Approval Info */}
                      {item.approvalEmail && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <FiMail className="w-3 h-3" />
                          Approval sent to: {item.approvalEmail}
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex items-center gap-2 pt-2">
                        <Button variant="outline" size="sm" className="rounded-[0.875rem] border-border text-xs" onClick={() => { onSelectRecord(item); onSetActiveTab('review') }}>
                          <FiEdit3 className="w-3 h-3 mr-1.5" /> Re-edit
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── Settings Screen ─────────────────────────────────────────
function SettingsScreen({ settings, onUpdate }: { settings: SettingsData; onUpdate: (s: SettingsData) => void }) {
  const [localSettings, setLocalSettings] = useState<SettingsData>(settings)
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    onUpdate(localSettings)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <h2 className="font-serif text-xl font-semibold tracking-tight text-foreground">Settings</h2>

      {saved && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-[0.875rem] bg-green-50 text-green-800 border border-green-200 text-sm">
          <FiCheck className="w-4 h-4" /> Settings saved successfully.
        </div>
      )}

      <Card className="border-border backdrop-blur-[16px] bg-card/75">
        <CardHeader className="pb-2">
          <CardTitle className="font-serif tracking-tight text-base">Default Approver</CardTitle>
          <CardDescription className="text-xs">Pre-fill the approver email when sending for approval.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input type="email" placeholder="approver@company.com" value={localSettings.defaultApproverEmail} onChange={(e) => setLocalSettings(prev => ({ ...prev, defaultApproverEmail: e.target.value }))} className="text-sm bg-background border-border rounded-[0.875rem]" />
        </CardContent>
      </Card>

      <Card className="border-border backdrop-blur-[16px] bg-card/75">
        <CardHeader className="pb-2">
          <CardTitle className="font-serif tracking-tight text-base">Default Platforms</CardTitle>
          <CardDescription className="text-xs">Pre-select platforms when creating a new content brief.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            {(['instagram', 'facebook', 'tiktok'] as const).map((p) => (
              <label key={p} className="flex items-center gap-2 cursor-pointer">
                <Checkbox checked={localSettings.defaultPlatforms[p]} onCheckedChange={(c) => setLocalSettings(prev => ({ ...prev, defaultPlatforms: { ...prev.defaultPlatforms, [p]: !!c } }))} />
                <span className="text-sm capitalize">{p}</span>
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-border backdrop-blur-[16px] bg-card/75">
        <CardHeader className="pb-2">
          <CardTitle className="font-serif tracking-tight text-base">Tone / Style Notes</CardTitle>
          <CardDescription className="text-xs">Custom style guidelines for script generation.</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea placeholder="e.g. Always use casual, upbeat language. Avoid jargon. Keep sentences short." value={localSettings.tonePreference} onChange={(e) => setLocalSettings(prev => ({ ...prev, tonePreference: e.target.value }))} rows={4} className="text-sm bg-background border-border rounded-[0.875rem] resize-none" />
        </CardContent>
      </Card>

      <Button onClick={handleSave} className="rounded-[0.875rem] bg-primary text-primary-foreground hover:bg-primary/90 text-sm">
        <FiCheck className="w-3.5 h-3.5 mr-1.5" /> Save Settings
      </Button>
    </div>
  )
}

// ─── Main Page Component ─────────────────────────────────────
export default function Page() {
  const [activeTab, setActiveTab] = useState<string>('dashboard')
  const [sampleMode, setSampleMode] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [loadingMessage, setLoadingMessage] = useState('')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Content state
  const [currentRecord, setCurrentRecord] = useState<ContentRecord | null>(null)
  const [contentHistory, setContentHistory] = useState<ContentRecord[]>([])

  // Settings
  const [settings, setSettings] = useState<SettingsData>({
    defaultApproverEmail: '',
    defaultPlatforms: { instagram: true, facebook: true, tiktok: true },
    tonePreference: '',
  })

  // Clear status message after a delay
  const showStatus = useCallback((type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text })
    setTimeout(() => setStatusMessage(null), 6000)
  }, [])

  // ─── Generate Scripts ────────────────────────────────────
  const handleGenerate = useCallback(async (topic: string, platforms: string[], tone: string) => {
    setIsLoading(true)
    setLoadingMessage('Researching trends & drafting scripts...')
    setActiveAgentId(MANAGER_AGENT_ID)
    setStatusMessage(null)

    try {
      const message = `Create content for the following brief:\n\nTopic: ${topic}\nPlatforms: ${platforms.join(', ')}\nTone/Style: ${tone || 'Creative'}\n\nPlease research current trends and generate platform-specific scripts for each selected platform.`

      const result = await callAIAgent(message, MANAGER_AGENT_ID)

      if (result.success) {
        const raw = parseAgentResult(result?.response?.result)
        const trendInsights = raw?.trend_insights as TrendInsights | undefined
        const scripts = raw?.scripts as Scripts | undefined
        const status = (raw?.status as string) ?? 'draft'
        const revisionNotes = (raw?.revision_notes as string) ?? ''

        const record: ContentRecord = {
          id: generateId(),
          topic,
          platforms,
          tone: tone || 'Creative',
          createdAt: new Date().toISOString(),
          status: 'draft',
          trendInsights: trendInsights ?? null,
          scripts: scripts ?? null,
        }

        setCurrentRecord(record)
        setContentHistory(prev => [record, ...prev])
        setActiveTab('review')
        showStatus('success', `Scripts generated successfully. Status: ${status}${revisionNotes ? ` | Notes: ${revisionNotes}` : ''}`)
      } else {
        showStatus('error', result?.error ?? 'Failed to generate scripts. Please try again.')
      }
    } catch (err) {
      showStatus('error', 'An unexpected error occurred. Please try again.')
    } finally {
      setIsLoading(false)
      setLoadingMessage('')
      setActiveAgentId(null)
    }
  }, [showStatus])

  // ─── Revise Scripts ──────────────────────────────────────
  const handleRevise = useCallback(async (feedback: string) => {
    if (!currentRecord) return
    setIsLoading(true)
    setLoadingMessage('Revising scripts based on feedback...')
    setActiveAgentId(MANAGER_AGENT_ID)
    setStatusMessage(null)

    try {
      const message = `Revise the content for:\n\nTopic: ${currentRecord.topic}\nPlatforms: ${(currentRecord.platforms ?? []).join(', ')}\nTone: ${currentRecord.tone}\n\nRevision Feedback: ${feedback}\n\nPlease update the scripts based on this feedback while maintaining trend alignment.`

      const result = await callAIAgent(message, MANAGER_AGENT_ID)

      if (result.success) {
        const raw = parseAgentResult(result?.response?.result)
        const trendInsights = raw?.trend_insights as TrendInsights | undefined
        const scripts = raw?.scripts as Scripts | undefined

        const updated: ContentRecord = {
          ...currentRecord,
          status: 'revised',
          trendInsights: trendInsights ?? currentRecord.trendInsights,
          scripts: scripts ?? currentRecord.scripts,
        }

        setCurrentRecord(updated)
        setContentHistory(prev => prev.map(c => c.id === updated.id ? updated : c))
        showStatus('success', 'Scripts revised successfully.')
      } else {
        showStatus('error', result?.error ?? 'Failed to revise scripts. Please try again.')
      }
    } catch (err) {
      showStatus('error', 'An unexpected error occurred during revision.')
    } finally {
      setIsLoading(false)
      setLoadingMessage('')
      setActiveAgentId(null)
    }
  }, [currentRecord, showStatus])

  // ─── Schedule Content ────────────────────────────────────
  const handleSchedule = useCallback(async (scheduleForm: ScheduleForm) => {
    if (!currentRecord) return
    setIsLoading(true)
    setLoadingMessage('Creating Google Calendar events...')
    setActiveAgentId(CALENDAR_AGENT_ID)
    setStatusMessage(null)

    try {
      const activePlatforms = Array.isArray(currentRecord.platforms) ? currentRecord.platforms : []
      const platformEntries = activePlatforms.map(p => {
        const sched = scheduleForm[p as keyof ScheduleForm]
        const scriptSummary = p === 'instagram' ? (currentRecord.scripts?.instagram?.hook ?? '') : p === 'facebook' ? (currentRecord.scripts?.facebook?.headline ?? '') : (currentRecord.scripts?.tiktok?.hook ?? '')
        return `Platform: ${p}\nTitle: ${currentRecord.topic} - ${p} Post\nDate: ${sched?.date ?? 'TBD'}\nTime: ${sched?.time ?? 'TBD'}\nScript Summary: ${scriptSummary}`
      }).join('\n\n')

      const message = `Create Google Calendar events for the following content posts:\n\n${platformEntries}`

      const result = await callAIAgent(message, CALENDAR_AGENT_ID)

      if (result.success) {
        const raw = parseAgentResult(result?.response?.result)
        const eventsCreated = Array.isArray(raw?.events_created) ? raw.events_created as CalendarEvent[] : []
        const calendarName = (raw?.calendar_name as string) ?? ''
        const summary = (raw?.summary as string) ?? ''

        const updated: ContentRecord = {
          ...currentRecord,
          status: 'scheduled',
          scheduledDates: eventsCreated,
        }

        setCurrentRecord(updated)
        setContentHistory(prev => prev.map(c => c.id === updated.id ? updated : c))
        showStatus('success', `${eventsCreated.length} calendar event${eventsCreated.length !== 1 ? 's' : ''} created${calendarName ? ` on "${calendarName}"` : ''}. ${summary}`)
      } else {
        showStatus('error', result?.error ?? 'Failed to schedule content. Please try again.')
      }
    } catch (err) {
      showStatus('error', 'An unexpected error occurred during scheduling.')
    } finally {
      setIsLoading(false)
      setLoadingMessage('')
      setActiveAgentId(null)
    }
  }, [currentRecord, showStatus])

  // ─── Send for Approval ───────────────────────────────────
  const handleSendApproval = useCallback(async (recipientEmail: string, customMessage: string) => {
    if (!currentRecord) return
    setIsLoading(true)
    setLoadingMessage('Sending approval email via Gmail...')
    setActiveAgentId(GMAIL_AGENT_ID)
    setStatusMessage(null)

    try {
      const igScript = currentRecord.scripts?.instagram ? `Hook: ${currentRecord.scripts.instagram.hook}\nBody: ${currentRecord.scripts.instagram.body}\nCTA: ${currentRecord.scripts.instagram.cta}\nHashtags: ${Array.isArray(currentRecord.scripts.instagram.hashtags) ? currentRecord.scripts.instagram.hashtags.join(', ') : ''}` : 'Not generated'
      const fbScript = currentRecord.scripts?.facebook ? `Headline: ${currentRecord.scripts.facebook.headline}\nBody: ${currentRecord.scripts.facebook.body}\nEngagement Question: ${currentRecord.scripts.facebook.engagement_question}\nHashtags: ${Array.isArray(currentRecord.scripts.facebook.hashtags) ? currentRecord.scripts.facebook.hashtags.join(', ') : ''}` : 'Not generated'
      const tkScript = currentRecord.scripts?.tiktok ? `Hook: ${currentRecord.scripts.tiktok.hook}\nScript: ${currentRecord.scripts.tiktok.script}\nCTA: ${currentRecord.scripts.tiktok.cta}\nSound Suggestion: ${currentRecord.scripts.tiktok.sound_suggestion}` : 'Not generated'

      const message = `Send an approval email to ${recipientEmail}.\n\nSubject: Content Approval Request - ${currentRecord.topic}\n\nInclude the following scripts:\n\nInstagram:\n${igScript}\n\nFacebook:\n${fbScript}\n\nTikTok:\n${tkScript}\n\n${customMessage ? `Custom note: ${customMessage}` : ''}`

      const result = await callAIAgent(message, GMAIL_AGENT_ID)

      if (result.success) {
        const raw = parseAgentResult(result?.response?.result)
        const emailSent = raw?.email_sent as boolean | undefined
        const recipient = (raw?.recipient as string) ?? recipientEmail
        const subject = (raw?.subject as string) ?? ''
        const sendTimestamp = (raw?.send_timestamp as string) ?? ''
        const summary = (raw?.summary as string) ?? ''

        const updated: ContentRecord = {
          ...currentRecord,
          status: 'sent',
          approvalEmail: recipient,
        }

        setCurrentRecord(updated)
        setContentHistory(prev => prev.map(c => c.id === updated.id ? updated : c))
        showStatus('success', emailSent ? `Approval email sent to ${recipient}${sendTimestamp ? ` at ${sendTimestamp}` : ''}. ${summary}` : `Email request processed. ${summary}`)
      } else {
        showStatus('error', result?.error ?? 'Failed to send approval email. Please try again.')
      }
    } catch (err) {
      showStatus('error', 'An unexpected error occurred while sending the email.')
    } finally {
      setIsLoading(false)
      setLoadingMessage('')
      setActiveAgentId(null)
    }
  }, [currentRecord, showStatus])

  // ─── Sample mode generate ────────────────────────────────
  const handleSampleGenerate = useCallback((topic: string, platforms: string[], tone: string) => {
    if (sampleMode) {
      const record: ContentRecord = {
        id: generateId(),
        topic: 'Content Creation Tips for Beginners',
        platforms: ['instagram', 'facebook', 'tiktok'],
        tone: 'Creative/Comedy',
        createdAt: new Date().toISOString(),
        status: 'draft',
        trendInsights: SAMPLE_TREND_INSIGHTS,
        scripts: SAMPLE_SCRIPTS,
      }
      setCurrentRecord(record)
      setActiveTab('review')
      return
    }
    handleGenerate(topic, platforms, tone)
  }, [sampleMode, handleGenerate])

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground font-sans leading-relaxed tracking-tight" >
        <div className="flex min-h-screen" style={{ background: 'linear-gradient(135deg, hsl(30 50% 97%) 0%, hsl(20 45% 95%) 35%, hsl(40 40% 96%) 70%, hsl(15 35% 97%) 100%)' }}>
          {/* Sidebar */}
          <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

          {/* Main Content */}
          <div className="flex-1 min-h-screen flex flex-col">
            {/* Top Bar */}
            <div className="h-14 border-b border-border bg-card/40 backdrop-blur-[16px] flex items-center justify-between px-6">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-medium text-foreground capitalize">
                  {activeTab === 'content-history' ? 'Content History' : activeTab === 'review' ? 'Content Review' : activeTab}
                </h2>
                {activeAgentId && (
                  <Badge variant="secondary" className="text-[10px] border-0 bg-primary/10 text-primary gap-1">
                    <FiRefreshCw className="w-2.5 h-2.5 animate-spin" />
                    {activeAgentId === MANAGER_AGENT_ID ? 'Content Manager' : activeAgentId === CALENDAR_AGENT_ID ? 'Calendar Agent' : 'Gmail Agent'} active
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-3">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={(checked) => {
                  setSampleMode(checked)
                  if (checked) {
                    const record: ContentRecord = {
                      id: 'sample-active',
                      topic: 'Content Creation Tips for Beginners',
                      platforms: ['instagram', 'facebook', 'tiktok'],
                      tone: 'Creative/Comedy',
                      createdAt: new Date().toISOString(),
                      status: 'draft',
                      trendInsights: SAMPLE_TREND_INSIGHTS,
                      scripts: SAMPLE_SCRIPTS,
                    }
                    setCurrentRecord(record)
                  }
                }} />
              </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-hidden">
              {isLoading && <LoadingOverlay message={loadingMessage} />}

              {activeTab === 'dashboard' && (
                <ScrollArea className="h-[calc(100vh-3.5rem)]">
                  <DashboardScreen onGenerate={handleSampleGenerate} isLoading={isLoading} contentHistory={contentHistory} sampleMode={sampleMode} settings={settings} />
                </ScrollArea>
              )}

              {activeTab === 'review' && (
                <ContentReviewScreen
                  currentRecord={sampleMode ? (currentRecord ?? {
                    id: 'sample-active',
                    topic: 'Content Creation Tips for Beginners',
                    platforms: ['instagram', 'facebook', 'tiktok'],
                    tone: 'Creative/Comedy',
                    createdAt: new Date().toISOString(),
                    status: 'draft',
                    trendInsights: SAMPLE_TREND_INSIGHTS,
                    scripts: SAMPLE_SCRIPTS,
                  }) : currentRecord}
                  onUpdate={setCurrentRecord}
                  onRevise={handleRevise}
                  onSchedule={handleSchedule}
                  onSendApproval={handleSendApproval}
                  isLoading={isLoading}
                  loadingMessage={loadingMessage}
                  activeAgentId={activeAgentId}
                  statusMessage={statusMessage}
                  settings={settings}
                />
              )}

              {activeTab === 'content-history' && (
                <ScrollArea className="h-[calc(100vh-3.5rem)]">
                  <ContentHistoryScreen contentHistory={contentHistory} sampleMode={sampleMode} onSelectRecord={setCurrentRecord} onSetActiveTab={setActiveTab} />
                </ScrollArea>
              )}

              {activeTab === 'settings' && (
                <ScrollArea className="h-[calc(100vh-3.5rem)]">
                  <SettingsScreen settings={settings} onUpdate={setSettings} />
                </ScrollArea>
              )}
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
