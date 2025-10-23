'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { UserService, type UserProfile } from '@/lib/services/userService'
import { SessionService, type UserSession, type SessionActivity } from '@/lib/services/sessionService'
import { useAuth } from '@/contexts/auth-context'
import { useToast } from '@/hooks/use-toast'
import { 
  User, 
  Shield, 
  Activity, 
  Clock, 
  Monitor, 
  Smartphone, 
  Globe,
  Save,
  Key,
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff
} from 'lucide-react'

export function UserProfile() {
  const { user: currentUser, refreshSession } = useAuth()
  const { toast } = useToast()
  
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [sessions, setSessions] = useState<UserSession[]>([])
  const [activities, setActivities] = useState<SessionActivity[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  
  // Form states
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    email: ''
  })
  
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [showSessions, setShowSessions] = useState(false)

  useEffect(() => {
    if (currentUser) {
      loadUserProfile()
      loadUserSessions()
    }
  }, [currentUser])

  const loadUserProfile = async () => {
    if (!currentUser) return

    try {
      setLoading(true)
      const userProfile = await UserService.getUserProfile(currentUser.id)
      
      if (userProfile) {
        setProfile(userProfile)
        setProfileForm({
          firstName: userProfile.firstName || '',
          lastName: userProfile.lastName || '',
          email: userProfile.email || ''
        })
      }
    } catch (error) {
      console.error('Error loading user profile:', error)
      toast({
        title: 'Fel',
        description: 'Kunde inte ladda användarprofil',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const loadUserSessions = async () => {
    if (!currentUser) return

    try {
      const userSessions = await SessionService.getUserSessions(currentUser.id)
      setSessions(userSessions)

      // Load activities for the most recent session
      if (userSessions.length > 0) {
        const recentSession = userSessions[0]
        const sessionActivities = await SessionService.getSessionActivities(recentSession.sessionId)
        setActivities(sessionActivities)
      }
    } catch (error) {
      console.error('Error loading user sessions:', error)
    }
  }

  const handleUpdateProfile = async () => {
    if (!currentUser || !profile) return

    try {
      setSaving(true)
      setErrors({})
      
      // Validate form
      const newErrors: Record<string, string> = {}
      if (!profileForm.firstName.trim()) newErrors.firstName = 'Förnamn krävs'
      if (!profileForm.lastName.trim()) newErrors.lastName = 'Efternamn krävs'
      if (!profileForm.email.trim()) newErrors.email = 'E-post krävs'
      
      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors)
        return
      }

      const updatedProfile = await UserService.updateUser(currentUser.id, {
        firstName: profileForm.firstName,
        lastName: profileForm.lastName
      })
      
      setProfile(updatedProfile)
      
      toast({
        title: 'Profil uppdaterad',
        description: 'Din profil har uppdaterats framgångsrikt',
      })
    } catch (error) {
      console.error('Error updating profile:', error)
      toast({
        title: 'Fel',
        description: 'Kunde inte uppdatera profil',
        variant: 'destructive'
      })
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async () => {
    if (!currentUser) return

    try {
      setSaving(true)
      setErrors({})
      
      // Validate form
      const newErrors: Record<string, string> = {}
      if (!passwordForm.newPassword || passwordForm.newPassword.length < 6) {
        newErrors.newPassword = 'Nytt lösenord måste vara minst 6 tecken'
      }
      if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        newErrors.confirmPassword = 'Lösenorden matchar inte'
      }
      
      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors)
        return
      }

      await UserService.changeUserPassword(currentUser.id, passwordForm.newPassword)
      
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
      
      toast({
        title: 'Lösenord ändrat',
        description: 'Ditt lösenord har ändrats framgångsrikt',
      })
    } catch (error) {
      console.error('Error changing password:', error)
      toast({
        title: 'Fel',
        description: 'Kunde inte ändra lösenord',
        variant: 'destructive'
      })
    } finally {
      setSaving(false)
    }
  }

  const handleEndSession = async (sessionId: string) => {
    try {
      await SessionService.endSession(sessionId)
      await loadUserSessions()
      
      toast({
        title: 'Session avslutad',
        description: 'Sessionen har avslutats',
      })
    } catch (error) {
      console.error('Error ending session:', error)
      toast({
        title: 'Fel',
        description: 'Kunde inte avsluta session',
        variant: 'destructive'
      })
    }
  }

  const handleEndAllSessions = async () => {
    if (!currentUser) return
    if (!confirm('Är du säker på att du vill avsluta alla sessioner? Du kommer att loggas ut från alla enheter.')) return

    try {
      await SessionService.endAllUserSessions(currentUser.id)
      
      toast({
        title: 'Alla sessioner avslutade',
        description: 'Du har loggats ut från alla enheter',
      })
      
      // Redirect to login after a short delay
      setTimeout(() => {
        window.location.href = '/admin/login'
      }, 2000)
    } catch (error) {
      console.error('Error ending all sessions:', error)
      toast({
        title: 'Fel',
        description: 'Kunde inte avsluta alla sessioner',
        variant: 'destructive'
      })
    }
  }

  const getRoleBadgeVariant = (role: UserProfile['role']) => {
    switch (role) {
      case 'owner': return 'default'
      case 'admin': return 'secondary'
      case 'manager': return 'outline'
      case 'staff': return 'outline'
      default: return 'outline'
    }
  }

  const getDeviceIcon = (userAgent?: string) => {
    if (!userAgent) return <Monitor className="w-4 h-4" />
    
    const ua = userAgent.toLowerCase()
    if (ua.includes('mobile') || ua.includes('android') || ua.includes('iphone')) {
      return <Smartphone className="w-4 h-4" />
    }
    return <Monitor className="w-4 h-4" />
  }

  const formatDuration = (start: string, end?: string) => {
    const startTime = new Date(start).getTime()
    const endTime = end ? new Date(end).getTime() : Date.now()
    const duration = endTime - startTime
    
    const hours = Math.floor(duration / (1000 * 60 * 60))
    const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60))
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!profile) {
    return (
      <Card>
        <CardContent className="p-6">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Kunde inte ladda användarprofil
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Min profil</h2>
          <p className="text-muted-foreground">
            Hantera dina kontoinställningar och säkerhet
          </p>
        </div>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList>
          <TabsTrigger value="profile">Profil</TabsTrigger>
          <TabsTrigger value="security">Säkerhet</TabsTrigger>
          <TabsTrigger value="sessions">Sessioner</TabsTrigger>
          <TabsTrigger value="activity">Aktivitet</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Profilinformation
              </CardTitle>
              <CardDescription>
                Uppdatera din personliga information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                  {profile.firstName?.[0]}{profile.lastName?.[0]}
                </div>
                <div>
                  <div className="font-medium">{profile.firstName} {profile.lastName}</div>
                  <div className="text-sm text-muted-foreground">{profile.email}</div>
                  <Badge variant={getRoleBadgeVariant(profile.role)} className="mt-1">
                    <Shield className="w-3 h-3 mr-1" />
                    {profile.role === 'owner' ? 'Ägare' :
                     profile.role === 'admin' ? 'Administratör' :
                     profile.role === 'manager' ? 'Chef' :
                     profile.role === 'staff' ? 'Personal' : 'Användare'}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">Förnamn</Label>
                  <Input
                    id="firstName"
                    value={profileForm.firstName}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, firstName: e.target.value }))}
                    className={errors.firstName ? 'border-red-500' : ''}
                  />
                  {errors.firstName && (
                    <p className="text-sm text-red-500 mt-1">{errors.firstName}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="lastName">Efternamn</Label>
                  <Input
                    id="lastName"
                    value={profileForm.lastName}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, lastName: e.target.value }))}
                    className={errors.lastName ? 'border-red-500' : ''}
                  />
                  {errors.lastName && (
                    <p className="text-sm text-red-500 mt-1">{errors.lastName}</p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="email">E-post</Label>
                <Input
                  id="email"
                  type="email"
                  value={profileForm.email}
                  disabled
                  className="bg-muted"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  E-postadressen kan inte ändras. Kontakta en administratör för att ändra den.
                </p>
              </div>

              <Button onClick={handleUpdateProfile} disabled={saving}>
                <Save className="w-4 h-4 mr-2" />
                {saving ? 'Sparar...' : 'Spara ändringar'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="w-5 h-5" />
                Ändra lösenord
              </CardTitle>
              <CardDescription>
                Uppdatera ditt lösenord för ökad säkerhet
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="newPassword">Nytt lösenord</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                  className={errors.newPassword ? 'border-red-500' : ''}
                />
                {errors.newPassword && (
                  <p className="text-sm text-red-500 mt-1">{errors.newPassword}</p>
                )}
              </div>

              <div>
                <Label htmlFor="confirmPassword">Bekräfta nytt lösenord</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  className={errors.confirmPassword ? 'border-red-500' : ''}
                />
                {errors.confirmPassword && (
                  <p className="text-sm text-red-500 mt-1">{errors.confirmPassword}</p>
                )}
              </div>

              <Button onClick={handleChangePassword} disabled={saving}>
                <Key className="w-4 h-4 mr-2" />
                {saving ? 'Ändrar...' : 'Ändra lösenord'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sessions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Aktiva sessioner ({sessions.filter(s => s.isActive).length})
              </CardTitle>
              <CardDescription>
                Hantera dina aktiva inloggningar
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sessions.filter(s => s.isActive).map((session) => (
                  <div key={session.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getDeviceIcon(session.userAgent)}
                      <div>
                        <div className="font-medium">
                          {session.userAgent ? (
                            session.userAgent.includes('Chrome') ? 'Chrome' :
                            session.userAgent.includes('Firefox') ? 'Firefox' :
                            session.userAgent.includes('Safari') ? 'Safari' :
                            'Okänd webbläsare'
                          ) : 'Okänd enhet'}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {session.ipAddress && (
                            <>
                              <Globe className="w-3 h-3 inline mr-1" />
                              {session.ipAddress} • 
                            </>
                          )}
                          <Clock className="w-3 h-3 inline mr-1" />
                          Senaste aktivitet: {new Date(session.lastActivity).toLocaleString('sv-SE')}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Aktiv i {formatDuration(session.createdAt)}
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEndSession(session.sessionId)}
                    >
                      Avsluta
                    </Button>
                  </div>
                ))}

                {sessions.filter(s => s.isActive).length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    Inga aktiva sessioner
                  </div>
                )}

                {sessions.filter(s => s.isActive).length > 1 && (
                  <div className="pt-4 border-t">
                    <Button
                      variant="destructive"
                      onClick={handleEndAllSessions}
                    >
                      Avsluta alla sessioner
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Senaste aktivitet
              </CardTitle>
              <CardDescription>
                Din senaste kontoaktivitet
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Åtgärd</TableHead>
                    <TableHead>Tidpunkt</TableHead>
                    <TableHead>IP-adress</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activities.slice(0, 20).map((activity) => (
                    <TableRow key={activity.id}>
                      <TableCell>
                        <div className="font-medium">
                          {activity.action === 'session_started' ? 'Session startad' :
                           activity.action === 'session_ended' ? 'Session avslutad' :
                           activity.action === 'session_refreshed' ? 'Session uppdaterad' :
                           activity.action === 'user_logout' ? 'Utloggning' :
                           activity.action === 'page_visible' ? 'Sida synlig' :
                           activity.action === 'page_hidden' ? 'Sida dold' :
                           activity.action}
                        </div>
                      </TableCell>
                      <TableCell>
                        {new Date(activity.timestamp).toLocaleString('sv-SE')}
                      </TableCell>
                      <TableCell>
                        {activity.ipAddress || 'Okänd'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {activities.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  Ingen aktivitet att visa
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}