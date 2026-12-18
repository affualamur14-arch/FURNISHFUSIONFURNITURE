import React, {useState} from 'react';
import {Menu, Search, ShoppingBag, User, X} from 'lucide-react';
import {useStore} from '../context/StoreContext';

export function BrandMark({className = 'w-6 h-6'}: {className?: string}) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M7 26V14.5C7 9.8 10.8 6 15.5 6H16.5C21.2 6 25 9.8 25 14.5V26"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M5 19H27" stroke="#8B5E3C" strokeWidth="2" strokeLinecap="round" />
      <path d="M11 26V19M21 26V19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Header() {
  const {
    route,
    navigate,
    user,
    cart,
    setCartOpen,
    searchOpen,
    setSearchOpen,
    logout,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const pathname = route.split('?')[0];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
  };

  const navItems = [
    {label: 'Home', path: '/'},
    {label: 'Shop', path: '/shop'},
    {label: 'Categories', path: '/shop?view=categories'},
    {label: 'About', path: '/about'},
    {label: 'Contact', path: '/contact'},
  ];

  const firstName = user ? user.fullName.split(' ')[0] : '';

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E6DFD5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-2.5 text-[#1C1B19] hover:opacity-85 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#8B5E3C] rounded"
        >
          <BrandMark className="w-6 h-6 text-[#1C1B19]" />
          <span className="font-display text-xl font-semibold tracking-tight">FurnishFusion</span>
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C5650]">
          {navItems.map((item) => {
            const isActive =
              item.path === '/'
                ? pathname === '/'
                : item.path.includes('categories')
                  ? route.includes('view=categories')
                  : pathname === item.path && !route.includes('view=categories');
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => navigate(item.path)}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#1C1B19] focus-visible:outline-2 focus-visible:outline-[#8B5E3C] rounded ${
                  isActive
                    ? 'text-[#1C1B19] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[#8B5E3C]'
                    : ''
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action Cluster (Search, Account, Cart) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Search furniture catalog"
            className="w-10 h-10 flex items-center justify-center rounded-lg text-[#1C1B19] hover:bg-[#EFE9DF] transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          {user ? (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                className="h-10 px-3 flex items-center gap-2 rounded-lg text-sm font-medium text-[#1C1B19] hover:bg-[#EFE9DF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <User className="w-[17px] h-[17px] text-[#8B5E3C]" />
                <span>{firstName}</span>
              </button>

              {accountMenuOpen && (
                <div
                  onMouseLeave={() => setAccountMenuOpen(false)}
                  className="absolute right-0 mt-1.5 w-48 bg-white border border-[#E6DFD5] rounded-xl shadow-lg py-1.5 z-50"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      navigate('/profile');
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-[#1C1B19] hover:bg-[#FAF8F5] cursor-pointer"
                  >
                    My Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      navigate('/orders');
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-[#1C1B19] hover:bg-[#FAF8F5] cursor-pointer"
                  >
                    Order History
                  </button>
                  <div className="my-1 border-t border-[#F0EAE1]" />
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      logout();
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-[#8B3A3A] hover:bg-[#FAF8F5] cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="hidden sm:flex h-10 px-3.5 items-center gap-1.5 rounded-lg text-sm font-medium text-[#1C1B19] hover:bg-[#EFE9DF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <User className="w-[17px] h-[17px]" />
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open shopping cart with ${cart.itemCount} items`}
            className="h-10 px-3.5 flex items-center gap-2 rounded-lg bg-[#1C1B19] text-[#FAF8F5] hover:bg-[#33302D] transition-colors text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Cart</span>
            <span className="font-mono tabular-nums text-xs bg-[#8B5E3C] text-white px-1.5 py-0.5 rounded">
              {cart.itemCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-lg text-[#1C1B19] hover:bg-[#EFE9DF] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E6DFD5] bg-white px-4 py-3">
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-3xl mx-auto flex items-center gap-2"
          >
            <Search className="w-4 h-4 text-[#78716A] shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search sofas, walnut dining tables, teak beds, chairs..."
              autoFocus
              className="flex-1 bg-transparent text-sm text-[#1C1B19] placeholder:text-[#8E867D] focus:outline-none py-1.5"
            />
            <button
              type="submit"
              className="px-4 py-1.5 bg-[#1C1B19] text-white text-xs font-medium rounded-lg hover:bg-[#33302D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="p-1.5 text-[#78716A] hover:text-[#1C1B19] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E6DFD5] bg-[#FAF8F5] px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate(item.path);
              }}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#1C1B19] hover:bg-[#EFE9DF] cursor-pointer"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-[#E6DFD5] flex flex-col gap-2">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('/profile');
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#1C1B19] hover:bg-[#EFE9DF]"
                >
                  My Profile ({firstName})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('/orders');
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#1C1B19] hover:bg-[#EFE9DF]"
                >
                  Order History
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#8B3A3A] hover:bg-[#EFE9DF]"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/login');
                }}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#1C1B19] hover:bg-[#EFE9DF]"
              >
                Sign In / Register
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
