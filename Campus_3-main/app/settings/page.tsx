"use client"

import { useState, useEffect } from "react"
import { useTheme } from "next-themes"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Header } from "@/components/dashboard/header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { User, Bell, Shield, Palette, Save, Loader2 } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"

interface UserProfile {
  id: string
  email: string
  name: string
  role: string
  department: string | null
  emailNotifications: boolean
  pushNotifications: boolean
  dailySummary: boolean
  maintenanceUpdates: boolean
  theme: string | null
  compactMode: boolean
}

export default function SettingsPage() {
  const { user: authUser, refreshUser } = useAuth()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [department, setDepartment] = useState("")
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [pushNotifications, setPushNotifications] = useState(true)
  const [dailySummary, setDailySummary] = useState(false)
  const [maintenanceUpdates, setMaintenanceUpdates] = useState(true)
  const [compactMode, setCompactMode] = useState(false)

  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  useEffect(() => {
    fetch("/api/user", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          const u = data.user
          setProfile(u)
          setName(u.name || "")
          setEmail(u.email || "")
          const role = (u.role || "").toLowerCase()
          if (role === "student") {
            setDepartment("")
          } else if (role === "maintenance") {
            setDepartment("maintenance")
          } else if (role === "security") {
            setDepartment("security")
          } else {
            setDepartment(u.department || "admin")
          }
          setEmailNotifications(u.emailNotifications ?? true)
          setPushNotifications(u.pushNotifications ?? true)
          setDailySummary(u.dailySummary ?? false)
          setMaintenanceUpdates(u.maintenanceUpdates ?? true)
          setCompactMode(u.compactMode ?? false)
          if (u.theme) setTheme(u.theme)
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [setTheme])

  const showMessage = (type: "success" | "error", text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 3000)
  }

  const handleSave = async () => {
    setSaving(true)
    setMessage(null)
    try {
      const currentRole = (profile?.role || "").toLowerCase()

      // Client-side validation for role–department combinations
      if (currentRole === "student") {
        if (department) {
          showMessage("error", "Students cannot have a department.")
          setSaving(false)
          return
        }
      } else if (currentRole === "maintenance") {
        if (department && department !== "maintenance") {
          showMessage("error", "Maintenance users must belong to the Maintenance department.")
          setSaving(false)
          return
        }
      } else if (currentRole === "security") {
        if (department && department !== "security") {
          showMessage("error", "Security users must belong to the Security department.")
          setSaving(false)
          return
        }
      } else if (currentRole === "admin" || currentRole === "staff") {
        if (!department || !["admin", "it"].includes(department)) {
          showMessage("error", "Admin and Staff must belong to Administration or IT Department.")
          setSaving(false)
          return
        }
      }

      // Normalize department to send based on role
      let departmentToSend: string | null = null
      if (currentRole === "student") {
        departmentToSend = null
      } else if (currentRole === "maintenance") {
        departmentToSend = "maintenance"
      } else if (currentRole === "security") {
        departmentToSend = "security"
      } else {
        departmentToSend = department || null
      }

      const res = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name,
          email,
          department: departmentToSend,
          emailNotifications,
          pushNotifications,
          dailySummary,
          maintenanceUpdates,
          theme: theme || "dark",
          compactMode,
        }),
      })
      const data = await res.json()
      if (res.ok) {
        showMessage("success", "Settings saved successfully")
        refreshUser()
      } else {
        showMessage("error", data.error || "Failed to save")
      }
    } catch {
      showMessage("error", "Failed to save settings")
    } finally {
      setSaving(false)
    }
  }

  const handleThemeChange = (value: string) => {
    setTheme(value)
  }

  const handlePasswordUpdate = async () => {
    if (newPassword !== confirmPassword) {
      showMessage("error", "Passwords do not match")
      return
    }
    if (newPassword.length < 6) {
      showMessage("error", "New password must be at least 6 characters")
      return
    }
    setPasswordSaving(true)
    setMessage(null)
    try {
      const res = await fetch("/api/user/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      const data = await res.json()
      if (res.ok) {
        showMessage("success", "Password updated successfully")
        setCurrentPassword("")
        setNewPassword("")
        setConfirmPassword("")
      } else {
        showMessage("error", data.error || "Failed to update password")
      }
    } catch {
      showMessage("error", "Failed to update password")
    } finally {
      setPasswordSaving(false)
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <Header title="Settings" description="Manage your account and preferences" />
        <div className="p-4 lg:p-6 flex items-center justify-center min-h-[200px]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <Header title="Settings" description="Manage your account and preferences" />
      <div className="p-4 lg:p-6 max-w-4xl space-y-6">
        {message && (
          <div
            className={`rounded-lg px-4 py-3 text-sm ${
              message.type === "success"
                ? "bg-success/10 text-success border border-success/20"
                : "bg-destructive/10 text-destructive border border-destructive/20"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Profile Section */}
        <div className="rounded-xl bg-card border border-border p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Profile Settings</h2>
              <p className="text-sm text-muted-foreground">Update your personal information</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start gap-6 mb-6">
            <Avatar className="h-20 w-20 border-2 border-primary/30">
              <AvatarFallback className="bg-primary/20 text-primary text-xl font-semibold">
                {authUser?.name?.slice(0, 2).toUpperCase() || "AD"}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Profile Picture</p>
              <p className="text-xs text-muted-foreground">Profile picture upload coming soon</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground">Full Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-secondary border-border text-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-secondary border-border text-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role" className="text-foreground">Role</Label>
              <Input
                id="role"
                value={profile?.role || "Campus Administrator"}
                disabled
                className="bg-secondary/50 border-border text-muted-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Department</Label>
              <Select
                value={department}
                onValueChange={setDepartment}
                disabled={
                  (profile?.role || "").toLowerCase() === "student" ||
                  (profile?.role || "").toLowerCase() === "maintenance" ||
                  (profile?.role || "").toLowerCase() === "security"
                }
              >
                <SelectTrigger className="bg-secondary border-border text-foreground">
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Administration</SelectItem>
                  <SelectItem value="it">IT Department</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="security">Security</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="rounded-xl bg-card border border-border p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Notifications</h2>
              <p className="text-sm text-muted-foreground">Configure how you receive notifications</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Email Notifications</p>
                <p className="text-sm text-muted-foreground">Receive email alerts for new complaints</p>
              </div>
              <Switch checked={emailNotifications} onCheckedChange={setEmailNotifications} />
            </div>
            <Separator className="bg-border" />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Push Notifications</p>
                <p className="text-sm text-muted-foreground">Receive push notifications for urgent alerts</p>
              </div>
              <Switch checked={pushNotifications} onCheckedChange={setPushNotifications} />
            </div>
            <Separator className="bg-border" />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Daily Summary</p>
                <p className="text-sm text-muted-foreground">Get a daily summary of campus operations</p>
              </div>
              <Switch checked={dailySummary} onCheckedChange={setDailySummary} />
            </div>
            <Separator className="bg-border" />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Maintenance Updates</p>
                <p className="text-sm text-muted-foreground">Notifications when maintenance tasks are updated</p>
              </div>
              <Switch checked={maintenanceUpdates} onCheckedChange={setMaintenanceUpdates} />
            </div>
          </div>
        </div>

        {/* Security Settings */}
        <div className="rounded-xl bg-card border border-border p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Security</h2>
              <p className="text-sm text-muted-foreground">Manage your account security</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="current-password" className="text-foreground">Current Password</Label>
                <Input
                  id="current-password"
                  type="password"
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="bg-secondary border-border text-foreground"
                />
              </div>
              <div />
              <div className="space-y-2">
                <Label htmlFor="new-password" className="text-foreground">New Password</Label>
                <Input
                  id="new-password"
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="bg-secondary border-border text-foreground"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password" className="text-foreground">Confirm New Password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="bg-secondary border-border text-foreground"
                />
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="border-border text-foreground hover:bg-secondary bg-transparent"
              onClick={handlePasswordUpdate}
              disabled={passwordSaving || !currentPassword || !newPassword || !confirmPassword}
            >
              {passwordSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Update Password
            </Button>
          </div>
        </div>

        {/* Appearance Settings */}
        <div className="rounded-xl bg-card border border-border p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Palette className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Appearance</h2>
              <p className="text-sm text-muted-foreground">Customize the look and feel</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-foreground">Theme</Label>
              <Select value={mounted ? (theme || "dark") : "dark"} onValueChange={handleThemeChange} disabled={!mounted}>
                <SelectTrigger className="w-48 bg-secondary border-border text-foreground">
                  <SelectValue placeholder="Select theme" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Compact Mode</p>
                <p className="text-sm text-muted-foreground">Use a more condensed layout</p>
              </div>
              <Switch checked={compactMode} onCheckedChange={setCompactMode} />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
            Save Changes
          </Button>
        </div>
      </div>
    </DashboardLayout>
  )
}
