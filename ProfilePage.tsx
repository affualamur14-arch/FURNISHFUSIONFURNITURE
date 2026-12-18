import React, {useEffect, useState} from 'react';
import {LogOut, Package, User} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {api} from '../lib/api';

export function ProfilePage() {
  const {user, authLoading, navigate, updateUserState, logout, pushToast} = useStore();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setPhone(user.phone);
      setAddress(user.address);
      setCity(user.city);
      setStateVal(user.state);
      setPostalCode(user.postalCode);
    }
  }, [user]);

  if (authLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-[#6B645C]">
        Loading account...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-medium text-[#1C1B19]">My Account</h1>
        <p className="text-sm text-[#6B645C]">
          Sign in to manage your saved delivery address, personal details, and orders.
        </p>
        <button
          type="button"
          onClick={() => navigate('/login?redirect=/profile')}
          className="px-6 py-2.5 bg-[#1C1B19] text-white text-sm font-medium rounded-lg cursor-pointer"
        >
          Sign In
        </button>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.updateProfile({
        fullName,
        phone,
        address,
        city,
        state: stateVal,
        postalCode,
      });
      updateUserState(res.user);
      pushToast('success', res.message);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6DFD5] pb-5">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-full bg-[#EFE9DF] flex items-center justify-center text-[#8B5E3C]">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1B19]">
              {user.fullName}
            </h1>
            <p className="text-xs text-[#6B645C]">{user.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/orders')}
            className="px-4 py-2 border border-[#DDD4C7] bg-white rounded-lg text-xs font-medium text-[#1C1B19] hover:bg-[#F3EFE9] inline-flex items-center gap-2 cursor-pointer"
          >
            <Package className="w-4 h-4 text-[#8B5E3C]" />
            <span>Order History</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="px-4 py-2 border border-[#E5D4D4] bg-white rounded-lg text-xs font-medium text-[#8B3A3A] hover:bg-[#FDF2F2] inline-flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-[#E6DFD5] p-6 sm:p-8 space-y-6"
      >
        <div>
          <h2 className="font-display text-xl font-medium text-[#1C1B19]">
            Personal & Delivery Details
          </h2>
          <p className="text-xs text-[#6B645C] mt-1">
            Keep your shipping information current for faster checkout.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#4A4540]">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#4A4540]">Phone Number</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-xs font-medium text-[#4A4540]">Delivery Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street address, apartment or suite"
              className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#4A4540]">City</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#4A4540]">State</label>
              <input
                type="text"
                value={stateVal}
                onChange={(e) => setStateVal(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#4A4540]">PIN Code</label>
              <input
                type="text"
                maxLength={6}
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="516001"
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm font-mono"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-[#1C1B19] text-white text-sm font-medium rounded-lg hover:bg-[#33302D] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
