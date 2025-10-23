'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { RLSService } from '@/lib/supabase/services/rlsService'
import { useRLS } from '@/hooks/useRLS'
import { Users, UserPlus, UserMinus, Shield, AlertCircle, Trash2 } from 'lucide-react'

interface UserRoleManagerProps {
  restaurantId: string
}

export function UserRoleManager({ restaurantId }: UserRoleManagerProps) {
  const [users, setUsers] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isAddingUser, setIsAddingUser] = useState(false)
  const [newUserEmail, setNewUserEmail] = useState('')
  const [newUserRole, setNewUserRole] = useState<'staff' | 'manager' | 'admin' | 'owner'>('staff')
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  const { permissions, userRole } = useRLS(restaurantId)

  const loadUsers = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const restaurantUsers = await RLSService.getRestaurantUsers(restaurantId)
      setUsers(restaurantUsers)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users')
    } finally {
      setIsLoading(false)
    }
  }

  const addUser = async () => {
    if (!newUserEmail || !newUserRole) {
      setError('Please provide both email and role')
      return
    }

    setIsAddingUser(true)
    setError(null)

    try {
      // In a real implementation, you would need to:
      // 1. Look up the user by email in auth.users
      // 2. Get their user ID
      // 3. Add them to the restaurant
      
      // For now, we'll show how this would work with a known user ID
      console.log('Would add user:', { email: newUserEmail, role: newUserRole })
      
      // Simulated success - in real implementation:
      // await RLSService.addUserToRestaurant(restaurantId, userId, newUserRole)
      
      setNewUserEmail('')
      setNewUserRole('staff')
      setIsAddDialogOpen(false)
      await loadUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add user')
    } finally {
      setIsAddingUser(false)
    }
  }

  const updateUserRole = async (userId: string, newRole: 'staff' | 'manager' | 'admin' | 'owner') => {
    try {
      setError(null)
      await RLSService.updateUserRole(restaurantId, userId, newRole)
      await loadUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user role')
    }
  }

  const removeUser = async (userId: string) => {
    try {
      setError(null)
      await RLSService.removeUserFromRestaurant(restaurantId, userId)
      await loadUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove user')
    }
  }

  useEffect(() => {
    if (restaurantId && permissions.canManageUsers) {
      loadUsers()
    }
  }, [restaurantId, permissions.canManageUsers])

  if (!permissions.canManageUsers) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            User Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              You don't have permission to manage users. Contact an administrator.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'owner': return 'default'
      case 'admin': return 'secondary'
      case 'manager': return 'outline'
      case 'staff': return 'outline'
      default: return 'outline'
    }
  }

  const canModifyUser = (targetRole: string) => {
    const roleHierarchy = { staff: 1, manager: 2, admin: 3, owner: 4 }
    const currentLevel = roleHierarchy[userRole as keyof typeof roleHierarchy] || 0
    const targetLevel = roleHierarchy[targetRole as keyof typeof roleHierarchy] || 0
    return currentLevel >= targetLevel
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          User Management
        </CardTitle>
        <CardDescription>
          Manage user access and roles for this restaurant
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Add User Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full">
              <UserPlus className="h-4 w-4 mr-2" />
              Add User
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add User to Restaurant</DialogTitle>
              <DialogDescription>
                Add a new user to this restaurant with the specified role.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="user-email">User Email</Label>
                <Input
                  id="user-email"
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="user@example.com"
                />
              </div>
              <div>
                <Label htmlFor="user-role">Role</Label>
                <Select value={newUserRole} onValueChange={(value: any) => setNewUserRole(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="staff">Staff</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    {(userRole === 'admin' || userRole === 'owner') && (
                      <SelectItem value="admin">Admin</SelectItem>
                    )}
                    {userRole === 'owner' && (
                      <SelectItem value="owner">Owner</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={addUser} disabled={isAddingUser}>
                {isAddingUser ? 'Adding...' : 'Add User'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Users List */}
        {isLoading ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Loading users...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-8">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No users found for this restaurant</p>
          </div>
        ) : (
          <div className="space-y-4">
            <h3 className="font-semibold">Restaurant Users ({users.length})</h3>
            <div className="space-y-2">
              {users.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">
                        {user.user?.email || `User ${user.user_id.slice(0, 8)}...`}
                      </p>
                      <Badge variant={getRoleBadgeVariant(user.role)}>
                        {user.role}
                      </Badge>
                      {!user.is_active && (
                        <Badge variant="destructive">Inactive</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Added: {new Date(user.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {canModifyUser(user.role) && user.role !== 'owner' && (
                      <>
                        <Select
                          value={user.role}
                          onValueChange={(newRole: any) => updateUserRole(user.user_id, newRole)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="staff">Staff</SelectItem>
                            <SelectItem value="manager">Manager</SelectItem>
                            {(userRole === 'admin' || userRole === 'owner') && (
                              <SelectItem value="admin">Admin</SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeUser(user.user_id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Role Hierarchy Info */}
        <div className="mt-6 p-4 bg-muted rounded-lg">
          <h4 className="font-semibold mb-2">Role Hierarchy</h4>
          <div className="text-sm text-muted-foreground space-y-1">
            <p><strong>Owner:</strong> Full access, can manage all users and settings</p>
            <p><strong>Admin:</strong> Can manage users (except owners), full operational access</p>
            <p><strong>Manager:</strong> Can manage menu, orders, and settings</p>
            <p><strong>Staff:</strong> Can manage menu and orders</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}