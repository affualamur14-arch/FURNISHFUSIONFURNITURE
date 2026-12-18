import React, {useState} from 'react';
import {CheckCircle2, Mail, MapPin, Phone} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {api} from '../lib/api';

export function ContactPage() {
  const {user, pushToast} = useStore();
  const [name, setName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmittedMsg('');
    setSubmitting(true);
    try {
      const res = await api.submitContact({name, email, subject, message});
      setSubmittedMsg(res.message);
      setSubject('');
      setMessage('');
      pushToast('success', 'Inquiry sent to our studio team.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="border-b border-[#E6DFD5] pb-6 space-y-2">
        <p className="text-xs font-medium uppercase tracking-wider text-[#8B5E3C]">
          Studio Concierge
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1B19]">Contact Us</h1>
        <p className="text-sm text-[#5C5650] max-w-xl">
          Questions about custom dimensions, timber finish swatches, or PIN code delivery
          scheduling? Reach our studio specialists below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6 bg-[#F3EFE9] rounded-2xl border border-[#E6DFD5] p-7">
          <h2 className="font-display text-xl font-medium text-[#1C1B19]">
            Flagship Design Studio
          </h2>

          <div className="space-y-4 text-sm text-[#4A4540]">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#8B5E3C] mt-1 shrink-0" />
              <div>
                <p className="font-medium text-[#1C1B19]">FurnishFusion Studio — Kadapa</p>
                <p>Y.V. Street, Kadapa, Andhra Pradesh 516001</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#8B5E3C] mt-1 shrink-0" />
              <div>
                <p className="font-medium text-[#1C1B19]">Email Concierge</p>
                <a
                  href="mailto:tippuabdulrehman84@gmail.com"
                  className="hover:text-[#1C1B19] underline-offset-2 hover:underline"
                >
                  tippuabdulrehman84@gmail.com
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#8B5E3C] mt-1 shrink-0" />
              <div>
                <p className="font-medium text-[#1C1B19]">Telephone</p>
                <a
                  href="tel:+919966795649"
                  className="font-mono tabular-nums hover:text-[#1C1B19] underline-offset-2 hover:underline"
                >
                  +91 9966795649
                </a>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E2D9CC] text-xs text-[#6B645C] space-y-1">
            <p className="font-medium text-[#1C1B19]">Showroom Hours</p>
            <p>Monday – Saturday: 10:00 AM – 7:30 PM IST</p>
            <p>Sunday: Closed (Appointments Only)</p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white rounded-2xl border border-[#E6DFD5] p-7 sm:p-8 space-y-5"
        >
          {submittedMsg && (
            <div className="p-4 rounded-xl bg-[#F2F7F3] border border-[#C8DEC9] flex items-start gap-3 text-sm text-[#2B5B35]">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{submittedMsg}</span>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-xl bg-[#FDF2F2] border border-[#F2CACA] text-sm text-[#8B3A3A]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#4A4540]">Your Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ananya Deshmukh"
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#4A4540]">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#4A4540]">Subject</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Finish swatch request, delivery inquiry, or trade pricing"
              className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#4A4540]">Message</label>
            <textarea
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us about your space or inquiry..."
              className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 bg-[#1C1B19] text-white text-sm font-medium rounded-lg hover:bg-[#33302D] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}
