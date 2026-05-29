// src/app/track-order/page.tsx
'use client';

import { useState } from 'react';
import { Search, Package, Truck, CheckCircle, Clock, XCircle, ChevronRight, AlertTriangle } from 'lucide-react';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import MobileNav from '@/components/layout/MobileNav';
import CartSidebar from '@/components/cart/CartSidebar';
import SearchOverlay from '@/components/layout/SearchOverlay';

const STATUS_STEPS = ['pending','confirmed','packed','shipped','delivered'];
const STATUS_ICONS: Record<string, any> = {
  pending: Clock, confirmed: CheckCircle, packed: Package,
  shipped: Truck, delivered: CheckCircle, cancelled: XCircle,
};

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const [isTemp, setIsTemp] = useState(false);
  const [error, setError] = useState('');

  const track = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim() || !phone.trim()) { setError('Please enter both fields'); return; }
    setLoading(true); setError(''); setOrder(null); setIsTemp(false);
    const res = await fetch('/api/track-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_number: orderNumber.trim().toUpperCase(), phone: phone.trim() }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error || 'Order not found');
    else {
      setOrder(data.order);
      setIsTemp(!!data.isTemp);
    }
    setLoading(false);
  };

  const stepIdx = order ? STATUS_STEPS.indexOf(order.status) : -1;
  const addr = order?.shipping_address;

  return (
    <>
      <AnnouncementBar/><Navbar/><SearchOverlay/><CartSidebar/>
      <main className="min-h-screen bg-cream pb-20 md:pb-0">
        <div className="max-w-2xl mx-auto px-4 py-12 md:py-20">
          <div className="text-center mb-10">
            <h1 className="font-heading text-4xl md:text-5xl text-daisy-900 font-light mb-3">Track Your Order</h1>
            <p className="font-body text-daisy-500">Enter your order number and phone number to see the status</p>
          </div>

          <form onSubmit={track} className="bg-white border border-nude-200 p-6 mb-8">
            <div className="space-y-4">
              <div>
                <label className="block font-body text-[10px] tracking-widest uppercase text-daisy-500 mb-2">Order Number</label>
                <input type="text" value={orderNumber} onChange={e => setOrderNumber(e.target.value.toUpperCase())}
                  placeholder="e.g. DAISY12345678"
                  className="w-full border border-nude-200 px-4 py-3 font-body text-sm outline-none focus:border-daisy-400 transition-colors uppercase"/>
              </div>
              <div>
                <label className="block font-body text-[10px] tracking-widest uppercase text-daisy-500 mb-2">Phone Number</label>
                <input type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                  placeholder="10-digit mobile number used at checkout"
                  className="w-full border border-nude-200 px-4 py-3 font-body text-sm outline-none focus:border-daisy-400 transition-colors"/>
              </div>
              {error && <p className="font-body text-sm text-red-500 bg-red-50 p-3">{error}</p>}
              <button type="submit" disabled={loading}
                className="w-full btn-primary flex items-center justify-center gap-2 py-4 disabled:opacity-60">
                {loading ? <span className="spinner"/> : <Search size={16}/>}
                {loading ? 'Tracking...' : 'Track Order'}
              </button>
            </div>
          </form>

          {order && (
            <div className="space-y-6">
              {/* Status Display */}
              {!isTemp ? (
                <>
                  {order.status !== 'cancelled' && (
                    <div className="bg-white border border-nude-200 p-6">
                      <h2 className="font-heading text-xl text-daisy-800 mb-6">Order Status</h2>
                      <div className="relative">
                        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-nude-200"/>
                        <div className="space-y-6">
                          {STATUS_STEPS.map((step, i) => {
                            const Icon = STATUS_ICONS[step] || Package;
                            const done = i <= stepIdx;
                            const current = i === stepIdx;
                            return (
                              <div key={step} className={`flex items-center gap-4 relative ${done ? '' : 'opacity-40'}`}>
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center z-10 flex-shrink-0 ${current ? 'bg-daisy-700 text-cream' : done ? 'bg-green-100 text-green-700' : 'bg-nude-100 text-daisy-300'}`}>
                                  <Icon size={15}/>
                                </div>
                                <div>
                                  <p className={`font-body text-sm capitalize font-medium ${current ? 'text-daisy-900' : 'text-daisy-600'}`}>{step}</p>
                                  {current && <p className="font-body text-xs text-daisy-400">Current status</p>}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {order.status === 'cancelled' && (
                    <div className="bg-red-50 border border-red-200 p-5 flex items-center gap-3">
                      <XCircle size={20} className="text-red-500 flex-shrink-0"/>
                      <p className="font-body text-sm text-red-700">This order has been cancelled.</p>
                    </div>
                  )}
                </>
              ) : (
                <div className="bg-white border border-nude-200 p-6">
                  <h2 className="font-heading text-xl text-daisy-800 mb-4">Payment Verification</h2>
                  
                  {order.status === 'pending_verification' && (
                    <div className="bg-yellow-50 border border-yellow-200 p-5 text-center">
                      <Clock className="text-yellow-600 mx-auto mb-3 animate-pulse" size={32} />
                      <h3 className="font-heading text-lg text-yellow-800 mb-1">Waiting for Payment Verification</h3>
                      <p className="font-body text-xs text-yellow-750 leading-relaxed max-w-md mx-auto">
                        We have received your WhatsApp enquiry! Please make sure you have sent the UPI/QR payment screenshot to the Admin. Once verified, your order will be confirmed.
                      </p>
                    </div>
                  )}

                  {order.status === 'rejected' && (
                    <div className="bg-red-50 border border-red-200 p-5 text-center">
                      <XCircle className="text-red-500 mx-auto mb-3" size={32} />
                      <h3 className="font-heading text-lg text-red-800 mb-1">Verification Rejected</h3>
                      <p className="font-body text-xs text-red-700 leading-relaxed max-w-md mx-auto">
                        This payment verification request was rejected. Please contact the administrator or place a new enquiry on WhatsApp.
                      </p>
                    </div>
                  )}

                  {order.status === 'fraud' && (
                    <div className="bg-rose-50 border border-rose-200 p-5 text-center">
                      <AlertTriangle className="text-rose-600 mx-auto mb-3" size={32} />
                      <h3 className="font-heading text-lg text-rose-800 mb-1">Flagged as Fraudulent</h3>
                      <p className="font-body text-xs text-rose-700 leading-relaxed max-w-md mx-auto">
                        This transaction has been flagged as suspicious by our administrator.
                      </p>
                    </div>
                  )}

                  {order.status === 'approved' && (
                    <div className="bg-green-50 border border-green-200 p-5 text-center">
                      <CheckCircle className="text-green-600 mx-auto mb-3" size={32} />
                      <h3 className="font-heading text-lg text-green-800 mb-1">Payment Verified & Confirmed!</h3>
                      <p className="font-body text-xs text-green-700 leading-relaxed max-w-md mx-auto mb-3">
                        Your payment has been successfully verified.
                      </p>
                      {order.confirmed_order_number && (
                        <div className="inline-block bg-green-100 border border-green-200 px-4 py-2 text-xs font-semibold text-green-800 font-body">
                          Confirmed Order ID: #{order.confirmed_order_number}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Tracking */}
              {!isTemp && order.tracking_number && (
                <div className="bg-white border border-nude-200 p-5">
                  <p className="font-body text-[10px] tracking-widest uppercase text-daisy-500 mb-1">Tracking Number</p>
                  <p className="font-body text-sm font-medium text-daisy-900">{order.tracking_number}</p>
                </div>
              )}

              {/* Order Summary */}
              <div className="bg-white border border-nude-200 p-5">
                <h2 className="font-heading text-lg text-daisy-800 mb-4">Order Summary</h2>
                <div className="space-y-3 mb-4">
                  {((order.order_items || order.items) || []).map((item: any, idx: number) => {
                    const price = item.price;
                    const quantity = item.quantity;
                    const total = item.total || (price * quantity);
                    return (
                      <div key={item.id || idx} className="flex justify-between font-body text-sm">
                        <span className="text-daisy-700">{item.product_name || item.name} × {quantity}</span>
                        <span className="text-daisy-900">₹{total?.toLocaleString('en-IN')}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="border-t border-nude-200 pt-3 flex justify-between font-heading text-lg text-daisy-900">
                  <span>Total</span><span>₹{order.total?.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Address */}
              {addr && (
                <div className="bg-white border border-nude-200 p-5">
                  <h2 className="font-heading text-lg text-daisy-800 mb-3">Shipping Address</h2>
                  <div className="font-body text-sm text-daisy-700 space-y-0.5">
                    <p className="font-medium">{addr.full_name || addr.fullName}</p>
                    <p>{addr.phone}</p>
                    <p>{addr.address_line1 || addr.addressLine1}</p>
                    {(addr.address_line2 || addr.addressLine2) && <p>{addr.address_line2 || addr.addressLine2}</p>}
                    <p>{addr.city || addr.city}, {addr.state || addr.state} – {addr.pincode || addr.pincode}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer/><MobileNav/>
    </>
  );
}
