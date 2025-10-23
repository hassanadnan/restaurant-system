'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { useRLS } from '@/hooks/useRLS'
import { RLSService } from '@/lib/supabase/services/rlsService'
import { CheckCircle, XCircle, AlertCircle, Shield, Users, Database } from 'lucide-react'

interface RLSTestPanelProps {
  restaurantId?: string
}

export function RLSTestPanel({ restaurantId: initialRestaurantId }: RLSTestPanelProps) {
  const [testRestaurantId, setTestRestaurantId] = useState(initialRestaurantId || '')
  const [testResults, setTestResults] = useState<any>(null)
  const [isTestingRLS, setIsTestingRLS] = useState(false)
  const [isTestingUsers, setIsTestingUsers] = useState(false)
  const [userTestResults, setUserTestResults] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)

  const { user, userRole, permissions, restaurantIds, isLoading } = useRLS(testRestaurantId)

  const runRLSTest = async () => {
    if (!testRestaurantId) {
      setError('Please enter a restaurant ID to test')
      return
    }

    setIsTestingRLS(true)
    setError(null)

    try {
      const results = await RLSService.testRLSPolicies(testRestaurantId)
      setTestResults(results)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to test RLS policies')
    } finally {
      setIsTestingRLS(false)
    }
  }

  const testUserManagement = async () => {
    if (!testRestaurantId) {
      setError('Please enter a restaurant ID to test')
      return
    }

    setIsTestingUsers(true)
    setError(null)

    try {
      const users = await RLSService.getRestaurantUsers(testRestaurantId)
      setUserTestResults(users)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to test user management')
    } finally {
      setIsTestingUsers(false)
    }
  }

  const StatusIcon = ({ status }: { status: boolean }) => (
    status ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <XCircle className="h-4 w-4 text-red-500" />
    )
  )

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            RLS Test Panel
          </CardTitle>
          <CardDescription>Loading user permissions...</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Row Level Security Test Panel
          </CardTitle>
          <CardDescription>
            Test RLS policies and user permissions for multi-tenant data isolation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Current User Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Current User Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>User ID</Label>
                <p className="text-sm text-muted-foreground">
                  {user?.id || 'Not authenticated'}
                </p>
              </div>
              <div>
                <Label>Email</Label>
                <p className="text-sm text-muted-foreground">
                  {user?.email || 'Not available'}
                </p>
              </div>
              <div>
                <Label>Restaurant Access</Label>
                <div className="flex flex-wrap gap-1">
                  {restaurantIds.length > 0 ? (
                    restaurantIds.map(id => (
                      <Badge key={id} variant="secondary" className="text-xs">
                        {id.slice(0, 8)}...
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">No access</span>
                  )}
                </div>
              </div>
              <div>
                <Label>Current Role</Label>
                <p className="text-sm text-muted-foreground">
                  {userRole ? (
                    <Badge variant={userRole === 'owner' ? 'default' : 'secondary'}>
                      {userRole}
                    </Badge>
                  ) : (
                    'No role assigned'
                  )}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Permissions Display */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Current Permissions</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-2">
                <StatusIcon status={permissions.canManageMenu} />
                <span className="text-sm">Manage Menu</span>
              </div>
              <div className="flex items-center gap-2">
                <StatusIcon status={permissions.canManageOrders} />
                <span className="text-sm">Manage Orders</span>
              </div>
              <div className="flex items-center gap-2">
                <StatusIcon status={permissions.canManageUsers} />
                <span className="text-sm">Manage Users</span>
              </div>
              <div className="flex items-center gap-2">
                <StatusIcon status={permissions.canManageSettings} />
                <span className="text-sm">Manage Settings</span>
              </div>
              <div className="flex items-center gap-2">
                <StatusIcon status={permissions.canViewReports} />
                <span className="text-sm">View Reports</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* RLS Testing */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Database className="h-5 w-5" />
              RLS Policy Testing
            </h3>
            
            <div className="flex gap-2">
              <div className="flex-1">
                <Label htmlFor="restaurant-id">Restaurant ID to Test</Label>
                <Input
                  id="restaurant-id"
                  value={testRestaurantId}
                  onChange={(e) => setTestRestaurantId(e.target.value)}
                  placeholder="Enter restaurant UUID"
                />
              </div>
              <div className="flex items-end">
                <Button 
                  onClick={runRLSTest} 
                  disabled={isTestingRLS || !testRestaurantId}
                  className="whitespace-nowrap"
                >
                  {isTestingRLS ? 'Testing...' : 'Test RLS'}
                </Button>
              </div>
            </div>

            {testResults && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">RLS Test Results</CardTitle>
                  <CardDescription>
                    Testing access to restaurant: {testRestaurantId.slice(0, 8)}...
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="flex items-center gap-2">
                      <StatusIcon status={testResults.canReadRestaurant} />
                      <span className="text-sm">Read Restaurant</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusIcon status={testResults.canReadCategories} />
                      <span className="text-sm">Read Categories</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusIcon status={testResults.canReadDishes} />
                      <span className="text-sm">Read Dishes</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusIcon status={testResults.canReadOrders} />
                      <span className="text-sm">Read Orders</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusIcon status={testResults.canWriteCategories} />
                      <span className="text-sm">Write Categories</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusIcon status={testResults.canWriteDishes} />
                      <span className="text-sm">Write Dishes</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusIcon status={testResults.canWriteOrders} />
                      <span className="text-sm">Write Orders</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={testResults.userRole ? 'default' : 'secondary'}>
                        {testResults.userRole || 'No Role'}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <Separator />

          {/* User Management Testing */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Users className="h-5 w-5" />
              User Management Testing
            </h3>
            
            <Button 
              onClick={testUserManagement} 
              disabled={isTestingUsers || !testRestaurantId}
              variant="outline"
            >
              {isTestingUsers ? 'Loading...' : 'Test User Management'}
            </Button>

            {userTestResults.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Restaurant Users</CardTitle>
                  <CardDescription>
                    Users with access to restaurant: {testRestaurantId.slice(0, 8)}...
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {userTestResults.map((userRole, index) => (
                      <div key={index} className="flex items-center justify-between p-2 border rounded">
                        <div>
                          <p className="text-sm font-medium">
                            User: {userRole.user_id.slice(0, 8)}...
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Created: {new Date(userRole.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={userRole.role === 'owner' ? 'default' : 'secondary'}>
                            {userRole.role}
                          </Badge>
                          <Badge variant={userRole.is_active ? 'default' : 'destructive'}>
                            {userRole.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}