'use client'

import { ProjectionYear, formatCurrency } from '../lib/calculations'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface ProjectionChartsProps {
  projections: ProjectionYear[]
}

export default function ProjectionCharts({ projections }: ProjectionChartsProps) {
  const maxCashFlow = Math.max(...projections.map(p => p.cashFlow))
  const maxEquity = Math.max(...projections.map(p => p.equity))
  
  // Calculate totals
  const totalCashFlow = projections.reduce((sum, p) => sum + p.cashFlow, 0)
  const year10Equity = projections[9]?.equity || 0
  const totalReturn = totalCashFlow + year10Equity
  
  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-green-500/10 rounded-lg text-center">
          <div className="text-xs text-muted-foreground">10-Year Cash Flow</div>
          <div className="text-xl font-bold text-green-600">{formatCurrency(totalCashFlow)}</div>
        </div>
        <div className="p-4 bg-blue-500/10 rounded-lg text-center">
          <div className="text-xs text-muted-foreground">Year 10 Equity</div>
          <div className="text-xl font-bold text-blue-600">{formatCurrency(year10Equity)}</div>
        </div>
        <div className="p-4 bg-purple-500/10 rounded-lg text-center">
          <div className="text-xs text-muted-foreground">Total 10-Year Return</div>
          <div className="text-xl font-bold text-purple-600">{formatCurrency(totalReturn)}</div>
        </div>
        <div className="p-4 bg-primary/10 rounded-lg text-center">
          <div className="text-xs text-muted-foreground">Year 10 Cash Flow</div>
          <div className="text-xl font-bold text-primary">{formatCurrency(projections[9]?.cashFlow || 0)}/yr</div>
        </div>
      </div>
      
      <Tabs defaultValue="chart">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="chart">Visual Chart</TabsTrigger>
          <TabsTrigger value="table">Data Table</TabsTrigger>
        </TabsList>
        
        <TabsContent value="chart" className="mt-4">
          {/* Simple Bar Chart for Cash Flow */}
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-semibold mb-3">Annual Cash Flow Projection</h4>
              <div className="space-y-2">
                {projections.map((year) => (
                  <div key={year.year} className="flex items-center gap-3">
                    <span className="text-xs w-12 text-muted-foreground">Year {year.year}</span>
                    <div className="flex-1 h-6 bg-muted rounded overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded transition-all"
                        style={{ width: `${Math.max(5, (year.cashFlow / maxCashFlow) * 100)}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium w-20 text-right">{formatCurrency(year.cashFlow)}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="text-sm font-semibold mb-3">Equity Buildup</h4>
              <div className="space-y-2">
                {projections.map((year) => (
                  <div key={year.year} className="flex items-center gap-3">
                    <span className="text-xs w-12 text-muted-foreground">Year {year.year}</span>
                    <div className="flex-1 h-6 bg-muted rounded overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded transition-all"
                        style={{ width: `${Math.max(5, (year.equity / maxEquity) * 100)}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium w-20 text-right">{formatCurrency(year.equity)}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="text-sm font-semibold mb-3">Cumulative Cash Flow</h4>
              <div className="space-y-2">
                {projections.map((year) => (
                  <div key={year.year} className="flex items-center gap-3">
                    <span className="text-xs w-12 text-muted-foreground">Year {year.year}</span>
                    <div className="flex-1 h-6 bg-muted rounded overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-yellow-500 to-orange-500 rounded transition-all"
                        style={{ width: `${Math.max(5, (year.cumulativeCashFlow / totalCashFlow) * 100)}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium w-20 text-right">{formatCurrency(year.cumulativeCashFlow)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="table" className="mt-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Year</TableHead>
                  <TableHead className="text-right">Rent</TableHead>
                  <TableHead className="text-right">Expenses</TableHead>
                  <TableHead className="text-right">NOI</TableHead>
                  <TableHead className="text-right">Cash Flow</TableHead>
                  <TableHead className="text-right">Cumulative</TableHead>
                  <TableHead className="text-right">Property Value</TableHead>
                  <TableHead className="text-right">Equity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projections.map((year) => (
                  <TableRow key={year.year}>
                    <TableCell className="font-medium">{year.year}</TableCell>
                    <TableCell className="text-right text-green-600">{formatCurrency(year.rent)}</TableCell>
                    <TableCell className="text-right text-red-500">{formatCurrency(year.expenses)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(year.noi)}</TableCell>
                    <TableCell className="text-right font-medium text-primary">{formatCurrency(year.cashFlow)}</TableCell>
                    <TableCell className="text-right text-orange-500">{formatCurrency(year.cumulativeCashFlow)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(year.propertyValue)}</TableCell>
                    <TableCell className="text-right font-medium text-blue-600">{formatCurrency(year.equity)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
      
      {/* Assumptions Note */}
      <div className="text-xs text-muted-foreground p-3 bg-muted/20 rounded-lg">
        <strong>Assumptions:</strong> 3% annual rent appreciation (based on FMR trends), 
        2.5% annual expense inflation, 3% property appreciation. Debt service remains constant. 
        These are conservative estimates - actual returns may vary.
      </div>
    </div>
  )
}
