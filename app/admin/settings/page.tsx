"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Store, Users, Bell, CreditCard, Shield, Clock, Mail, Phone, MapPin, Plus, Trash2, Edit } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { mockRestaurant } from "@/lib/mock-data"
import { useState } from "react"

const mockStaff = [
  { id: "1", name: "Anna Andersson", email: "anna@restaurant.se", role: "Manager", status: "active" },
  { id: "2", name: "Erik Eriksson", email: "erik@restaurant.se", role: "Chef", status: "active" },
  { id: "3", name: "Maria Johansson", email: "maria@restaurant.se", role: "Server", status: "inactive" },
]

export default function SettingsPage() {
  const [restaurant, setRestaurant] = useState({
    ...mockRestaurant,
    cuisine: "swedish",
    description: "En modern bistro i hjärtat av Stockholm med fokus på svenska råvaror och internationella smaker.",
    hours: mockRestaurant.openingHours || {},
  })

  const [notifications, setNotifications] = useState({
    newOrders: true,
    lowStock: true,
    dailyReports: false,
    customerFeedback: true,
  })

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Inställningar</h1>
          <p className="text-muted-foreground">Hantera restaurangens konfiguration och inställningar</p>
        </div>

        <Tabs defaultValue="restaurant" className="space-y-6">
          <TabsList>
            <TabsTrigger value="restaurant">Restaurang</TabsTrigger>
            <TabsTrigger value="staff">Personal</TabsTrigger>
            <TabsTrigger value="notifications">Notifikationer</TabsTrigger>
            <TabsTrigger value="payments">Betalningar</TabsTrigger>
            <TabsTrigger value="security">Säkerhet</TabsTrigger>
          </TabsList>

          <TabsContent value="restaurant" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Store className="w-5 h-5" />
                  Restauranginformation
                </CardTitle>
                <CardDescription>Grundläggande information om din restaurang</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Restaurangnamn</Label>
                    <Input
                      id="name"
                      value={restaurant.name || ""}
                      onChange={(e) => setRestaurant({ ...restaurant, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cuisine">Köksstil</Label>
                    <Select value={restaurant.cuisine || "swedish"}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="swedish">Svensk</SelectItem>
                        <SelectItem value="italian">Italiensk</SelectItem>
                        <SelectItem value="asian">Asiatisk</SelectItem>
                        <SelectItem value="international">Internationell</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Beskrivning</Label>
                  <Textarea
                    id="description"
                    value={restaurant.description || ""}
                    onChange={(e) => setRestaurant({ ...restaurant, description: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Telefon</Label>
                    <div className="flex">
                      <Phone className="w-4 h-4 mt-3 mr-2 text-muted-foreground" />
                      <Input id="phone" value={restaurant.phone || ""} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">E-post</Label>
                    <div className="flex">
                      <Mail className="w-4 h-4 mt-3 mr-2 text-muted-foreground" />
                      <Input id="email" value={restaurant.email || ""} />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Adress</Label>
                  <div className="flex">
                    <MapPin className="w-4 h-4 mt-3 mr-2 text-muted-foreground" />
                    <Input id="address" value={restaurant.address || ""} />
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h4 className="font-medium flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Öppettider
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {restaurant.hours &&
                      Object.entries(restaurant.hours).map(([day, hours]) => (
                        <div key={day} className="flex items-center justify-between p-3 border rounded-lg">
                          <span className="font-medium capitalize">{day}</span>
                          <div className="flex items-center gap-2">
                            <Input className="w-20" value={hours?.open || ""} />
                            <span>-</span>
                            <Input className="w-20" value={hours?.close || ""} />
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Restaurang Status</Label>
                    <p className="text-sm text-muted-foreground">Aktivera för att ta emot beställningar</p>
                  </div>
                  <Switch
                    checked={restaurant.isOpen || false}
                    onCheckedChange={(checked) => setRestaurant({ ...restaurant, isOpen: checked })}
                  />
                </div>

                <div className="flex justify-end">
                  <Button>Spara Ändringar</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="staff" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Personalhantering
                </CardTitle>
                <CardDescription>Hantera användare och behörigheter</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h4 className="font-medium">Personalmedlemmar</h4>
                    <p className="text-sm text-muted-foreground">{mockStaff.length} aktiva användare</p>
                  </div>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Lägg till Personal
                  </Button>
                </div>

                <div className="space-y-4">
                  {mockStaff.map((member) => (
                    <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <Avatar>
                          <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="font-medium">{member.name}</h4>
                          <p className="text-sm text-muted-foreground">{member.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant={member.status === "active" ? "default" : "secondary"}>{member.role}</Badge>
                        <Badge variant={member.status === "active" ? "default" : "secondary"}>
                          {member.status === "active" ? "Aktiv" : "Inaktiv"}
                        </Badge>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Notifikationsinställningar
                </CardTitle>
                <CardDescription>Välj vilka notifikationer du vill få</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label>Nya Beställningar</Label>
                      <p className="text-sm text-muted-foreground">Få notifikationer när nya beställningar kommer in</p>
                    </div>
                    <Switch
                      checked={notifications.newOrders}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, newOrders: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label>Lågt Lager</Label>
                      <p className="text-sm text-muted-foreground">Varning när ingredienser börjar ta slut</p>
                    </div>
                    <Switch
                      checked={notifications.lowStock}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, lowStock: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label>Dagliga Rapporter</Label>
                      <p className="text-sm text-muted-foreground">Få dagliga sammanfattningar via e-post</p>
                    </div>
                    <Switch
                      checked={notifications.dailyReports}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, dailyReports: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label>Kundrecensioner</Label>
                      <p className="text-sm text-muted-foreground">Notifikationer för nya recensioner och feedback</p>
                    </div>
                    <Switch
                      checked={notifications.customerFeedback}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, customerFeedback: checked })}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button>Spara Inställningar</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Betalningsinställningar
                </CardTitle>
                <CardDescription>Konfigurera betalningsmetoder och avgifter</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Moms (%)</Label>
                    <Input value="25" />
                  </div>
                  <div className="space-y-2">
                    <Label>Serviceavgift (%)</Label>
                    <Input value="0" />
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h4 className="font-medium">Accepterade Betalningsmetoder</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span>Kontant</span>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Kort (Visa, Mastercard)</span>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Swish</span>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Klarna</span>
                      <Switch />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button>Spara Inställningar</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Säkerhetsinställningar
                </CardTitle>
                <CardDescription>Hantera säkerhet och åtkomst</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Nuvarande Lösenord</Label>
                    <Input type="password" />
                  </div>
                  <div className="space-y-2">
                    <Label>Nytt Lösenord</Label>
                    <Input type="password" />
                  </div>
                  <div className="space-y-2">
                    <Label>Bekräfta Nytt Lösenord</Label>
                    <Input type="password" />
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h4 className="font-medium">Tvåfaktorsautentisering</h4>
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label>SMS-verifiering</Label>
                      <p className="text-sm text-muted-foreground">Kräv SMS-kod vid inloggning</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>

                <div className="flex justify-end gap-4">
                  <Button variant="outline">Avbryt</Button>
                  <Button>Uppdatera Säkerhet</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  )
}
