import React, {useState} from 'react';
import {Star} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {formatINR} from '../lib/currency';
import {Product} from '../shared/types';
import {FurnitureArtwork} from './FurnitureArtwork';

export function ProductCard({product}: {product: Product}) {
  const {navigate, addItemToCart, setCartOpen} = useStore();
  const [adding, setAdding] = useState(false);

  const discountedPriceInr =
    product.discountPercent > 0
      ? Math.round(product.priceInr * (1 - product.discountPercent / 100))
      : product.priceInr;

  const availableColors = product.colors.filter((c) => c.available);

  const handleAdd = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setAdding(true);
    const defaultColor = availableColors[0]?.name || product.colors[0]?.name;
    const ok = await addItemToCart(product, 1, defaultColor);
    setAdding(false);
    if (ok) {
      setCartOpen(true);
    }
  };

  return (
    <article
      onClick={() => navigate(`/product/${product.productId}`)}
      className="group bg-white rounded-xl border border-[#E6DFD5] overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#F2EDE4]">
        <FurnitureArtwork
          imageUrl={product.imageUrl}
          svgVariant={product.svgVariant}
          alt={product.name}
          className="w-full h-full"
        />
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#6B645C]">
            <span className="truncate">{product.category}</span>
            <span className="shrink-0 font-mono tabular-nums">
              {product.stock > 0
                ? product.discountPercent > 0
                  ? `Save ${product.discountPercent}%`
                  : 'In Stock'
                : 'Sold Out'}
            </span>
          </div>

          <h3 className="text-base font-semibold text-[#1C1B19] leading-snug group-hover:text-[#8B5E3C] transition-colors line-clamp-2">
            {product.name}
          </h3>

          <div className="flex items-center gap-1.5 text-xs text-[#5C5650] pt-0.5">
            <Star className="w-3.5 h-3.5 fill-[#8B5E3C] text-[#8B5E3C]" />
            <span className="font-mono tabular-nums font-medium text-[#1C1B19]">
              {product.rating.toFixed(1)}
            </span>
            <span>({product.reviewCount})</span>
            <span aria-hidden="true">·</span>
            <span>{availableColors.length} finishes</span>
          </div>

          {/* Mini circular colour preview dots */}
          <div className="flex items-center gap-1.5 pt-1">
            {product.colors.slice(0, 6).map((c) => (
              <span
                key={c.name}
                title={c.available ? c.name : `${c.name} (Unavailable)`}
                className={`w-3.5 h-3.5 rounded-full border border-black/15 ${
                  !c.available ? 'opacity-35' : ''
                }`}
                style={{backgroundColor: c.hex}}
              />
            ))}
            {product.colors.length > 6 && (
              <span className="text-[11px] text-[#8E867D] font-mono">
                +{product.colors.length - 6}
              </span>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-[#F2ECE3] flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-semibold font-mono tabular-nums text-[#1C1B19]">
              {formatINR(discountedPriceInr)}
            </span>
            {product.discountPercent > 0 && (
              <span className="text-xs font-mono tabular-nums text-[#8E867D] line-through">
                {formatINR(product.priceInr)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock <= 0 || adding}
            onClick={handleAdd}
            className="px-3.5 py-2 text-xs font-medium rounded-lg bg-[#1C1B19] text-white hover:bg-[#33302D] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {product.stock <= 0 ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
