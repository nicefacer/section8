'use client'

import { useState, useRef } from 'react'
import { NavHeader } from '@/components/nav-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { 
  User, 
  Mail, 
  Award, 
  BookOpen, 
  Gift, 
  DollarSign, 
  LayoutDashboard,
  Camera,
  Loader2,
  Upload,
  Pencil,
  Phone,
  MapPin,
  Save,
  IdCard,
} from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

type Props = {
  user: any
}

export function ProfileClient({ user: initialUser }: Props) {
  const [user, setUser] = useState(initialUser)
  const [isEditingAvatar, setIsEditingAvatar] = useState(false)
  const [isEditingContact, setIsEditingContact] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [savingContact, setSavingContact] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  // Contact form state
  const [contactForm, setContactForm] = useState({
    phone: user.phone || '',
    address: user.address || '',
    zipCode: user.zipCode || '',
  })

  const initials = user.name
    ?.split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File too large. Maximum size is 5MB.')
      return
    }

    // Create preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleAvatarUpload = async () => {
    const file = fileInputRef.current?.files?.[0]
    if (!file) {
      toast.error('Please select an image first')
      return
    }

    try {
      setUploading(true)

      // Get presigned URL for upload
      const presignedRes = await fetch('/api/profile/avatar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type,
        }),
      })

      if (!presignedRes.ok) {
        const error = await presignedRes.json()
        throw new Error(error.error || 'Failed to get upload URL')
      }

      const { uploadUrl, publicUrl } = await presignedRes.json()

      // Upload file to S3
      const uploadRes = await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      })

      if (!uploadRes.ok) {
        throw new Error('Failed to upload file')
      }

      // Update profile with new avatar URL
      const profileRes = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: publicUrl }),
      })

      if (!profileRes.ok) {
        throw new Error('Failed to update profile')
      }

      const updatedUser = await profileRes.json()
      setUser({ ...user, image: updatedUser.image })
      setIsEditingAvatar(false)
      setPreviewUrl(null)
      toast.success('Profile photo updated successfully!')
    } catch (error: any) {
      console.error('Avatar upload error:', error)
      toast.error(error.message || 'Failed to upload avatar')
    } finally {
      setUploading(false)
    }
  }

  const handleRemoveAvatar = async () => {
    try {
      setUploading(true)

      const profileRes = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: null }),
      })

      if (!profileRes.ok) {
        throw new Error('Failed to update profile')
      }

      setUser({ ...user, image: null })
      setIsEditingAvatar(false)
      setPreviewUrl(null)
      toast.success('Profile photo removed')
    } catch (error: any) {
      toast.error(error.message || 'Failed to remove avatar')
    } finally {
      setUploading(false)
    }
  }

  const handleSaveContactInfo = async () => {
    try {
      setSavingContact(true)

      const profileRes = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: contactForm.phone,
          address: contactForm.address,
          zipCode: contactForm.zipCode,
        }),
      })

      if (!profileRes.ok) {
        throw new Error('Failed to update contact information')
      }

      const updatedUser = await profileRes.json()
      setUser({ 
        ...user, 
        phone: updatedUser.phone,
        address: updatedUser.address,
        zipCode: updatedUser.zipCode,
      })
      setIsEditingContact(false)
      toast.success('Contact information updated successfully!')
    } catch (error: any) {
      console.error('Contact update error:', error)
      toast.error(error.message || 'Failed to update contact information')
    } finally {
      setSavingContact(false)
    }
  }

  return (
    <div className="min-h-screen bg-background select-none" onContextMenu={(e) => e.preventDefault()} onCopy={(e) => e.preventDefault()}>
      <NavHeader />
      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Navigation Links */}
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="outline" size="sm">
              <LayoutDashboard className="h-4 w-4 mr-2" />
              Main Dashboard
            </Button>
          </Link>
        </div>

        <div>
          <h1 className="text-3xl font-bold mb-2">Your Profile</h1>
          <p className="text-muted-foreground">
            View your account information and progress
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="relative group">
                <Avatar className="h-20 w-20">
                  {user.image ? (
                    <AvatarImage src={user.image} alt={user.name || 'Avatar'} />
                  ) : null}
                  <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
                </Avatar>
                
                {/* Edit Avatar Button */}
                <Dialog open={isEditingAvatar} onOpenChange={setIsEditingAvatar}>
                  <DialogTrigger asChild>
                    <button
                      className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      aria-label="Edit profile photo"
                    >
                      <Camera className="h-6 w-6 text-white" />
                    </button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Update Profile Photo</DialogTitle>
                      <DialogDescription>
                        Upload a new profile photo. JPG, PNG, GIF or WebP. Max 5MB.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                      {/* Preview */}
                      <div className="flex justify-center">
                        <Avatar className="h-32 w-32">
                          {previewUrl ? (
                            <AvatarImage src={previewUrl} alt="Preview" />
                          ) : user.image ? (
                            <AvatarImage src={user.image} alt={user.name || 'Avatar'} />
                          ) : null}
                          <AvatarFallback className="text-4xl">{initials}</AvatarFallback>
                        </Avatar>
                      </div>

                      {/* File Input */}
                      <div className="space-y-2">
                        <Label htmlFor="avatar">Choose Image</Label>
                        <Input
                          ref={fileInputRef}
                          id="avatar"
                          type="file"
                          accept="image/jpeg,image/png,image/gif,image/webp"
                          onChange={handleFileSelect}
                          className="cursor-pointer"
                        />
                      </div>
                    </div>

                    <DialogFooter className="flex-col sm:flex-row gap-2">
                      {user.image && (
                        <Button
                          variant="outline"
                          onClick={handleRemoveAvatar}
                          disabled={uploading}
                          className="text-red-600 hover:text-red-700"
                        >
                          Remove Photo
                        </Button>
                      )}
                      <div className="flex gap-2 ml-auto">
                        <Button
                          variant="outline"
                          onClick={() => {
                            setIsEditingAvatar(false)
                            setPreviewUrl(null)
                          }}
                          disabled={uploading}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleAvatarUpload}
                          disabled={uploading || !previewUrl}
                        >
                          {uploading ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Uploading...
                            </>
                          ) : (
                            <>
                              <Upload className="h-4 w-4 mr-2" />
                              Upload
                            </>
                          )}
                        </Button>
                      </div>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-2xl">{user.name}</CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsEditingAvatar(true)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-muted-foreground capitalize">
                  {user.role.toLowerCase().replace('_', ' ')}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4">
              <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                <Mail className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Email (cannot be changed)</p>
                  <p className="font-medium">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                <User className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Member Since</p>
                  <p className="font-medium">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              {user.serialId && (
                <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-950 dark:to-yellow-950 rounded-lg border border-amber-200 dark:border-amber-800">
                  <IdCard className="h-5 w-5 text-amber-600" />
                  <div>
                    <p className="text-sm text-amber-700 dark:text-amber-400 font-medium">Registration ID</p>
                    <p className="font-bold text-amber-800 dark:text-amber-300 font-mono tracking-wide">
                      {user.serialId}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Contact Information Section */}
            <div className="border-t pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Contact Information
                </h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setContactForm({
                      phone: user.phone || '',
                      address: user.address || '',
                      zipCode: user.zipCode || '',
                    })
                    setIsEditingContact(true)
                  }}
                >
                  <Pencil className="h-4 w-4 mr-2" />
                  Edit
                </Button>
              </div>
              
              <div className="grid gap-4">
                <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <Phone className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Phone Number</p>
                    <p className="font-medium">{user.phone || 'Not provided'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Address</p>
                    <p className="font-medium">
                      {user.address ? `${user.address}${user.zipCode ? `, ${user.zipCode}` : ''}` : 'Not provided'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Edit Contact Dialog */}
            <Dialog open={isEditingContact} onOpenChange={setIsEditingContact}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Edit Contact Information</DialogTitle>
                  <DialogDescription>
                    Update your phone number and address. This information helps us serve you better.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="(555) 123-4567"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Street Address</Label>
                    <Input
                      id="address"
                      placeholder="123 Main St, City, State"
                      value={contactForm.address}
                      onChange={(e) => setContactForm({ ...contactForm, address: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="zipCode">Zip Code</Label>
                    <Input
                      id="zipCode"
                      placeholder="12345"
                      value={contactForm.zipCode}
                      onChange={(e) => setContactForm({ ...contactForm, zipCode: e.target.value })}
                      maxLength={10}
                    />
                  </div>
                </div>

                <DialogFooter className="flex-col sm:flex-row gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsEditingContact(false)}
                    disabled={savingContact}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSaveContactInfo}
                    disabled={savingContact}
                  >
                    {savingContact ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Lessons Completed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{user._count.progress}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Quiz Attempts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{user._count.quizAttempts}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Award className="h-4 w-4" />
                Certificates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{user.certificates.length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Referral Program Card */}
        <Card className="bg-gradient-to-br from-green-50 to-blue-50 dark:from-green-950 dark:to-blue-950 border-2 border-green-200 dark:border-green-800">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Gift className="h-6 w-6 text-green-600" />
                  Referral Program
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-2">
                  Earn 20% on Level 1, 10% on Level 2, and 5% on Level 3 referrals
                </p>
              </div>
              <Link href="/profile/referrals">
                <Button className="bg-green-600 hover:bg-green-700">
                  <DollarSign className="h-4 w-4 mr-2" />
                  View Dashboard
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white dark:bg-slate-900 p-4 rounded-lg text-center">
                <div className="text-2xl font-bold text-green-600">20%</div>
                <div className="text-xs text-muted-foreground mt-1">Level 1 Commission</div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-4 rounded-lg text-center">
                <div className="text-2xl font-bold text-blue-600">10%</div>
                <div className="text-xs text-muted-foreground mt-1">Level 2 Commission</div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-4 rounded-lg text-center">
                <div className="text-2xl font-bold text-purple-600">5%</div>
                <div className="text-xs text-muted-foreground mt-1">Level 3 Commission</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {user.certificates.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Your Certificates</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {user.certificates.map((cert: any) => (
                  <div
                    key={cert.id}
                    className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{cert.courseName}</p>
                      <p className="text-sm text-muted-foreground">
                        Completed on {new Date(cert.completionDate).toLocaleDateString()}
                      </p>
                    </div>
                    <Award className="h-8 w-8 text-yellow-600" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
