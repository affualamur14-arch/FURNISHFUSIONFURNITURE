import React, {useEffect, useState} from 'react';
import {RotateCcw, Search, SlidersHorizontal} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {api} from '../lib/api';
import {CategoryName, Product, ShowcaseGroup} from '../shared/types';
import {ProductCard} from '../components/ProductCard';

const CATEGORIES: ('All' | CategoryName)[] = [
  'All',
  'Sofas and Couches',
  'Beds and Mattresses',
  'Dining Tables',
  'Office Chairs',
  'Wardrobes',
  'Coffee Tables',
  'Bookshelves',
  'Cabinets',
  'Outdoor Furniture',
  'Home Decor',
];

const SHOWCASE_GROUPS: ('All' | ShowcaseGroup)[] = [
  'All',
  'Living Room',
  'Bedroom',
  'Dining Room',
  'Office Furniture',
  'Outdoor Furniture',
  'Storage & Decor',
];

export function ShopPage() {
  const {route} = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [queryText, setQueryText] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [showcase, setShowcase] = useState<string>('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [discountedOnly, setDiscountedOnly] = useState(false);
  const [sort, setSort] = useState('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const queryStr = route.includes('?') ? route.split('?')[1] : '';
    const params = new URLSearchParams(queryStr);
    setQueryText(params.get('q') || '');
    setCategory(params.get('category') || 'All');
    setShowcase(params.get('showcase') || 'All');
    setDiscountedOnly(params.get('discounted') === 'true');
    setSort(params.get('sort') || 'featured');
  }, [route]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const timer = window.setTimeout(() => {
      api
        .getProducts({
          q: queryText,
          category,
          showcase,
          minPrice,
          maxPrice,
          minRating,
          inStock: inStockOnly,
          discounted: discountedOnly,
          sort,
        })
        .then((res) => {
          if (active) setProducts(res.products);
        })
        .catch((err) => {
          if (active) setError(err instanceof Error ? err.message : 'Failed to load catalog.');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 120);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [queryText, category, showcase, minPrice, maxPrice, minRating, inStockOnly, discountedOnly, sort]);

  const clearFilters = () => {
    setQueryText('');
    setCategory('All');
    setShowcase('All');
    setMinPrice('');
    setMaxPrice('');
    setMinRating('');
    setInStockOnly(false);
    setDiscountedOnly(false);
    setSort('featured');
  };

  const hasActiveFilters =
    Boolean(queryText) ||
    category !== 'All' ||
    showcase !== 'All' ||
    Boolean(minPrice) ||
    Boolean(maxPrice) ||
    Boolean(minRating) ||
    inStockOnly ||
    discountedOnly ||
    sort !== 'featured';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6DFD5] pb-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#8B5E3C]">
            FurnishFusion Collection
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1B19] mt-1">
            All Furniture & Objects
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-[#78716A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Search name, colour, material..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#DDD4C7] rounded-lg text-sm text-[#1C1B19] placeholder:text-[#8E867D] focus:outline-none focus:border-[#8B5E3C]"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="px-3.5 py-2.5 bg-white border border-[#DDD4C7] rounded-lg text-sm text-[#1C1B19] focus:outline-none focus:border-[#8B5E3C] cursor-pointer"
          >
            <option value="featured">Featured Collection</option>
            <option value="price-asc">Price: Low to High (₹)</option>
            <option value="price-desc">Price: High to Low (₹)</option>
            <option value="newest">Newest Arrivals</option>
            <option value="popular">Popular Products</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="lg:hidden px-3.5 py-2.5 bg-white border border-[#DDD4C7] rounded-lg text-sm font-medium text-[#1C1B19] inline-flex items-center gap-2 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside
          className={`lg:col-span-3 bg-white rounded-xl border border-[#E6DFD5] p-5 space-y-6 ${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between border-b border-[#F0EAE1] pb-3">
            <h2 className="text-sm font-semibold text-[#1C1B19]">Filter Collection</h2>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-medium text-[#8B5E3C] hover:text-[#1C1B19] inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#6B645C] block">
              Room
            </label>
            <select
              value={showcase}
              onChange={(e) => setShowcase(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm text-[#1C1B19] focus:outline-none focus:border-[#8B5E3C]"
            >
              {SHOWCASE_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g === 'All' ? 'All Rooms' : g}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B645C] block">
              Category
            </span>
            <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`w-full text-left px-3 py-1.5 rounded-md text-sm transition-colors cursor-pointer ${
                    category === cat
                      ? 'bg-[#1C1B19] text-white font-medium'
                      : 'text-[#5C5650] hover:bg-[#F3EFE9] hover:text-[#1C1B19]'
                  }`}
                >
                  {cat === 'All' ? 'All Categories' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* INR Price Range */}
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B645C] block">
              Price Range (₹)
            </span>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="0"
                placeholder="Min ₹"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm font-mono tabular-nums text-[#1C1B19] focus:outline-none focus:border-[#8B5E3C]"
              />
              <input
                type="number"
                min="0"
                placeholder="Max ₹"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm font-mono tabular-nums text-[#1C1B19] focus:outline-none focus:border-[#8B5E3C]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#6B645C] block">
              Minimum Rating
            </label>
            <select
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm text-[#1C1B19] focus:outline-none focus:border-[#8B5E3C]"
            >
              <option value="">Any Rating</option>
              <option value="4.8">4.8 Stars & Up</option>
              <option value="4.5">4.5 Stars & Up</option>
              <option value="4.0">4.0 Stars & Up</option>
            </select>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#F0EAE1]">
            <label className="flex items-center gap-2.5 text-sm text-[#1C1B19] cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="rounded border-[#C8BFB2] accent-[#1C1B19]"
              />
              <span>In stock only</span>
            </label>

            <label className="flex items-center gap-2.5 text-sm text-[#1C1B19] cursor-pointer">
              <input
                type="checkbox"
                checked={discountedOnly}
                onChange={(e) => setDiscountedOnly(e.target.checked)}
                className="rounded border-[#C8BFB2] accent-[#1C1B19]"
              />
              <span>Seasonal discounts only</span>
            </label>
          </div>
        </aside>

        <div className="lg:col-span-9 space-y-5">
          <div className="flex items-center justify-between text-xs text-[#6B645C]">
            <span className="font-mono tabular-nums">
              Showing {products.length} {products.length === 1 ? 'piece' : 'pieces'}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-[#8B5E3C] hover:text-[#1C1B19] font-medium cursor-pointer"
              >
                Clear All Filters
              </button>
            )}
          </div>

          {error ? (
            <div className="bg-white border border-[#E6DFD5] rounded-xl p-8 text-center space-y-3">
              <p className="text-sm text-[#8B3A3A]">{error}</p>
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-2 bg-[#1C1B19] text-white text-xs font-medium rounded-lg cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-96 bg-[#EFE9DF] rounded-xl animate-pulse border border-[#E6DFD5]"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white border border-[#E6DFD5] rounded-xl p-12 text-center space-y-4">
              <h3 className="font-display text-xl font-medium text-[#1C1B19]">
                No matching furniture found
              </h3>
              <p className="text-sm text-[#6B645C] max-w-md mx-auto">
                No pieces matched your current search or ₹ price range. Try clearing filters to view
                all 18 studio items.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="px-5 py-2.5 bg-[#1C1B19] text-white text-sm font-medium rounded-lg hover:bg-[#33302D] transition-colors cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.productId} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
