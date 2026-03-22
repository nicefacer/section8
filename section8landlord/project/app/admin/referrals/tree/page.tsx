'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Users, DollarSign, TrendingDown } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

interface ReferralNode {
  id: string
  referralCode: string
  level: number
  status: string
  referredEmail: string
  referredName: string | null
  paymentAmount: number | null
  paidAt: Date | null
  referredUser: any
  earnings: any[]
  children: ReferralNode[] | null
}

interface TreeData {
  user: any
  settings: any
  tree: ReferralNode[]
}

function ReferralTreeContent() {
  const searchParams = useSearchParams()
  const userId = searchParams.get('userId')
  
  const [data, setData] = useState<TreeData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (userId) {
      fetchTree()
    }
  }, [userId])

  const fetchTree = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/admin/referrals/tree?userId=${userId}`)
      if (!response.ok) throw new Error('Failed to fetch tree')

      const result = await response.json()
      setData(result)
    } catch (error) {
      console.error('Error fetching tree:', error)
      toast.error('Failed to load referral tree')
    } finally {
      setLoading(false)
    }
  }

  const renderNode = (node: ReferralNode, depth: number = 0) => {
    const indent = depth * 40
    const levelColors = {
      1: 'border-green-500 bg-green-50 dark:bg-green-950',
      2: 'border-blue-500 bg-blue-50 dark:bg-blue-950',
      3: 'border-purple-500 bg-purple-50 dark:bg-purple-950',
    }
    const levelColor = levelColors[node.level as keyof typeof levelColors] || 'border-gray-500'

    return (
      <div key={node.id} style={{ marginLeft: `${indent}px` }} className="mb-4">
        <div className={`border-2 ${levelColor} rounded-lg p-4`}>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <Badge variant={node.level === 1 ? 'default' : node.level === 2 ? 'secondary' : 'outline'}>
                  Level {node.level}
                </Badge>
                <Badge variant={node.status === 'PAID' ? 'default' : 'secondary'}>
                  {node.status}
                </Badge>
              </div>
              
              <div className="font-bold text-lg">
                {node.referredName || node.referredEmail}
              </div>
              
              {node.referredUser && (
                <div className="text-sm text-muted-foreground">
                  Registered: {new Date(node.referredUser.createdAt).toLocaleDateString()}
                </div>
              )}
              
              {node.paymentAmount && (
                <div className="text-sm font-semibold text-green-600 mt-1">
                  Paid: ${node.paymentAmount.toLocaleString()}
                  {node.paidAt && (
                    <span className="text-muted-foreground ml-2">
                      on {new Date(node.paidAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              )}
            </div>
            
            <div className="text-right">
              {node.earnings.length > 0 && (
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Earnings</div>
                  {node.earnings.map((earning: any) => (
                    <div key={earning.id} className="font-bold text-green-600">
                      ${earning.amount.toFixed(2)}
                      <span className="text-xs text-muted-foreground ml-1">
                        ({earning.percentage}%)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        
        {node.children && node.children.length > 0 && (
          <div className="mt-4 border-l-2 border-gray-300 dark:border-gray-700 pl-4">
            {node.children.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-2xl font-bold mb-2">Loading Referral Tree...</div>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-2xl font-bold mb-2">No Data Found</div>
          <Link href="/admin/referrals">
            <Button>Back to Referrals</Button>
          </Link>
        </div>
      </div>
    )
  }

  const totalEarningsFromTree = data.tree.reduce((sum, node) => {
    const nodeEarnings = node.earnings.reduce((s, e) => s + e.amount, 0)
    return sum + nodeEarnings
  }, 0)

  return (
    <div className="container mx-auto p-8 max-w-7xl">
      <div className="mb-6">
        <Link href="/admin/referrals">
          <Button variant="outline" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to All Referrals
          </Button>
        </Link>
        
        <h1 className="text-4xl font-bold mb-2">Referral Tree</h1>
        <p className="text-muted-foreground">
          Viewing referral network for {data.user.name} ({data.user.email})
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Referral Code</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">
              {data.settings.referralCode}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Referrals</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.settings.totalReferrals}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {data.settings.paidReferrals} paid
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ${data.settings.totalEarnings.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              ${data.settings.pendingEarnings.toFixed(2)} pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Paid Out</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${data.settings.paidEarnings.toFixed(2)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Referral Tree */}
      <Card>
        <CardHeader>
          <CardTitle>Referral Network Visualization</CardTitle>
          <p className="text-sm text-muted-foreground">
            3-level deep referral structure showing direct and indirect referrals
          </p>
        </CardHeader>
        <CardContent>
          {data.tree.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              This user has not referred anyone yet.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-green-500"></div>
                  <span className="text-sm">Level 1 (20%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-blue-500"></div>
                  <span className="text-sm">Level 2 (10%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-purple-500"></div>
                  <span className="text-sm">Level 3 (5%)</span>
                </div>
              </div>
              
              {data.tree.map((node) => renderNode(node, 0))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default function ReferralTreePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <ReferralTreeContent />
    </Suspense>
  )
}
