/**
 * Product Catalog Component
 * 
 * Displays teacher's products in a grid/list view.
 * Supports filtering, search, and adding to cart.
 */

'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import { Product, Money, formatCurrency } from '@/lib/commerce';
import { useCommerceStore } from '@/lib/commerce';

interface ProductCatalogProps {
  products: Product[];
  teacherName?: string;
  teacherImage?: string;
  currency?: string;
}

export function ProductCatalog({ 
  products, 
  teacherName, 
  teacherImage,
  currency = 'USD'
}: ProductCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  const { actions } = useCommerceStore();

  // Extract unique categories
  const categories = useMemo(() => {
    const cats = new Set<string>();
    products.forEach(p => p.categories.forEach(c => cats.add(c)));
    return ['all', ...Array.from(cats)];
  }, [products]);

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = 
        selectedCategory === 'all' || 
        product.categories.includes(selectedCategory);
      
      return matchesSearch && matchesCategory && product.isAvailable;
    });
  }, [products, searchQuery, selectedCategory]);

  const handleAddToCart = (product: Product, variantId?: string) => {
    const variant = variantId ? product.variants.find(v => v.id === variantId) : null;
    const price = variant ? variant.price : product.effectivePrice;
    
    actions.addToCart({
      productId: product.id,
      productName: product.name + (variant ? ` (${variant.name})` : ''),
      variantId: variant?.id,
      variantName: variant?.name,
      quantity: 1,
      unitPrice: price,
      maxQuantity: 99,
      imageUrl: product.primaryImage?.url,
    });
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4">
      {/* Teacher Header */}
      {(teacherName || teacherImage) && (
        <div className="flex items-center gap-4 mb-8 p-4 bg-gray-50 rounded-xl">
          {teacherImage && (
            <img 
              src={teacherImage} 
              alt={teacherName}
              className="w-16 h-16 rounded-full object-cover"
            />
          )}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{teacherName || 'Store'}</h1>
            <p className="text-gray-600">{products.length} products available</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        {/* Search */}
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {/* Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </option>
          ))}
        </select>

        {/* View Mode */}
        <div className="flex bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`px-3 py-1 rounded-md transition-colors ${
              viewMode === 'grid' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
            }`}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-1 rounded-md transition-colors ${
              viewMode === 'list' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
            }`}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Products */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-12">
          <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <p className="text-gray-500">No products found</p>
        </div>
      ) : (
        <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
          {filteredProducts.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              viewMode={viewMode}
              currency={currency}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// =============================================================================
// PRODUCT CARD
// =============================================================================

interface ProductCardProps {
  product: Product;
  viewMode: 'grid' | 'list';
  currency: string;
  onAddToCart: (product: Product, variantId?: string) => void;
}

function ProductCard({ product, viewMode, currency, onAddToCart }: ProductCardProps) {
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    product.variants[0]?.id
  );
  const [showVariants, setShowVariants] = useState(false);

  const variant = selectedVariant 
    ? product.variants.find(v => v.id === selectedVariant)
    : null;
  
  const price = variant ? variant.price : product.effectivePrice;
  const originalPrice = variant ? variant.compareAtPrice || product.basePrice : product.basePrice;

  const isGrid = viewMode === 'grid';

  return (
    <div className={`bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow ${
      isGrid ? '' : 'flex gap-4'
    }`}>
      {/* Image */}
      <div className={`relative bg-gray-100 ${isGrid ? 'aspect-square' : 'w-48 h-48 flex-shrink-0'}`}>
        {product.primaryImage ? (
          <img
            src={product.primaryImage.url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        
        {/* Sale Badge */}
        {product.isOnSale && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            -{product.discountPercentage}%
          </span>
        )}

        {/* Type Badge */}
        <span className="absolute top-2 right-2 bg-gray-900/70 text-white text-xs px-2 py-1 rounded-full capitalize">
          {product.type}
        </span>
      </div>

      {/* Content */}
      <div className={`p-4 ${isGrid ? '' : 'flex-1 flex flex-col'}`}>
        {/* Categories */}
        {product.categories.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {product.categories.slice(0, 2).map(cat => (
              <span key={cat} className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                {cat}
              </span>
            ))}
          </div>
        )}

        {/* Name */}
        <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">{product.name}</h3>

        {/* Description */}
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>

        {/* Variants */}
        {product.hasVariants && (
          <div className="mb-3">
            <button
              onClick={() => setShowVariants(!showVariants)}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              {showVariants ? 'Hide options' : `${product.variants.length} options available`}
            </button>
            
            {showVariants && (
              <div className="mt-2 space-y-1">
                {product.variants.map(v => (
                  <label
                    key={v.id}
                    className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors ${
                      selectedVariant === v.id ? 'bg-blue-50 border border-blue-200' : 'hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`variant-${product.id}`}
                      checked={selectedVariant === v.id}
                      onChange={() => setSelectedVariant(v.id)}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="flex-1 text-sm">{v.name}</span>
                    <span className="text-sm font-medium">{v.price.format()}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Price */}
        <div className={`flex items-baseline gap-2 ${isGrid ? '' : 'mt-auto'}`}>
          <span className="text-lg font-bold text-gray-900">{price.format()}</span>
          {product.isOnSale && originalPrice && (
            <span className="text-sm text-gray-400 line-through">{originalPrice.format()}</span>
          )}
        </div>

        {/* Add to Cart */}
        <button
          onClick={() => onAddToCart(product, selectedVariant)}
          className="w-full mt-3 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 active:scale-95 transition-all"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
