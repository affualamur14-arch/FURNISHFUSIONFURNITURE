import React, {useState} from 'react';
import {X} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {BrandMark} from './Header';

export function Footer() {
  const {navigate} = useStore();
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  return (
    <>
      <footer className="bg-[#1C1B19] text-[#E8E2D9] border-t border-[#2E2B28]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#2E2B28]">
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-2.5 text-white">
                <BrandMark className="w-6 h-6 text-white" />
                <span className="font-display text-xl font-semibold tracking-tight">
                  FurnishFusion
                </span>
              </div>
              <p className="text-sm text-[#B8B0A4] leading-relaxed max-w-md">
                Transform Your Space, Elevate Your Living. Architectural furniture crafted from
                responsibly harvested solid timber, natural stone, and tactile upholstery.
              </p>
              <p className="text-xs text-[#8E867B]">
                Showroom Hours: Mon – Sat, 10:00 AM – 7:30 PM IST
              </p>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Explore
              </h4>
              <ul className="space-y-2 text-sm text-[#B8B0A4]">
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/shop')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    All Furniture
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/shop?showcase=Living%20Room')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Living Room
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/shop?showcase=Dining%20Room')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Dining Room
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/shop?showcase=Bedroom')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Bedroom
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Company
              </h4>
              <ul className="space-y-2 text-sm text-[#B8B0A4]">
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/about')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    About Us
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/contact')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Contact Us
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/orders')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Order Tracking
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/profile')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    My Account
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Concierge & Studio
              </h4>
              <div className="space-y-2 text-sm text-[#B8B0A4]">
                <p>Y.V. Street, Kadapa</p>
                <p>Andhra Pradesh 516001</p>
                <p>
                  <a
                    href="mailto:tippuabdulrehman84@gmail.com"
                    className="hover:text-white transition-colors"
                  >
                    tippuabdulrehman84@gmail.com
                  </a>
                </p>
                <p className="font-mono tabular-nums">
                  <a href="tel:+919966795649" className="hover:text-white transition-colors">
                    +91 9966795649
                  </a>
                </p>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E867B]">
            <p>© {new Date().getFullYear()} FurnishFusion Marketplace. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Terms & Conditions
              </button>
            </div>
          </div>
        </div>
      </footer>

      {legalModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white text-[#1C1B19] rounded-xl max-w-lg w-full p-6 border border-[#E6DFD5] shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE9DF] pb-3">
              <h3 className="font-display text-xl font-semibold">
                {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close modal"
                className="p-1.5 text-[#5C5650] hover:text-[#1C1B19] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {legalModal === 'privacy' ? (
              <div className="text-sm text-[#5C5650] space-y-3 leading-relaxed">
                <p>
                  FurnishFusion collects only the personal information required to process furniture
                  orders, coordinate white-glove delivery across Indian PIN codes, and manage your
                  customer account.
                </p>
                <p>
                  All account passwords are protected with salted cryptographic hashing. Order
                  confirmations and shipping notifications are dispatched solely for active
                  transactions or opted-in seasonal previews.
                </p>
              </div>
            ) : (
              <div className="text-sm text-[#5C5650] space-y-3 leading-relaxed">
                <p>
                  All FurnishFusion solid timber and stone furniture carries up to a 5-year
                  structural craftsmanship warranty. Standard delivery is complimentary on orders of
                  ₹25,000 or more.
                </p>
                <p>
                  Orders may be cancelled prior to dispatch directly from your Order History
                  dashboard with automatic inventory release.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
