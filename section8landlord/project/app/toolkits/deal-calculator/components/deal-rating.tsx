'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CalculatedValues, formatCurrency, formatPercent } from '../lib/calculations'
import { DEAL_RATINGS } from '../lib/constants'
import { 
  Target, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle,
  TrendingUp,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react'
import { Progress } from '@/components/ui/progress'

interface DealRatingProps {
  calculated: CalculatedValues
}

export default function DealRating({ calculated }: DealRatingProps) {
  const rating = DEAL_RATINGS[calculated.dealRating]
  const isExcellent = calculated.dealRating === 'EXCELLENT'
  const isGood = calculated.dealRating === 'GOOD'
  const isMarginal = calculated.dealRating === 'MARGINAL'
  const isAvoid = calculated.dealRating === 'AVOID'
  
  const getRecommendation = () => {
    if (isExcellent) {
      return {
        icon: ThumbsUp,
        text: 'Strong Buy',
        description: 'This deal exceeds all Section 8 investment criteria. Move quickly!',
        color: 'text-emerald-500'
      }
    }
    if (isGood) {
      return {
        icon: CheckCircle2,
        text: 'Worth Pursuing',
        description: 'Solid deal that meets Section 8 investment criteria. Proceed with due diligence.',
        color: 'text-blue-500'
      }
    }
    if (isMarginal) {
      return {
        icon: AlertTriangle,
        text: 'Negotiate Lower',
        description: 'Requires price negotiation or expense reduction to be viable. Find $10-15K in savings.',
        color: 'text-yellow-500'
      }
    }
    return {
      icon: ThumbsDown,
      text: 'Pass on This',
      description: 'Does not meet minimum investment criteria. Move on to the next opportunity.',
      color: 'text-red-500'
    }
  }
  
  const recommendation = getRecommendation()
  const RecommendationIcon = recommendation.icon
  
  return (
    <Card className={`border-2 ${rating.borderColor}`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Target className="h-5 w-5" />
          Deal Rating
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Main Rating Display */}
        <div className={`p-4 rounded-lg ${rating.bgColor}/10 border ${rating.borderColor} text-center`}>
          <div className="text-4xl mb-2">{rating.emoji}</div>
          <div className={`text-xl font-bold ${rating.textColor}`}>
            {rating.label}
          </div>
          <div className="text-sm text-muted-foreground mt-1">
            Score: {calculated.dealScore}/100
          </div>
        </div>
        
        {/* Score Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Deal Score</span>
            <span>{calculated.dealScore}/100</span>
          </div>
          <Progress 
            value={calculated.dealScore} 
            className="h-2"
          />
          <div className="flex justify-between text-xs">
            <span className="text-red-500">Avoid</span>
            <span className="text-yellow-500">Marginal</span>
            <span className="text-blue-500">Good</span>
            <span className="text-emerald-500">Excellent</span>
          </div>
        </div>
        
        {/* Recommendation */}
        <div className="p-3 bg-muted/30 rounded-lg">
          <div className={`flex items-center gap-2 font-semibold ${recommendation.color}`}>
            <RecommendationIcon className="h-5 w-5" />
            {recommendation.text}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {recommendation.description}
          </p>
        </div>
        
        {/* Key Factors */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-muted-foreground">SCORING BREAKDOWN</div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Cash Flow/Unit</span>
              <Badge variant={calculated.cashFlowPerUnit >= 500 ? 'default' : calculated.cashFlowPerUnit >= 300 ? 'secondary' : 'destructive'}>
                {formatCurrency(calculated.cashFlowPerUnit)}/mo
              </Badge>
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <span>Cash-on-Cash ROI</span>
              <Badge variant={calculated.cashOnCashRoi >= 0.20 ? 'default' : calculated.cashOnCashRoi >= 0.15 ? 'secondary' : 'destructive'}>
                {formatPercent(calculated.cashOnCashRoi)}
              </Badge>
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <span>Rent-to-Price</span>
              <Badge variant={calculated.rentToPrice >= 0.02 ? 'default' : calculated.rentToPrice >= 0.015 ? 'secondary' : 'destructive'}>
                {formatPercent(calculated.rentToPrice, 2)}
              </Badge>
            </div>
          </div>
        </div>
        
        {/* Action Items for Marginal/Avoid Deals */}
        {(isMarginal || isAvoid) && (
          <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
            <div className="text-xs font-semibold text-yellow-600 dark:text-yellow-400 mb-2">
              HOW TO IMPROVE THIS DEAL:
            </div>
            <ul className="text-xs text-muted-foreground space-y-1">
              {calculated.cashFlowPerUnit < 300 && (
                <li>• Negotiate purchase price down {formatCurrency(Math.max(10000, (300 - calculated.cashFlowPerUnit) * 12 / 0.15))}</li>
              )}
              {calculated.cashOnCashRoi < 0.15 && (
                <li>• Reduce renovation budget if possible</li>
              )}
              {calculated.rentToPrice < 0.015 && (
                <li>• Verify FMR is accurate for this ZIP code</li>
              )}
              <li>• Look for seller financing to reduce cash required</li>
              <li>• Consider if property management is truly needed</li>
            </ul>
          </div>
        )}
        
        {/* Excellent Deal Callout */}
        {isExcellent && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="h-4 w-4" />
              <span className="text-sm font-medium">High-Value Opportunity</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              This deal scores in the top tier. Verify all assumptions and move quickly before another investor claims it.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
