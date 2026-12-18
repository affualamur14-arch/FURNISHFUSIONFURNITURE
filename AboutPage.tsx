import React from 'react';
import {ArrowRight} from 'lucide-react';
import {useStore} from '../context/StoreContext';

export function AboutPage() {
  const {navigate} = useStore();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      <section className="space-y-5 border-b border-[#E6DFD5] pb-12">
        <p className="text-xs font-medium uppercase tracking-wider text-[#8B5E3C]">
          About FurnishFusion
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1C1B19] leading-tight [text-wrap:balance]">
          Transform Your Space, Elevate Your Living.
        </h1>
        <p className="text-base sm:text-lg text-[#5C5650] leading-relaxed max-w-3xl">
          FurnishFusion was founded on a straightforward conviction: enduring architectural
          furniture should feel calm in the home, honest in its materials, and transparent in how
          it reaches your door across India.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
        <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E6DFD5]">
          <img
            src="/src/assets/images/product_walnut_dining_1797336670475.jpg"
            alt="Solid American walnut oval dining table handcrafted for FurnishFusion"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="space-y-6">
          <div className="space-y-2">
            <h2 className="font-display text-2xl font-medium text-[#1C1B19]">Our Mission</h2>
            <p className="text-sm text-[#5C5650] leading-relaxed">
              We partner directly with master joineries and textile mills to bring solid American
              walnut, white oak, plantation teak, and natural upholstery straight to modern Indian
              homes—eliminating traditional showroom markups without compromising joinery.
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-2xl font-medium text-[#1C1B19]">Our Vision</h2>
            <p className="text-sm text-[#5C5650] leading-relaxed">
              To make heirloom-grade furniture effortless to discover, configure by colour and
              finish, and live with for decades, supported by PIN-code accurate delivery timelines
              and white-glove room placement.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#F3EFE9] rounded-2xl border border-[#E6DFD5] p-8 sm:p-10 space-y-6">
        <h2 className="font-display text-2xl font-medium text-[#1C1B19]">
          Our Commitment to Craft & Longevity
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
          <div className="space-y-2">
            <h3 className="font-semibold text-[#1C1B19]">01. Kiln-Dried Solid Timber</h3>
            <p className="text-[#5C5650] leading-relaxed">
              Every frame is milled from FSC-certified hardwoods dried to 7–9% moisture content to
              prevent seasonal warping across humid monsoons and dry summers.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-[#1C1B19]">02. Zero-VOC Finishes</h3>
            <p className="text-[#5C5650] leading-relaxed">
              Hand-rubbed plant oils and beeswax sealants preserve natural wood grain while keeping
              indoor air clean.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-[#1C1B19]">03. Direct White-Glove Care</h3>
            <p className="text-[#5C5650] leading-relaxed">
              Orders over ₹25,000 include complimentary standard scheduled delivery, in-room
              assembly, and packaging removal.
            </p>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
        <p className="text-sm text-[#5C5650]">
          Ready to explore pieces tailored to your living or dining room?
        </p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-6 py-3 bg-[#1C1B19] text-white text-sm font-medium rounded-lg hover:bg-[#33302D] inline-flex items-center gap-2 cursor-pointer"
        >
          <span>Browse Collection</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
