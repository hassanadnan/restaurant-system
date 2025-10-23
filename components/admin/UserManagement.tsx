'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { UserService, type UserProfile, type CreateUserRequest, type UpdateUserRequest } from '@/lib/services/userService'
import { SessionService, type UserSession } from '@/lib/services/sessionService'
import { useAuth } from '@/contexts/auth-context'
import { useToast } from '@/hooks/use-toast'
import { 
  Users, 
  UserPlus, 
  Edit, 
  Trash2, 
  Shield, 
  ShieldCheck, 
  Clock, 
  Activity,
  Eye,
  EyeOff,
  Key,
  Mail,
  AlertCircle,
  CheckCircle
} from 'lucide-react'

interface UserManagementProps {
  restaurantId: string
}

export function UserManagement({ restaurantId }: UserManagementProps) {
  const { user: currentUser } = useAuth()
  const { toast } = useToast()
  
  const [users, setUsers] = useState<UserProfile[]>([])
  const [sessions, setSessions] = useState<Record<string, UserSession[]>>({})
  const [loading, setLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showSessionsDialog, setShowSessionsDialog] = useState(false)
  
  // Form states
  const [createForm, setCreateForm] = useState<CreateUserRequest>({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    role: 'staff',
    restaurantId
  })
  
  const [editForm, setEditForm] = useState<UpdateUserRequest>({
    firstName: '',
    lastName: '',
    role: 'staff',
    isActive: true
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    loadUsers()
  }, [restaurantId])

  const loadUsers = async () => {
    try {
      setLoading(true)
      const usersData = await UserService.getUsers(restaurantId)
      setUsers(usersData)
      
      // Load session data for each user
      const sessionData: Record<string, UserSession[]> = {}
      for (const user of usersData) {
        const userSessions = await SessionService.getUserSessions(user.id)
        sessionData[user.id] = userSessions
      }
      setSessions(sessionData)
    } catch (error) {
      console.error('Error loading users:', error)
      toast({
        title: 'Fel',
        description: 'Kunde inte ladda användare',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCreateUser = async () => {
    try {
      setErrors({})
      
      // Validate form
      const newErrors: Record<string, string> = {}
      if (!createForm.email) newErrors.email = 'E-post krävs'
      if (!createForm.password || createForm.password.length < 6) {
        newErrors.password = 'Lösenord måste vara minst 6 tecken'
      }
      if (!createForm.firstName) newErrors.firstName = 'Förnamn krävs'
      
      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors)
        return
      }

      const newUser = await UserService.createUser(createForm)
      setUsers(prev => [newUser, ...prev])
      setShowCreateDialog(false)
      setCreateForm({
        email: '',
        password: '',
        firstName: '',
        lastName: '',
        role: 'staff',
        restaurantId
      })
      
      toast({
        title: 'Användare skapad',
        description: `${newUser.firstName} ${newUser.lastName} har lagts till`,
      })
    } catch (error) {
      console.error('Error creating user:', error)
      toast({
        title: 'Fel',
        description: 'Kunde inte skapa användare',
        variant: 'destructive'
      })
    }
  }

  const handleEditUser = async () => {
    if (!selectedUser) return

    try {
      setErrors({})
      
      const updatedUser = await UserService.updateUser(selectedUser.id, editForm)
      setUsers(prev => prev.map(u => u.id === selectedUser.id ? updatedUser : u))
      setShowEditDialog(false)
      setSelectedUser(null)
      
      toast({
        title: 'Användare uppdaterad',
        description: `${updatedUser.firstName} ${updatedUser.lastName} har uppdaterats`,
      })
    } catch (error) {
      console.error('Error updating user:', error)
      toast({
        title: 'Fel',
        description: 'Kunde inte uppdatera användare',
        variant: 'destructive'
      })
    }
  }

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Är du säker på att du vill ta bort denna användare?')) return

    try {
      await UserService.deleteUser(userId)
      setUsers(prev => prev.filter(u => u.id !== userId))
      
      toast({
        title: 'Användare borttagen',
        description: 'Användaren har tagits bort från systemet',
      })
    } catch (error) {
      console.error('Error deleting user:', error)
      toast({
        title: 'Fel',
        description: 'Kunde inte ta bort användare',
        variant: 'destructive'
      })
    }
  }

  const handleToggleUserStatus = async (userId: string, isActive: boolean) => {
    try {
      if (isActive) {
        await UserService.deactivateUser(userId)
      } else {
        await UserService.activateUser(userId)
      }
      
      setUsers(prev => prev.map(u => 
        u.id === userId ? { ...u, isActive: !isActive } : u
      ))
      
      toast({
        title: isActive ? 'Användare inaktiverad' : 'Användare aktiverad',
        description: `Användaren har ${isActive ? 'inaktiverats' : 'aktiverats'}`,
      })
    } catch (error) {
      console.error('Error toggling user status:', error)
      toast({
        title: 'Fel',
        description: 'Kunde inte ändra användarstatus',
        variant: 'destructive'
      })
    }
  }

  const handleForceLogout = async (userId: string) => {
    if (!confirm('Är du säker på att du vill logga ut denna användare från alla enheter?')) return

    try {
      await SessionService.forceLogoutUser(userId)
      
      // Refresh session data
      const userSessions = await SessionService.getUserSessions(userId)
      setSessions(prev => ({ ...prev, [userId]: userSessions }))
      
      toast({
        title: 'Användare utloggad',
        description: 'Användaren har loggats ut från alla enheter',
      })
    } catch (error) {
      console.error('Error forcing logout:', error)
      toast({
        title: 'Fel',
        description: 'Kunde inte logga ut användare',
        variant: 'destructive'
      })
    }
  }

  const handleSendPasswordReset = async (email: string) => {
    try {
      await UserService.sendPasswordReset(email)
      toast({
        title: 'Återställningslänk skickad',
        description: `En länk för lösenordsåterställning har skickats till ${email}`,
      })
    } catch (error) {
      console.error('Error sending password reset:', error)
      toast({
        title: 'Fel',
        description: 'Kunde inte skicka återställningslänk',
        variant: 'destructive'
      })
    }
  }

  const openEditDialog = (user: UserProfile) => {
    setSelectedUser(user)
    setEditForm({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      role: user.role,
      isActive: user.isActive
    })
    setShowEditDialog(true)
  }

  const openSessionsDialog = (user: UserProfile) => {
    setSelectedUser(user)
    setShowSessionsDialog(true)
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

  const getRoleIcon = (role: UserProfile['role']) => {
    switch (role) {
      case 'owner': return <ShieldCheck className="w-3 h-3" />
      case 'admin': return <Shield className="w-3 h-3" />
      default: return <Users className="w-3 h-3" />
    }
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Användarhantering</h2>
          <p className="text-muted-foreground">
            Hantera användare och deras behörigheter
          </p>
        </div>
        
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="w-4 h-4 mr-2" />
              Lägg till användare
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Skapa ny användare</DialogTitle>
              <DialogDescription>
                Lägg till en ny användare till restaurangen
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">Förnamn</Label>
                  <Input
                    id="firstName"
                    value={createForm.firstName}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, firstName: e.target.value }))}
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
                    value={createForm.lastName}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, lastName: e.target.value }))}
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="email">E-post</Label>
                <Input
                  id="email"
                  type="email"
                  value={createForm.email}
                  onChange={(e) => setCreateForm(prev => ({ ...prev, email: e.target.value }))}
                  className={errors.email ? 'border-red-500' : ''}
                />
                {errors.email && (
                  <p className="text-sm text-red-500 mt-1">{errors.email}</p>
                )}
              </div>
              
              <div>
                <Label htmlFor="password">Lösenord</Label>
                <Input
                  id="password"
                  type="password"
                  value={createForm.password}
                  onChange={(e) => setCreateForm(prev => ({ ...prev, password: e.target.value }))}
                  className={errors.password ? 'border-red-500' : ''}
                />
                {errors.password && (
                  <p className="text-sm text-red-500 mt-1">{errors.password}</p>
                )}
              </div>
              
              <div>
                <Label htmlFor="role">Roll</Label>
                <Select
                  value={createForm.role}
                  onValueChange={(value) => setCreateForm(prev => ({ ...prev, role: value as UserProfile['role'] }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="staff">Personal</SelectItem>
                    <SelectItem value="manager">Chef</SelectItem>
                    <SelectItem value="admin">Administratör</SelectItem>
                    <SelectItem value="owner">Ägare</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                Avbryt
              </Button>
              <Button onClick={handleCreateUser}>
                Skapa användare
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Användare ({users.length})</CardTitle>
          <CardDescription>
            Alla användare registrerade för denna restaurang
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Namn</TableHead>
                <TableHead>E-post</TableHead>
                <TableHead>Roll</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Aktiva sessioner</TableHead>
                <TableHead>Senaste aktivitet</TableHead>
                <TableHead>Åtgärder</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => {
                const userSessions = sessions[user.id] || []
                const activeSessions = userSessions.filter(s => s.isActive).length
                const lastActivity = userSessions.length > 0 
                  ? new Date(Math.max(...userSessions.map(s => new Date(s.lastActivity).getTime())))
                  : null

                return (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {user.firstName} {user.lastName}
                        </div>
                        {user.phone && (
                          <div className="text-sm text-muted-foreground">
                            {user.phone}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge variant={getRoleBadgeVariant(user.role)} className="flex items-center gap-1 w-fit">
                        {getRoleIcon(user.role)}
                        {user.role === 'owner' ? 'Ägare' :
                         user.role === 'admin' ? 'Admin' :
                         user.role === 'manager' ? 'Chef' :
                         user.role === 'staff' ? 'Personal' : 'Användare'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {user.isActive ? (
                          <Badge variant="outline" className="text-green-600 border-green-600">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Aktiv
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-red-600 border-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Inaktiv
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-muted-foreground" />
                        <span>{activeSessions}</span>
                        {activeSessions > 0 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openSessionsDialog(user)}
                          >
                            <Eye className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {lastActivity ? (
                        <div className="text-sm">
                          {lastActivity.toLocaleDateString('sv-SE')} {lastActivity.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Aldrig</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditDialog(user)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleUserStatus(user.id, user.isActive)}
                        >
                          {user.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                        
                        {user.email && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSendPasswordReset(user.email!)}
                            title="Skicka lösenordsåterställning"
                          >
                            <Key className="w-4 h-4" />
                          </Button>
                        )}
                        
                        {activeSessions > 0 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleForceLogout(user.id)}
                            title="Logga ut från alla enheter"
                          >
                            <Clock className="w-4 h-4" />
                          </Button>
                        )}
                        
                        {user.id !== currentUser?.id && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteUser(user.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit User Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Redigera användare</DialogTitle>
            <DialogDescription>
              Uppdatera användarinformation och behörigheter
            </DialogDescription>
          </DialogHeader>
          
          {selectedUser && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="editFirstName">Förnamn</Label>
                  <Input
                    id="editFirstName"
                    value={editForm.firstName}
                    onChange={(e) => setEditForm(prev => ({ ...prev, firstName: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="editLastName">Efternamn</Label>
                  <Input
                    id="editLastName"
                    value={editForm.lastName}
                    onChange={(e) => setEditForm(prev => ({ ...prev, lastName: e.target.value }))}
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="editRole">Roll</Label>
                <Select
                  value={editForm.role}
                  onValueChange={(value) => setEditForm(prev => ({ ...prev, role: value as UserProfile['role'] }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="staff">Personal</SelectItem>
                    <SelectItem value="manager">Chef</SelectItem>
                    <SelectItem value="admin">Administratör</SelectItem>
                    <SelectItem value="owner">Ägare</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="editIsActive"
                  checked={editForm.isActive}
                  onChange={(e) => setEditForm(prev => ({ ...prev, isActive: e.target.checked }))}
                  className="rounded border-gray-300"
                />
                <Label htmlFor="editIsActive">Aktiv användare</Label>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Avbryt
            </Button>
            <Button onClick={handleEditUser}>
              Spara ändringar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Sessions Dialog */}
      <Dialog open={showSessionsDialog} onOpenChange={setShowSessionsDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Aktiva sessioner</DialogTitle>
            <DialogDescription>
              {selectedUser && `Sessioner för ${selectedUser.firstName} ${selectedUser.lastName}`}
            </DialogDescription>
          </DialogHeader>
          
          {selectedUser && (
            <div className="space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>IP-adress</TableHead>
                    <TableHead>Enhet</TableHead>
                    <TableHead>Senaste aktivitet</TableHead>
                    <TableHead>Skapad</TableHead>
                    <TableHead>Åtgärder</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(sessions[selectedUser.id] || []).filter(s => s.isActive).map((session) => (
                    <TableRow key={session.id}>
                      <TableCell>{session.ipAddress || 'Okänd'}</TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {session.userAgent ? (
                            session.userAgent.length > 50 
                              ? `${session.userAgent.substring(0, 50)}...`
                              : session.userAgent
                          ) : 'Okänd enhet'}
                        </div>
                      </TableCell>
                      <TableCell>
                        {new Date(session.lastActivity).toLocaleString('sv-SE')}
                      </TableCell>
                      <TableCell>
                        {new Date(session.createdAt).toLocaleString('sv-SE')}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => SessionService.endSession(session.sessionId)}
                          className="text-red-600 hover:text-red-700"
                        >
                          Avsluta
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              
              {(sessions[selectedUser.id] || []).filter(s => s.isActive).length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  Inga aktiva sessioner
                </div>
              )}
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSessionsDialog(false)}>
              Stäng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}