import React, {useEffect, useState} from 'react';
import {ArrowRight, ShieldCheck, Sparkles, Truck, Headphones} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {api} from '../lib/api';
import {Product, ShowcaseGroup} from '../shared/types';
import {ProductCard} from '../components/ProductCard';

const CATEGORY_TILES: {group: ShowcaseGroup; subtitle: string}[] = [
  {group: 'Living Room', subtitle: 'Modular sofas, accent chairs & coffee tables'},
  {group: 'Bedroom', subtitle: 'Solid teak beds & organic hybrid mattresses'},
  {group: 'Dining Room', subtitle: 'Sculpted walnut & travertine dining tables'},
  {group: 'Office Furniture', subtitle: 'Ergonomic studio chairs & open bookshelves'},
  {group: 'Outdoor Furniture', subtitle: 'Grade-A teak patio lounge collections'},
  {group: 'Storage & Decor', subtitle: 'Fluted credenzas, wardrobes & alabaster lighting'},
];

const TESTIMONIALS = [
  {
    name: 'Ananya Deshmukh',
    role: 'Residential Architect, Studio North Mumbai',
    quote:
      'We specified the Oslo Oak Sofa and Aurelia Dining Table for a Worli residence. Every mortise joint arrived flawless and white-glove placement took twenty minutes.',
    piece: 'Oslo Solid White Oak & Boucle Sofa',
  },
  {
    name: 'Rohan Mehta',
    role: 'Principal Product Designer, Bengaluru',
    quote:
      'Finding real kiln-dried walnut at transparent studio pricing in INR is rare. The Verona Credenza anchors our living room with remarkable warmth.',
    piece: 'Verona Fluted Walnut Sideboard Credenza',
  },
  {
    name: 'Meera Krishnan',
    role: 'Interior Stylist, New Delhi',
    quote:
      'From finish swatches to exact PIN code delivery windows, FurnishFusion pairs editorial aesthetics with dependable craftsmanship across every room.',
    piece: 'Kyoto Low-Profile Teak Platform Bed',
  },
];

export function HomePage() {
  const {navigate, pushToast} = useStore();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .getProducts({sort: 'featured'})
      .then((res) => {
        if (!active) return;
        setFeaturedProducts(res.products.filter((p) => p.featured).slice(0, 6));
      })
      .catch(() => {
        // Handled silently on initial hero render
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      const res = await api.subscribeNewsletter(newsletterEmail);
      pushToast('success', res.message);
      setNewsletterEmail('');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Subscription failed.');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Banner */}
      <section className="relative w-full min-h-[540px] lg:min-h-[620px] flex items-center overflow-hidden bg-[#1C1B19]">
        <img
          src="/src/assets/images/hero_living_room_1797336669967.jpg"
          alt="Sunlit architectural living room furnished with FurnishFusion oatmeal linen sectional and walnut coffee table"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#1C1B19]/85 via-[#1C1B19]/50 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-20">
          <div className="max-w-xl space-y-6 text-white">
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#E4D8C8]">
              Transform Your Space, Elevate Your Living
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-medium leading-[1.08] tracking-tight [text-wrap:balance]">
              Make Your Home Beautiful.
            </h1>
            <p className="text-base sm:text-lg text-[#E6DFD5] leading-relaxed max-w-md">
              Discover elegant furniture designed for your lifestyle—milled from solid hardwoods,
              honed stone, and breathable natural textiles.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="px-6 py-3 bg-[#FAF8F5] text-[#1C1B19] text-sm font-semibold rounded-lg hover:bg-[#EFE9DF] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/shop?view=categories')}
                className="px-6 py-3 border border-white/50 text-white text-sm font-medium rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6DFD5] pb-5">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1B19]">
              Curated by Room
            </h2>
            <p className="text-sm text-[#6B645C] mt-1">
              Explore architectural silhouettes across six residential and studio environments.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="text-sm font-medium text-[#8B5E3C] hover:text-[#1C1B19] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <span>View Full Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CATEGORY_TILES.map((cat, idx) => (
            <button
              key={cat.group}
              type="button"
              onClick={() => navigate(`/shop?showcase=${encodeURIComponent(cat.group)}`)}
              className="group text-left p-6 bg-white rounded-xl border border-[#E6DFD5] hover:border-[#8B5E3C] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between text-xs text-[#8E867D] font-mono tabular-nums">
                <span>0{idx + 1}</span>
                <ArrowRight className="w-4 h-4 text-[#8B5E3C] opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div>
                <h3 className="font-display text-xl font-medium text-[#1C1B19] group-hover:text-[#8B5E3C] transition-colors">
                  {cat.group}
                </h3>
                <p className="text-sm text-[#6B645C] mt-1">{cat.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6DFD5] pb-5">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1B19]">
              Signature Studio Pieces
            </h2>
            <p className="text-sm text-[#6B645C] mt-1">
              In-stock favourites ready for white-glove delivery across India.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop?discounted=true')}
            className="text-sm font-medium text-[#8B5E3C] hover:text-[#1C1B19] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <span>Seasonal Offers</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-96 bg-[#EFE9DF] rounded-xl animate-pulse border border-[#E6DFD5]"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredProducts.map((product) => (
              <ProductCard key={product.productId} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Promotional Craftsmanship Banner + Value Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#F3EFE9] rounded-2xl border border-[#E6DFD5] p-8 sm:p-12 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-medium tracking-wider uppercase text-[#8B5E3C]">
                Seasonal Studio Event · Save up to 15%
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1B19] leading-tight [text-wrap:balance]">
                Heirloom joinery designed for quiet, modern living.
              </h2>
              <p className="text-sm sm:text-base text-[#5C5650] leading-relaxed max-w-xl">
                Every FurnishFusion piece is built to order or dispatched from our climate-controlled
                warehouse—combining solid FSC-certified timber, zero-VOC finishes, and transparent
                direct INR pricing.
              </p>
            </div>
            <div className="lg:col-span-5 flex lg:justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate('/shop?sort=newest')}
                className="px-5 py-3 bg-[#1C1B19] text-white text-sm font-medium rounded-lg hover:bg-[#33302D] transition-colors whitespace-nowrap cursor-pointer"
              >
                Shop New Arrivals
              </button>
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="px-5 py-3 border border-[#1C1B19] text-[#1C1B19] text-sm font-medium rounded-lg hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
              >
                Our Craftsmanship
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-[#E2D9CC]">
            <div className="space-y-2">
              <Sparkles className="w-5 h-5 text-[#8B5E3C]" />
              <h3 className="text-sm font-semibold text-[#1C1B19]">Premium Quality</h3>
              <p className="text-xs text-[#6B645C] leading-relaxed">
                Kiln-dried solid oak, walnut, and teak paired with full-grain leather and linen.
              </p>
            </div>
            <div className="space-y-2">
              <Truck className="w-5 h-5 text-[#8B5E3C]" />
              <h3 className="text-sm font-semibold text-[#1C1B19]">White-Glove Delivery</h3>
              <p className="text-xs text-[#6B645C] leading-relaxed">
                Complimentary standard delivery on orders over ₹25,000 with PIN-based ETAs.
              </p>
            </div>
            <div className="space-y-2">
              <ShieldCheck className="w-5 h-5 text-[#8B5E3C]" />
              <h3 className="text-sm font-semibold text-[#1C1B19]">Secure Payments</h3>
              <p className="text-xs text-[#6B645C] leading-relaxed">
                Encrypted checkout supporting UPI, cards, and verified Cash on Delivery.
              </p>
            </div>
            <div className="space-y-2">
              <Headphones className="w-5 h-5 text-[#8B5E3C]" />
              <h3 className="text-sm font-semibold text-[#1C1B19]">Dedicated Support</h3>
              <p className="text-xs text-[#6B645C] leading-relaxed">
                5-year structural warranty and personalized room styling advice from our studio.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Testimonials & Newsletter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="space-y-8">
          <div className="border-b border-[#E6DFD5] pb-4">
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1B19]">
              Inside Client Homes
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <blockquote
                key={t.name}
                className="bg-white p-6 rounded-xl border border-[#E6DFD5] flex flex-col justify-between gap-6"
              >
                <p className="text-sm text-[#4A4540] leading-relaxed">“{t.quote}”</p>
                <footer className="pt-4 border-t border-[#F0EAE1] space-y-0.5">
                  <div className="text-sm font-semibold text-[#1C1B19]">{t.name}</div>
                  <div className="text-xs text-[#6B645C]">{t.role}</div>
                  <div className="text-xs text-[#8B5E3C] pt-1">{t.piece}</div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>

        {/* Newsletter */}
        <div className="bg-white rounded-2xl border border-[#E6DFD5] p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-lg">
            <h3 className="font-display text-2xl font-medium text-[#1C1B19]">
              Seasonal Lookbooks & Private Previews
            </h3>
            <p className="text-sm text-[#6B645C]">
              Receive early access to small-batch walnut releases and seasonal collection pricing.
            </p>
          </div>
          <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="px-4 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm text-[#1C1B19] placeholder:text-[#8E867D] focus:outline-none focus:border-[#8B5E3C] min-w-[260px]"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="px-6 py-2.5 bg-[#1C1B19] text-white text-sm font-medium rounded-lg hover:bg-[#33302D] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              {subscribing ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
