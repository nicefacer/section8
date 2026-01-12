'use client'

import { useState, useEffect } from 'react'
import { X, ExternalLink, ShoppingBag } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

type Product = {
  id: string
  name: string
  description: string | null
  price: number
  link: string | null
  imageUrl: string | null
  createdAt: Date
}

export function ProductMarquee() {
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [isHovered, setIsHovered] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/admin/products')
      const data = await response.json()
      if (data.products) {
        // Only show products from the last 7 days
        const recentProducts = data.products.filter((p: Product) => {
          const productDate = new Date(p.createdAt)
          const weekAgo = new Date()
          weekAgo.setDate(weekAgo.getDate() - 7)
          return productDate > weekAgo
        })
        setProducts(recentProducts)
      }
    } catch (error) {
      console.error('Failed to fetch products:', error)
    }
  }

  if (dismissed || products.length === 0) {
    return null
  }

  return (
    <>
      <div 
        className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 overflow-hidden relative group"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <button
          onClick={() => setDismissed(true)}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-10 hover:bg-white/20 rounded-full p-1 transition-colors"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>

        <div className={`flex gap-8 ${isHovered ? 'animate-none' : 'animate-marquee'}`}>
          {/* Duplicate products for continuous scroll */}
          {[...products, ...products].map((product, index) => (
            <button
              key={`${product.id}-${index}`}
              onClick={() => setSelectedProduct(product)}
              className="flex items-center gap-3 px-4 hover:bg-white/10 rounded-lg transition-all whitespace-nowrap group/item"
            >
              <ShoppingBag className="h-5 w-5 flex-shrink-0" />
              <div className="flex items-center gap-2">
                <span className="font-semibold">NEW!</span>
                <span>{product.name}</span>
                <Badge variant="secondary" className="bg-white/20 hover:bg-white/30">
                  ${product.price}
                </Badge>
                <span className="text-white/80 group-hover/item:text-white text-sm">Click to learn more →</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Product Details Modal */}
      <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedProduct?.name}</DialogTitle>
            <DialogDescription>Product Details</DialogDescription>
          </DialogHeader>
          
          {selectedProduct && (
            <div className="space-y-4">
              {selectedProduct.imageUrl && (
                <div className="relative w-full h-64 rounded-lg overflow-hidden bg-muted">
                  <img 
                    src={selectedProduct.imageUrl} 
                    alt={selectedProduct.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold">{selectedProduct.name}</h3>
                  <Badge className="text-lg px-3 py-1">
                    ${selectedProduct.price}
                  </Badge>
                </div>
                
                {selectedProduct.description && (
                  <p className="text-muted-foreground">
                    {selectedProduct.description}
                  </p>
                )}
              </div>

              {selectedProduct.link && (
                <Button 
                  className="w-full" 
                  size="lg"
                  onClick={() => window.open(selectedProduct.link!, '_blank')}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Purchase Now
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <style jsx>{`
        @keyframes marquee {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
      `}</style>
    </>
  )
}
