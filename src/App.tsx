/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  ShoppingCart,
  Search,
  Package,
  MapPin,
  Phone,
  User,
  LogOut,
  Plus,
  Minus,
  Trash2,
  CheckCircle,
  Clock,
  AlertCircle,
  Truck,
  Store,
  ShieldCheck,
  TrendingUp,
  Settings,
  ChevronRight,
  ArrowLeft,
  X,
  Check,
  Filter,
  Layers,
  DollarSign,
  FileText,
  Bell,
  Menu,
  Lock,
  Smartphone,
  CheckSquare,
  HelpCircle,
  Heart,
  Star,
  Sparkles,
  Home,
  Tag,
  Share2,
  Download,
  RotateCcw,
  MessageSquare,
  Info,
  BookOpen
} from 'lucide-react';

export default function App() {
  const [db, setDb] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(() => {
    try {
      const saved = localStorage.getItem('daily_needs_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Navigation & Tabs
  const [activeTab, setActiveTab] = useState<'home' | 'categories' | 'search' | 'orders' | 'profile'>('home');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<any>(null);

  // Cart & Wishlist with localStorage persistence
  const [cart, setCart] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('daily_needs_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [savedCart, setSavedCart] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('daily_needs_saved_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('daily_needs_wishlist');
      return saved ? JSON.parse(saved) : ['prod-1', 'prod-4'];
    } catch {
      return ['prod-1', 'prod-4'];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('daily_needs_cart', JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('daily_needs_saved_cart', JSON.stringify(savedCart));
    } catch {}
  }, [savedCart]);

  useEffect(() => {
    try {
      localStorage.setItem('daily_needs_wishlist', JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('daily_needs_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('daily_needs_user');
      }
    } catch {}
  }, [currentUser]);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponCodeInput, setCouponCodeInput] = useState('');

  // Checkout modal
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Orders & Support Modals
  const [orderTab, setOrderTab] = useState<'all' | 'active' | 'delivered' | 'cancelled' | 'saved'>('all');
  const [supportModal, setSupportModal] = useState(false);
  const [supportForm, setSupportForm] = useState({ subject: 'Order delivery delay or inquiry', message: '' });

  // Auth Modal
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regForm, setRegForm] = useState({ name: '', email: '', phone: '', password: '', address: '' });
  const [authError, setAuthError] = useState('');

  // Notifications drawer
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  // Toast
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const fetchBootstrap = async () => {
    try {
      const res = await fetch('/api/bootstrap');
      const data = await res.json();
      setDb(data);
      if (!currentUser && data.users.length > 0) {
        // Default demo customer if none set
        setCurrentUser(data.users.find((u: any) => u.role === 'customer') || data.users[0]);
      }
      setLoading(false);
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBootstrap();
    const interval = setInterval(fetchBootstrap, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      setCurrentUser(data.user);
      setIsAuthModalOpen(false);
      showToast(`Welcome back, ${data.user.name}!`);
    } catch (e: any) {
      setAuthError(e.message);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      setCurrentUser(data.user);
      setIsAuthModalOpen(false);
      showToast('Registration successful! Welcome to Daily Needs.');
    } catch (e: any) {
      setAuthError(e.message);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('daily_needs_user');
    setIsAuthModalOpen(true);
    showToast('Logged out successfully');
  };

  // Cart operations
  const addToCart = (product: any) => {
    if (product.stock <= 0) {
      showToast('Product is currently out of stock.');
      return;
    }
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          showToast(`Only ${product.stock} units available in stock.`);
          return prev;
        }
        return prev.map(item => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, {
        productId: product.id,
        name: product.name,
        brand: product.brand,
        price: product.price,
        mrp: product.mrp,
        unit: product.unit,
        image: product.image,
        quantity: 1
      }];
    });
    showToast(`Added ${product.name} to cart`);
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.productId === productId) {
        const q = item.quantity + delta;
        return q > 0 ? { ...item, quantity: q } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const toggleWishlist = async (productId: string) => {
    try {
      const res = await fetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId })
      });
      const data = await res.json();
      setWishlist(data.wishlist);
      showToast(wishlist.includes(productId) ? 'Removed from wishlist' : 'Added to wishlist');
    } catch (e) {
      showToast('Failed to update wishlist');
    }
  };

  const saveForLater = (item: any) => {
    setCart(prev => prev.filter(i => i.productId !== item.productId));
    setSavedCart(prev => [...prev, item]);
    showToast('Moved item to Saved for Later');
  };

  const moveToCartFromSaved = (item: any) => {
    setSavedCart(prev => prev.filter(i => i.productId !== item.productId));
    setCart(prev => [...prev, item]);
    showToast('Moved item back to cart');
  };

  const cartSubtotal = cart.reduce((s, i) => s + (i.price * i.quantity), 0);
  const cartDiscount = cart.reduce((s, i) => s + ((i.mrp - i.price) * i.quantity), 0);
  const couponDiscountVal = appliedCoupon ? (appliedCoupon.discountType === 'flat' ? appliedCoupon.discountValue : Math.round(cartSubtotal * appliedCoupon.discountValue / 100)) : 0;
  const deliveryCharges = cartSubtotal === 0 ? 0 : (cartSubtotal >= (db?.storeSettings?.freeDeliveryThreshold || 499) ? 0 : (db?.storeSettings?.deliveryCharges || 25));
  const finalPayable = Math.max(0, cartSubtotal - couponDiscountVal + deliveryCharges);

  const handlePlaceOrder = async () => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    const defaultAddr = db?.addresses?.find((a: any) => a.isDefault)?.houseNo || currentUser.address || 'Mumbai';

    try {
      const payload = {
        customerId: currentUser.id,
        customerName: currentUser.name,
        customerPhone: currentUser.phone || '9988776655',
        deliveryAddress: defaultAddr,
        items: cart,
        subtotal: cartSubtotal,
        discount: cartDiscount,
        couponDiscount: couponDiscountVal,
        couponCode: appliedCoupon?.code || null,
        deliveryCharges,
        totalAmount: finalPayable,
        paymentMethod: 'Cash on Delivery'
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Order placement failed');

      setCart([]);
      setIsCheckoutOpen(false);
      setIsCartOpen(false);
      setActiveTab('orders');
      fetchBootstrap();
      showToast(`Order #${data.order.id} placed successfully!`);
    } catch (e: any) {
      showToast(e.message);
    }
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...supportForm, customerId: currentUser?.id, customerName: currentUser?.name })
      });
      if (!res.ok) throw new Error('Failed to submit support ticket');
      showToast('Support ticket submitted successfully. Our team will contact you shortly.');
      setSupportModal(false);
      setSupportForm({ subject: 'Order query', message: '' });
    } catch (e: any) {
      showToast(e.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-emerald-50 flex flex-col items-center justify-center text-emerald-800">
        <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <h1 className="text-2xl font-bold">DAILY NEEDS V1.0</h1>
        <p className="text-sm text-emerald-600 mt-2">Loading customer shopping platform...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans pb-24 md:pb-12">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-900 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center space-x-3 border border-emerald-700 animate-bounce">
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="font-medium text-sm">{toast}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="bg-emerald-700 text-white shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div onClick={() => { setSelectedProduct(null); setSelectedOrderDetails(null); setActiveTab('home'); }} className="w-10 h-10 bg-white text-emerald-700 rounded-xl flex items-center justify-center font-black text-xl shadow cursor-pointer">
              DN
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight cursor-pointer" onClick={() => { setSelectedProduct(null); setSelectedOrderDetails(null); setActiveTab('home'); }}>DAILY NEEDS</h1>
              <div className="flex items-center space-x-1 text-xs text-emerald-200">
                <MapPin className="w-3.5 h-3.5 text-emerald-300" />
                <span className="truncate max-w-[200px] sm:max-w-xs">{currentUser?.address || 'Set delivery location'}</span>
              </div>
            </div>
          </div>

          {/* Search bar in header for desktop */}
          <div className="hidden md:flex flex-1 max-w-md relative">
            <Search className="absolute left-4 top-3 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search for atta, dal, fruits, milk, snacks..."
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                setSelectedProduct(null);
                setSelectedOrderDetails(null);
                setActiveTab('search');
              }}
              className="w-full pl-11 pr-4 py-2 bg-white text-gray-900 rounded-2xl text-sm focus:outline-hidden shadow-xs"
            />
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsNotifOpen(true)}
              className="p-2.5 bg-emerald-800 hover:bg-emerald-600 rounded-xl relative transition"
            >
              <Bell className="w-5 h-5" />
              {db?.notifications?.filter((n: any) => !n.read).length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {db.notifications.filter((n: any) => !n.read).length}
                </span>
              )}
            </button>

            <button
              onClick={() => setIsCartOpen(true)}
              className="bg-white text-emerald-900 px-4 py-2 rounded-xl font-black shadow flex items-center space-x-2 hover:bg-emerald-50 transition"
            >
              <ShoppingCart className="w-5 h-5 text-emerald-600" />
              <span className="text-sm">{cart.reduce((s, i) => s + i.quantity, 0)} items</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {selectedProduct ? (
          <ProductDetailView
            product={selectedProduct}
            db={db}
            addToCart={addToCart}
            toggleWishlist={toggleWishlist}
            wishlist={wishlist}
            setSelectedProduct={setSelectedProduct}
            showToast={showToast}
            currentUser={currentUser}
            setIsAuthModalOpen={setIsAuthModalOpen}
          />
        ) : selectedOrderDetails ? (
          <OrderDetailsView
            order={selectedOrderDetails}
            setSelectedOrderDetails={setSelectedOrderDetails}
            showToast={showToast}
            fetchBootstrap={fetchBootstrap}
          />
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeView
                db={db}
                addToCart={addToCart}
                toggleWishlist={toggleWishlist}
                wishlist={wishlist}
                setSelectedProduct={setSelectedProduct}
                setActiveTab={setActiveTab}
                setSelectedCategory={setSelectedCategory}
              />
            )}

            {activeTab === 'categories' && (
              <CategoriesView
                db={db}
                setActiveTab={setActiveTab}
                setSelectedCategory={setSelectedCategory}
              />
            )}

            {activeTab === 'search' && (
              <SearchView
                db={db}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                addToCart={addToCart}
                toggleWishlist={toggleWishlist}
                wishlist={wishlist}
                setSelectedProduct={setSelectedProduct}
              />
            )}

            {activeTab === 'orders' && (
              <OrdersView
                db={db}
                currentUser={currentUser}
                orderTab={orderTab}
                setOrderTab={setOrderTab}
                setSelectedOrderDetails={setSelectedOrderDetails}
                savedCart={savedCart}
                moveToCartFromSaved={moveToCartFromSaved}
                fetchBootstrap={fetchBootstrap}
                showToast={showToast}
                setSupportModal={setSupportModal}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileView
                db={db}
                currentUser={currentUser}
                setCurrentUser={setCurrentUser}
                logout={logout}
                setIsAuthModalOpen={setIsAuthModalOpen}
                showToast={showToast}
                fetchBootstrap={fetchBootstrap}
                setSupportModal={setSupportModal}
              />
            )}
          </>
        )}
      </main>

      {/* Cart Drawer Modal */}
      {isCartOpen && (
        <CartDrawer
          cart={cart}
          savedCart={savedCart}
          updateCartQty={updateCartQty}
          saveForLater={saveForLater}
          moveToCartFromSaved={moveToCartFromSaved}
          setIsCartOpen={setIsCartOpen}
          setIsCheckoutOpen={setIsCheckoutOpen}
          cartSubtotal={cartSubtotal}
          cartDiscount={cartDiscount}
          deliveryCharges={deliveryCharges}
          finalPayable={finalPayable}
          appliedCoupon={appliedCoupon}
          setAppliedCoupon={setAppliedCoupon}
          couponCodeInput={couponCodeInput}
          setCouponCodeInput={setCouponCodeInput}
          db={db}
          showToast={showToast}
        />
      )}

      {/* Checkout Modal */}
      {isCheckoutOpen && (
        <CheckoutModal
          db={db}
          currentUser={currentUser}
          cart={cart}
          cartSubtotal={cartSubtotal}
          deliveryCharges={deliveryCharges}
          couponDiscountVal={couponDiscountVal}
          finalPayable={finalPayable}
          setIsCheckoutOpen={setIsCheckoutOpen}
          handlePlaceOrder={handlePlaceOrder}
          fetchBootstrap={fetchBootstrap}
          showToast={showToast}
        />
      )}

      {/* Support Ticket Modal */}
      {supportModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative space-y-4">
            <button onClick={() => setSupportModal(false)} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-gray-900">Customer Support & Help</h3>
            <p className="text-xs text-gray-500">Have questions about your order or delivery? Send us a message.</p>
            <form onSubmit={handleSupportSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={supportForm.subject}
                  onChange={e => setSupportForm({ ...supportForm, subject: e.target.value })}
                  className="w-full p-3 rounded-xl border border-gray-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Message / Complaint</label>
                <textarea
                  rows={4}
                  required
                  value={supportForm.message}
                  onChange={e => setSupportForm({ ...supportForm, message: e.target.value })}
                  className="w-full p-3 rounded-xl border border-gray-300"
                  placeholder="Describe your issue regarding products, delivery or payment..."
                />
              </div>
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow transition text-sm">
                Submit Support Ticket
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Notifications Drawer */}
      {isNotifOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-sm h-full p-6 shadow-2xl overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-lg text-gray-900">Notifications</h3>
              <button onClick={() => setIsNotifOpen(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            {db?.notifications?.length === 0 ? (
              <p className="text-xs text-gray-500 text-center py-8">No notifications yet.</p>
            ) : (
              db.notifications.map((n: any) => (
                <div key={n.id} className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-100 space-y-1">
                  <h4 className="font-bold text-xs text-emerald-900">{n.title}</h4>
                  <p className="text-xs text-gray-600">{n.message}</p>
                  <p className="text-[10px] text-gray-400">{new Date(n.timestamp).toLocaleTimeString()}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Auth Modal */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl relative">
            <button onClick={() => setIsAuthModalOpen(false)} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
            <div className="text-center mb-6">
              <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl mx-auto flex items-center justify-center text-2xl font-black mb-2 shadow">
                DN
              </div>
              <h3 className="text-xl font-bold text-gray-900">
                {isRegistering ? 'Create Daily Needs Account' : 'Sign In to Daily Needs'}
              </h3>
            </div>

            {authError && (
              <div className="mb-4 bg-red-50 text-red-700 p-3 rounded-xl text-xs border border-red-200">
                {authError}
              </div>
            )}

            {isRegistering ? (
              <form onSubmit={handleRegister} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={regForm.name}
                    onChange={e => setRegForm({ ...regForm, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm"
                    placeholder="Rahul Sharma"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={regForm.email}
                    onChange={e => setRegForm({ ...regForm, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm"
                    placeholder="rahul@gmail.com"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Mobile Number</label>
                  <input
                    type="text"
                    required
                    value={regForm.phone}
                    onChange={e => setRegForm({ ...regForm, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm"
                    placeholder="9988776655"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={regForm.password}
                    onChange={e => setRegForm({ ...regForm, password: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm"
                    placeholder="••••••••"
                  />
                </div>
                <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow transition text-sm">
                  Register Account
                </button>
                <p className="text-center text-gray-500">
                  Already have an account?{' '}
                  <button type="button" onClick={() => setIsRegistering(false)} className="text-emerald-600 font-bold hover:underline">
                    Sign In
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 text-sm"
                    placeholder="rahul@gmail.com"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 text-sm"
                    placeholder="••••••••"
                  />
                </div>
                <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow transition text-sm">
                  Sign In
                </button>
                <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100 text-[11px] text-emerald-800 space-y-1">
                  <p className="font-bold">Demo Customer Account:</p>
                  <p>• rahul@gmail.com (password123)</p>
                </div>
                <p className="text-center text-gray-500">
                  New to Daily Needs?{' '}
                  <button type="button" onClick={() => setIsRegistering(true)} className="text-emerald-600 font-bold hover:underline">
                    Create Account
                  </button>
                </p>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Fixed Bottom Navigation (Mobile First Quick Commerce UX) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 md:hidden grid grid-cols-5 py-2 px-1 shadow-2xl">
        {[
          { id: 'home', label: 'Home', icon: Home },
          { id: 'categories', label: 'Categories', icon: Layers },
          { id: 'search', label: 'Search', icon: Search },
          { id: 'orders', label: 'Orders', icon: Package },
          { id: 'profile', label: 'Profile', icon: User }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id && !selectedProduct && !selectedOrderDetails;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setSelectedProduct(null);
                setSelectedOrderDetails(null);
                setActiveTab(tab.id as any);
              }}
              className={`flex flex-col items-center justify-center py-1 transition ${
                isActive ? 'text-emerald-700 font-bold' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-[10px]">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

// ================= 1. HOME VIEW =================
function HomeView({ db, addToCart, toggleWishlist, wishlist, setSelectedProduct, setActiveTab, setSelectedCategory }: any) {
  const products = db?.products || [];
  const categories = db?.categories || [];

  const sponsored = products.filter((p: any) => p.isSponsored);
  const featured = products.filter((p: any) => p.isFeatured);
  const bestSellers = products.filter((p: any) => p.isBestSeller);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Promotional Banners */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          onClick={() => { setSelectedCategory('cat-2'); setActiveTab('search'); }}
          className="bg-gradient-to-r from-emerald-800 to-emerald-600 rounded-3xl p-6 md:p-8 text-white shadow-xl cursor-pointer hover:scale-[1.01] transition relative overflow-hidden flex flex-col justify-between"
        >
          <div className="space-y-2 z-10 max-w-xs">
            <span className="bg-emerald-500/50 text-emerald-100 text-xs font-bold px-3 py-1 rounded-full uppercase">
              ⚡ Super Delivery in 10 Mins
            </span>
            <h2 className="text-2xl md:text-3xl font-black">Fresh Farm Fruits & Vegetables</h2>
            <p className="text-xs text-emerald-100">Directly from wholesale mandis with zero middle-men.</p>
          </div>
          <div className="mt-4 z-10">
            <button className="bg-white text-emerald-900 px-5 py-2.5 rounded-xl font-black text-xs shadow hover:bg-emerald-50 transition">
              Shop Fresh Now →
            </button>
          </div>
        </div>

        <div
          onClick={() => { setSelectedCategory('cat-4'); setActiveTab('search'); }}
          className="bg-gradient-to-r from-amber-700 to-amber-600 rounded-3xl p-6 md:p-8 text-white shadow-xl cursor-pointer hover:scale-[1.01] transition relative overflow-hidden flex flex-col justify-between"
        >
          <div className="space-y-2 z-10 max-w-xs">
            <span className="bg-amber-500/50 text-amber-100 text-xs font-bold px-3 py-1 rounded-full uppercase">
              🥛 Morning Dairy Special
            </span>
            <h2 className="text-2xl md:text-3xl font-black">Milk, Paneer & Butter Combo</h2>
            <p className="text-xs text-amber-100">Get your daily dairy essentials delivered before 7 AM.</p>
          </div>
          <div className="mt-4 z-10">
            <button className="bg-white text-amber-900 px-5 py-2.5 rounded-xl font-black text-xs shadow hover:bg-amber-50 transition">
              Explore Dairy →
            </button>
          </div>
        </div>
      </div>

      {/* Shop by Category Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-gray-900">Shop By Category</h3>
          <button onClick={() => setActiveTab('categories')} className="text-xs font-bold text-emerald-700 hover:underline">
            See All (16) →
          </button>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
          {categories.slice(0, 16).map((cat: any) => (
            <div
              key={cat.id}
              onClick={() => { setSelectedCategory(cat.id); setActiveTab('search'); }}
              className="bg-white rounded-2xl p-3 border border-gray-200 shadow-xs hover:shadow-md transition text-center cursor-pointer flex flex-col items-center justify-center group"
            >
              <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-2xl flex items-center justify-center mb-2 group-hover:bg-emerald-600 group-hover:text-white transition shadow-xs">
                <Package className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-gray-800 line-clamp-1">{cat.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sponsored Products */}
      {sponsored.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <h3 className="text-base font-bold text-gray-900">Sponsored Products</h3>
            </div>
          </div>
          <ProductGrid products={sponsored} addToCart={addToCart} toggleWishlist={toggleWishlist} wishlist={wishlist} setSelectedProduct={setSelectedProduct} />
        </div>
      )}

      {/* Best Sellers */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            <h3 className="text-base font-bold text-gray-900">Best Sellers & Popular Items</h3>
          </div>
        </div>
        <ProductGrid products={bestSellers} addToCart={addToCart} toggleWishlist={toggleWishlist} wishlist={wishlist} setSelectedProduct={setSelectedProduct} />
      </div>

      {/* Featured Products */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-gray-900">Featured Daily Needs</h3>
        </div>
        <ProductGrid products={featured} addToCart={addToCart} toggleWishlist={toggleWishlist} wishlist={wishlist} setSelectedProduct={setSelectedProduct} />
      </div>
    </div>
  );
}

// ================= 2. CATEGORIES VIEW =================
function CategoriesView({ db, setActiveTab, setSelectedCategory }: any) {
  const categories = db?.categories || [];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <h3 className="text-xl font-bold text-gray-900">All Daily Needs Categories (16)</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {categories.map((cat: any) => (
          <div
            key={cat.id}
            onClick={() => { setSelectedCategory(cat.id); setActiveTab('search'); }}
            className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs hover:shadow-md transition cursor-pointer flex items-center space-x-4 group"
          >
            <div className="w-14 h-14 bg-emerald-50 text-emerald-700 rounded-2xl flex items-center justify-center shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition shadow">
              <Package className="w-7 h-7" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-gray-900">{cat.name}</h4>
              <p className="text-[11px] text-gray-500 line-clamp-2 mt-0.5">{cat.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ================= 3. SEARCH & DISCOVERY VIEW =================
function SearchView({ db, searchQuery, setSearchQuery, selectedCategory, setSelectedCategory, addToCart, toggleWishlist, wishlist, setSelectedProduct }: any) {
  const products = db?.products || [];
  const categories = db?.categories || [];

  const [sortBy, setSortBy] = useState<'popularity' | 'price_low' | 'price_high' | 'newest'>('popularity');
  const [maxPrice, setMaxPrice] = useState(1000);

  const filtered = products.filter((p: any) => {
    const matchesCat = selectedCategory === 'all' || p.categoryId === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPrice = p.price <= maxPrice;
    return matchesCat && matchesSearch && matchesPrice;
  }).sort((a: any, b: any) => {
    if (sortBy === 'price_low') return a.price - b.price;
    if (sortBy === 'price_high') return b.price - a.price;
    if (sortBy === 'popularity') return b.rating - a.rating;
    return 0;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Search Input & Filters Bar */}
      <div className="bg-white rounded-3xl p-4 border border-gray-200 shadow-xs space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search products by name, brand, category..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-2xl text-sm focus:outline-hidden border border-gray-200"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-100">
          <div className="flex items-center space-x-2 overflow-x-auto pb-1">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold shrink-0 ${selectedCategory === 'all' ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-700'}`}
            >
              All Categories
            </button>
            {categories.map((c: any) => (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold shrink-0 ${selectedCategory === c.id ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-700'}`}
              >
                {c.name}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-xs font-semibold text-gray-500">Sort:</span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-gray-700 focus:outline-hidden"
            >
              <option value="popularity">Popularity / Rating</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <div>
        <div className="mb-4">
          <h3 className="font-bold text-gray-900">Search Results ({filtered.length} items)</h3>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-gray-200 shadow-xs">
            <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h4 className="font-bold text-gray-800 text-lg">No products found</h4>
            <p className="text-xs text-gray-500 mt-1">Try clearing your filters or search term.</p>
          </div>
        ) : (
          <ProductGrid products={filtered} addToCart={addToCart} toggleWishlist={toggleWishlist} wishlist={wishlist} setSelectedProduct={setSelectedProduct} />
        )}
      </div>
    </div>
  );
}

// ================= PRODUCT GRID COMPONENT =================
function ProductGrid({ products, addToCart, toggleWishlist, wishlist, setSelectedProduct }: any) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {products.map((product: any) => {
        const isWishlisted = wishlist.includes(product.id);
        const isOutOfStock = product.stock <= 0;

        return (
          <div
            key={product.id}
            className="bg-white rounded-3xl p-4 border border-gray-200 shadow-xs hover:shadow-lg transition flex flex-col justify-between relative group"
          >
            {isOutOfStock && (
              <div className="absolute inset-0 bg-white/80 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-3xl">
                <span className="bg-red-100 text-red-700 text-xs font-extrabold px-3 py-1 rounded-full uppercase">
                  Out of Stock
                </span>
              </div>
            )}

            <button
              onClick={(e) => { e.stopPropagation(); toggleWishlist(product.id); }}
              className={`absolute top-6 right-6 z-20 p-2 rounded-full shadow transition ${
                isWishlisted ? 'bg-red-50 text-red-500' : 'bg-white/80 text-gray-400 hover:text-red-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>

            <div>
              <div
                onClick={() => setSelectedProduct(product)}
                className="cursor-pointer mb-3 relative overflow-hidden rounded-2xl aspect-square bg-gray-100"
              >
                <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                {product.discount > 0 && (
                  <span className="absolute top-2 left-2 bg-emerald-600 text-white text-[10px] font-black px-2 py-0.5 rounded-lg shadow">
                    {product.discount}% OFF
                  </span>
                )}
                <span className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                  {product.unit}
                </span>
              </div>

              <p className="text-[10px] font-bold text-gray-400 uppercase">{product.brand}</p>
              <h4
                onClick={() => setSelectedProduct(product)}
                className="font-bold text-xs text-gray-900 line-clamp-2 cursor-pointer hover:text-emerald-700 mb-1"
              >
                {product.name}
              </h4>
            </div>

            <div className="pt-2">
              <div className="flex items-baseline space-x-2 mb-3">
                <span className="text-sm font-black text-emerald-700">₹{product.price}</span>
                {product.mrp > product.price && (
                  <span className="text-[11px] text-gray-400 line-through">₹{product.mrp}</span>
                )}
              </div>

              <button
                disabled={isOutOfStock}
                onClick={() => addToCart(product)}
                className="w-full bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white font-bold text-xs py-2.5 rounded-xl transition border border-emerald-200 hover:border-transparent flex items-center justify-center space-x-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add to Cart</span>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ================= PRODUCT DETAIL VIEW =================
function ProductDetailView({ product, db, addToCart, toggleWishlist, wishlist, setSelectedProduct, showToast, currentUser, setIsAuthModalOpen }: any) {
  const isWishlisted = wishlist.includes(product.id);
  const similar = (db?.products || []).filter((p: any) => p.categoryId === product.categoryId && p.id !== product.id);

  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...reviewForm, productId: product.id, customerId: currentUser.id, customerName: currentUser.name })
      });
      if (!res.ok) throw new Error('Failed to submit review');
      showToast('Review submitted successfully!');
      setReviewForm({ rating: 5, comment: '' });
    } catch (e: any) {
      showToast(e.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300 max-w-4xl mx-auto">
      <button
        onClick={() => setSelectedProduct(null)}
        className="inline-flex items-center space-x-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-4 py-2 rounded-xl hover:bg-emerald-100 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Shopping</span>
      </button>

      <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-200 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="relative aspect-square rounded-3xl overflow-hidden bg-gray-100 border border-gray-100">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          <button
            onClick={() => toggleWishlist(product.id)}
            className={`absolute top-4 right-4 p-3 rounded-full shadow transition ${
              isWishlisted ? 'bg-red-50 text-red-500' : 'bg-white text-gray-400 hover:text-red-500'
            }`}
          >
            <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>

        <div className="space-y-6 flex flex-col justify-between">
          <div className="space-y-3">
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full uppercase">
              {product.brand}
            </span>
            <h2 className="text-2xl font-black text-gray-900">{product.name}</h2>
            <div className="flex items-center space-x-2 text-xs text-gray-500">
              <div className="flex items-center text-amber-500 font-bold bg-amber-50 px-2.5 py-1 rounded-lg">
                <Star className="w-3.5 h-3.5 fill-current mr-1" />
                <span>{product.rating}</span>
              </div>
              <span>({product.reviewsCount} verified reviews)</span>
            </div>

            <div className="flex items-baseline space-x-3 pt-2">
              <span className="text-2xl font-black text-emerald-700">₹{product.price}</span>
              {product.mrp > product.price && (
                <span className="text-sm text-gray-400 line-through">₹{product.mrp}</span>
              )}
              {product.discount > 0 && (
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                  {product.discount}% OFF
                </span>
              )}
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">{product.description}</p>

            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 text-xs space-y-1">
              <p className="font-bold text-gray-800">Product Specifications:</p>
              <p className="text-gray-600">{product.specifications}</p>
            </div>
          </div>

          <button
            onClick={() => addToCart(product)}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg transition flex items-center justify-center space-x-2 text-sm"
          >
            <ShoppingCart className="w-5 h-5" />
            <span>Add to Cart • ₹{product.price}</span>
          </button>
        </div>
      </div>

      {/* Verified Purchase Review Form */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-200 shadow-xs space-y-4">
        <h3 className="text-lg font-bold text-gray-900">Write a Review</h3>
        <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Rating (1 to 5 Stars)</label>
            <select
              value={reviewForm.rating}
              onChange={e => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
              className="w-full p-3 rounded-xl border border-gray-300 bg-white"
            >
              <option value="5">⭐⭐⭐⭐⭐ (5 - Excellent)</option>
              <option value="4">⭐⭐⭐⭐ (4 - Very Good)</option>
              <option value="3">⭐⭐⭐ (3 - Average)</option>
              <option value="2">⭐⭐ (2 - Poor)</option>
              <option value="1">⭐ (1 - Terrible)</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Your Review Comment</label>
            <textarea
              rows={3}
              required
              value={reviewForm.comment}
              onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })}
              className="w-full p-3 rounded-xl border border-gray-300"
              placeholder="How was the product freshness and quality?"
            />
          </div>
          <button
            type="submit"
            disabled={submittingReview}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl shadow transition text-xs"
          >
            Submit Review
          </button>
        </form>
      </div>

      {/* Similar Products */}
      {similar.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-900">Similar Products</h3>
          <ProductGrid products={similar} addToCart={addToCart} toggleWishlist={toggleWishlist} wishlist={wishlist} setSelectedProduct={setSelectedProduct} />
        </div>
      )}
    </div>
  );
}

// ================= 4. ORDERS & TRACKING VIEW =================
function OrdersView({ db, currentUser, orderTab, setOrderTab, setSelectedOrderDetails, savedCart, moveToCartFromSaved, fetchBootstrap, showToast, setSupportModal }: any) {
  const orders = (db?.orders || []).filter((o: any) => o.customerId === currentUser?.id);

  const filteredOrders = orders.filter((o: any) => {
    if (orderTab === 'active') return !['Delivered', 'Cancelled'].includes(o.orderStatus);
    if (orderTab === 'delivered') return o.orderStatus === 'Delivered';
    if (orderTab === 'cancelled') return o.orderStatus === 'Cancelled';
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex border-b border-gray-200 bg-white px-4 rounded-2xl shadow-xs overflow-x-auto">
        {[
          { id: 'all', label: `All Orders (${orders.length})` },
          { id: 'active', label: 'Active' },
          { id: 'delivered', label: 'Delivered' },
          { id: 'cancelled', label: 'Cancelled' },
          { id: 'saved', label: `Saved for Later (${savedCart.length})` }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setOrderTab(t.id as any)}
            className={`py-3 px-6 font-bold text-sm border-b-2 transition whitespace-nowrap ${
              orderTab === t.id ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {orderTab === 'saved' ? (
        <div className="space-y-4">
          {savedCart.length === 0 ? (
            <div className="bg-white rounded-3xl p-16 text-center border border-gray-200 shadow-xs">
              <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h4 className="font-bold text-gray-800 text-lg">No items saved for later</h4>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {savedCart.map((item: any) => (
                <div key={item.productId} className="bg-white rounded-3xl p-4 border border-gray-200 shadow-xs flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <img src={item.image} alt={item.name} className="w-14 h-14 rounded-2xl object-cover" />
                    <div>
                      <h4 className="font-bold text-xs text-gray-900 line-clamp-1">{item.name}</h4>
                      <p className="text-xs font-black text-emerald-700 mt-1">₹{item.price}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => moveToCartFromSaved(item)}
                    className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold shadow hover:bg-emerald-700 transition"
                  >
                    Move to Cart
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-3xl p-16 text-center border border-gray-200 shadow-xs">
              <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h4 className="font-bold text-gray-800 text-lg">No orders found</h4>
            </div>
          ) : (
            filteredOrders.map((order: any) => (
              <div
                key={order.id}
                onClick={() => setSelectedOrderDetails(order)}
                className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs hover:shadow-md transition cursor-pointer space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
                  <div>
                    <div className="flex items-center space-x-3">
                      <h4 className="font-black text-gray-900 text-base">Order #{order.id}</h4>
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                        order.orderStatus === 'Delivered' ? 'bg-emerald-100 text-emerald-800' :
                        order.orderStatus === 'Cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {order.orderStatus}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Placed on {new Date(order.createdAt).toLocaleString()}</p>
                  </div>

                  <div className="text-right">
                    <p className="text-base font-black text-emerald-700">₹{order.totalAmount}</p>
                    <p className="text-[11px] text-gray-500">{order.items.length} items • {order.paymentMethod}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600 line-clamp-1">
                    {order.items.map((i: any) => `${i.name} (${i.quantity})`).join(', ')}
                  </span>
                  <span className="font-bold text-emerald-700 flex items-center space-x-1 shrink-0">
                    <span>View Details & Timeline</span>
                    <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

// ================= ORDER DETAILS & TRACKING VIEW =================
function OrderDetailsView({ order, setSelectedOrderDetails, showToast, fetchBootstrap }: any) {
  const [cancelReasonInput, setCancelReasonInput] = useState('');
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [returnReason, setReturnReason] = useState('Damaged or leaking package');

  const handleCancelOrder = async () => {
    try {
      const res = await fetch(`/api/orders/${order.id}/cancel`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: cancelReasonInput || 'Cancelled by customer' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Cancellation failed');
      setSelectedOrderDetails(data.order);
      fetchBootstrap();
      setIsCancelModalOpen(false);
      showToast(`Order #${order.id} cancelled successfully.`);
    } catch (e: any) {
      showToast(e.message);
    }
  };

  const handleRequestReturn = async () => {
    try {
      const res = await fetch('/api/returns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: order.id, reason: returnReason })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Return request failed');
      fetchBootstrap();
      setIsReturnModalOpen(false);
      showToast('Return request submitted successfully.');
    } catch (e: any) {
      showToast(e.message);
    }
  };

  const downloadInvoice = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 max-w-3xl mx-auto">
      <button
        onClick={() => setSelectedOrderDetails(null)}
        className="inline-flex items-center space-x-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-4 py-2 rounded-xl hover:bg-emerald-100 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Orders</span>
      </button>

      <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-200 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-100">
          <div>
            <h3 className="text-xl font-black text-gray-900">Order #{order.id}</h3>
            <p className="text-xs text-gray-500 mt-0.5">Placed on {new Date(order.createdAt).toLocaleString()}</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={downloadInvoice}
              className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Invoice</span>
            </button>
          </div>
        </div>

        {/* Visual Timeline */}
        <div className="space-y-3">
          <h4 className="font-bold text-xs text-gray-700 uppercase tracking-wider">Order Status Timeline</h4>
          <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 flex items-center justify-between">
            <div>
              <p className="text-xs text-emerald-800 font-semibold">Current Status:</p>
              <p className="text-lg font-black text-emerald-900">{order.orderStatus}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-emerald-800 font-semibold">Delivery Verification PIN:</p>
              <p className="text-lg font-black text-emerald-900 tracking-widest">{order.deliveryPin}</p>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            {order.statusHistory?.map((h: any, idx: number) => (
              <div key={idx} className="flex items-start space-x-3 text-xs">
                <div className="w-3 h-3 rounded-full bg-emerald-600 mt-0.5 shrink-0"></div>
                <div className="flex-1 flex justify-between">
                  <div>
                    <p className="font-bold text-gray-900">{h.status}</p>
                    <p className="text-gray-500">{h.note}</p>
                  </div>
                  <span className="text-gray-400 text-[11px]">{new Date(h.timestamp).toLocaleTimeString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Items Summary */}
        <div className="space-y-3 pt-4 border-t border-gray-100">
          <h4 className="font-bold text-xs text-gray-700 uppercase tracking-wider">Ordered Items</h4>
          <div className="space-y-2">
            {order.items.map((item: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between text-xs bg-gray-50 p-3 rounded-2xl">
                <div className="flex items-center space-x-3">
                  <img src={item.image} alt={item.name} className="w-10 h-10 rounded-xl object-cover" />
                  <div>
                    <p className="font-bold text-gray-900">{item.name} ({item.unit})</p>
                    <p className="text-gray-500">Qty: {item.quantity}</p>
                  </div>
                </div>
                <span className="font-bold text-emerald-700">₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bill Summary */}
        <div className="bg-gray-50 p-4 rounded-2xl space-y-2 text-xs border border-gray-200">
          <div className="flex justify-between text-gray-600">
            <span>Items Subtotal</span>
            <span>₹{order.subtotal}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-emerald-600">
              <span>Item Discounts</span>
              <span>-₹{order.discount}</span>
            </div>
          )}
          {order.couponDiscount > 0 && (
            <div className="flex justify-between text-emerald-600">
              <span>Coupon Discount ({order.couponCode})</span>
              <span>-₹{order.couponDiscount}</span>
            </div>
          )}
          <div className="flex justify-between text-gray-600">
            <span>Delivery Charges</span>
            <span>₹{order.deliveryCharges}</span>
          </div>
          <div className="flex justify-between text-base font-black text-gray-900 pt-2 border-t border-gray-200">
            <span>Final Amount ({order.paymentMethod})</span>
            <span className="text-emerald-700">₹{order.totalAmount}</span>
          </div>
        </div>

        {/* Action Buttons: Cancel or Return */}
        <div className="flex flex-wrap gap-3 pt-2">
          {['Confirmed', 'Pending'].includes(order.orderStatus) && (
            <button
              onClick={() => setIsCancelModalOpen(true)}
              className="bg-red-50 hover:bg-red-100 text-red-700 px-6 py-3 rounded-xl font-bold text-xs transition border border-red-200"
            >
              Request Cancellation
            </button>
          )}

          {order.orderStatus === 'Delivered' && (
            <button
              onClick={() => setIsReturnModalOpen(true)}
              className="bg-amber-50 hover:bg-amber-100 text-amber-800 px-6 py-3 rounded-xl font-bold text-xs transition border border-amber-200"
            >
              Request Return / Refund
            </button>
          )}
        </div>
      </div>

      {/* Cancel Order Modal */}
      {isCancelModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-lg text-gray-900">Cancel Order #{order.id}</h3>
            <p className="text-xs text-gray-500">Please provide a reason for cancelling this order:</p>
            <textarea
              rows={3}
              value={cancelReasonInput}
              onChange={e => setCancelReasonInput(e.target.value)}
              className="w-full p-3 rounded-xl border border-gray-300 text-xs focus:outline-hidden"
              placeholder="Ordered by mistake or changed mind..."
            />
            <div className="flex space-x-3">
              <button onClick={() => setIsCancelModalOpen(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2.5 rounded-xl text-xs">
                Close
              </button>
              <button onClick={handleCancelOrder} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-xs shadow">
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Return Modal */}
      {isReturnModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-lg text-gray-900">Request Return for Order #{order.id}</h3>
            <p className="text-xs text-gray-500">Select reason for return:</p>
            <select
              value={returnReason}
              onChange={e => setReturnReason(e.target.value)}
              className="w-full p-3 rounded-xl border border-gray-300 text-xs bg-white"
            >
              <option value="Damaged or leaking item">Damaged or leaking item</option>
              <option value="Expired or poor quality">Expired or poor quality</option>
              <option value="Wrong item delivered">Wrong item delivered</option>
            </select>
            <div className="flex space-x-3">
              <button onClick={() => setIsReturnModalOpen(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2.5 rounded-xl text-xs">
                Close
              </button>
              <button onClick={handleRequestReturn} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs shadow">
                Submit Return
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ================= 5. PROFILE & SETTINGS VIEW =================
function ProfileView({ db, currentUser, setCurrentUser, logout, setIsAuthModalOpen, showToast, fetchBootstrap, setSupportModal }: any) {
  const [profileForm, setProfileForm] = useState(currentUser || {});
  const addresses = (db?.addresses || []).filter((a: any) => a.customerId === currentUser?.id);
  const [isAddrModalOpen, setIsAddrModalOpen] = useState(false);
  const [newAddr, setNewAddr] = useState({ type: 'Home', name: currentUser?.name || '', phone: currentUser?.phone || '', houseNo: '', landmark: '', city: 'Mumbai', state: 'Maharashtra', pincode: '', instructions: '' });

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/users/${currentUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error('Failed to update profile');
      setCurrentUser(data.user);
      fetchBootstrap();
      showToast('Profile updated successfully');
    } catch (e: any) {
      showToast(e.message);
    }
  };

  const addAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newAddr, customerId: currentUser.id, isDefault: addresses.length === 0 })
      });
      if (!res.ok) throw new Error('Failed to add address');
      fetchBootstrap();
      setIsAddrModalOpen(false);
      showToast('Delivery address added successfully');
    } catch (e: any) {
      showToast(e.message);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300 max-w-2xl mx-auto">
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-200 shadow-xs space-y-6">
        <div className="flex items-center space-x-4 border-b border-gray-100 pb-6">
          <img src={currentUser?.profilePhoto} alt={currentUser?.name} className="w-16 h-16 rounded-2xl object-cover" />
          <div>
            <h3 className="text-xl font-bold text-gray-900">{currentUser?.name}</h3>
            <p className="text-xs text-gray-500">{currentUser?.email} • {currentUser?.phone}</p>
            <span className="inline-block mt-2 bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
              Verified Customer
            </span>
          </div>
        </div>

        {/* Edit Profile Form */}
        <form onSubmit={saveProfile} className="space-y-4 text-xs">
          <h4 className="font-bold text-gray-900 text-sm">Personal Details</h4>
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Full Name</label>
            <input
              type="text"
              value={profileForm.name || ''}
              onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm"
            />
          </div>
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Mobile Number</label>
            <input
              type="text"
              value={profileForm.phone || ''}
              onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm"
            />
          </div>
          <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl shadow transition">
            Save Changes
          </button>
        </form>

        {/* Saved Addresses Section */}
        <div className="pt-6 border-t border-gray-100 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-gray-900 text-sm">Saved Delivery Addresses ({addresses.length})</h4>
            <button
              onClick={() => setIsAddrModalOpen(true)}
              className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold px-4 py-2 rounded-xl text-xs transition"
            >
              + Add New Address
            </button>
          </div>

          <div className="space-y-3">
            {addresses.map((addr: any) => (
              <div key={addr.id} className="bg-gray-50 p-4 rounded-2xl border border-gray-200 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900">{addr.type} ({addr.name})</span>
                  {addr.isDefault && <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-md">Default</span>}
                </div>
                <p className="text-gray-600">{addr.houseNo}, {addr.landmark}, {addr.city}, {addr.state} - {addr.pincode}</p>
                <p className="text-gray-500">Phone: {addr.phone}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Customer Support & Policies */}
        <div className="pt-6 border-t border-gray-100 flex flex-wrap gap-3">
          <button
            onClick={() => setSupportModal(true)}
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold px-6 py-2.5 rounded-xl text-xs transition border border-emerald-200"
          >
            Customer Support & FAQs
          </button>
          <button onClick={logout} className="bg-red-50 hover:bg-red-100 text-red-700 font-bold px-6 py-2.5 rounded-xl text-xs transition border border-red-200">
            Log Out
          </button>
        </div>
      </div>

      {/* Add Address Modal */}
      {isAddrModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative space-y-4">
            <h3 className="font-bold text-lg text-gray-900">Add Delivery Address</h3>
            <form onSubmit={addAddress} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Type</label>
                  <select
                    value={newAddr.type}
                    onChange={e => setNewAddr({ ...newAddr, type: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white"
                  >
                    <option value="Home">Home</option>
                    <option value="Work">Work</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Receiver Name</label>
                  <input
                    type="text"
                    required
                    value={newAddr.name}
                    onChange={e => setNewAddr({ ...newAddr, name: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-gray-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">House / Flat / Apartment No.</label>
                <input
                  type="text"
                  required
                  value={newAddr.houseNo}
                  onChange={e => setNewAddr({ ...newAddr, houseNo: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Landmark / Area</label>
                <input
                  type="text"
                  required
                  value={newAddr.landmark}
                  onChange={e => setNewAddr({ ...newAddr, landmark: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={newAddr.city}
                    onChange={e => setNewAddr({ ...newAddr, city: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={newAddr.state}
                    onChange={e => setNewAddr({ ...newAddr, state: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">PIN Code</label>
                  <input
                    type="text"
                    required
                    value={newAddr.pincode}
                    onChange={e => setNewAddr({ ...newAddr, pincode: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-gray-300"
                  />
                </div>
              </div>

              <div className="flex space-x-3 pt-2">
                <button type="button" onClick={() => setIsAddrModalOpen(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2.5 rounded-xl">
                  Cancel
                </button>
                <button type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl shadow">
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ================= 6. CART DRAWER COMPONENT =================
function CartDrawer({ cart, savedCart, updateCartQty, saveForLater, moveToCartFromSaved, setIsCartOpen, setIsCheckoutOpen, cartSubtotal, cartDiscount, deliveryCharges, finalPayable, appliedCoupon, setAppliedCoupon, couponCodeInput, setCouponCodeInput, db, showToast }: any) {
  const coupons = db?.coupons || [];

  const applyCouponCode = (coupon: any) => {
    if (cartSubtotal < coupon.minOrder) {
      showToast(`Minimum order of ₹${coupon.minOrder} required for ${coupon.code}`);
      return;
    }
    setAppliedCoupon(coupon);
    showToast(`Coupon ${coupon.code} applied successfully!`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end">
      <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
        <div className="p-6 bg-emerald-700 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ShoppingCart className="w-5 h-5" />
            <h3 className="font-bold text-lg">Your Shopping Cart</h3>
          </div>
          <button onClick={() => setIsCartOpen(false)} className="p-1 hover:bg-emerald-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="font-bold text-gray-800">Your cart is empty</p>
              <p className="text-xs text-gray-500 mt-1">Add items to proceed to checkout.</p>
            </div>
          ) : (
            cart.map((item: any) => (
              <div key={item.productId} className="flex flex-col bg-gray-50 p-3 rounded-2xl border border-gray-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <img src={item.image} alt={item.name} className="w-12 h-12 rounded-xl object-cover" />
                    <div>
                      <h4 className="font-bold text-xs text-gray-900 line-clamp-1">{item.name}</h4>
                      <p className="text-[11px] text-emerald-700 font-bold">₹{item.price}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button onClick={() => updateCartQty(item.productId, -1)} className="p-1 bg-white border border-gray-300 rounded-lg">
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                    <button onClick={() => updateCartQty(item.productId, 1)} className="p-1 bg-white border border-gray-300 rounded-lg">
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-2 border-t border-gray-200 text-[11px]">
                  <button onClick={() => saveForLater(item)} className="text-emerald-700 font-semibold hover:underline">
                    Save for Later
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 bg-gray-50 border-t border-gray-200 space-y-4">
            {/* Coupons section */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-gray-700">Available Coupons:</p>
              <div className="flex space-x-2 overflow-x-auto pb-1">
                {coupons.map((c: any) => (
                  <button
                    key={c.code}
                    onClick={() => applyCouponCode(c)}
                    className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1.5 rounded-xl text-[10px] font-bold shrink-0 hover:bg-emerald-100 transition"
                  >
                    {c.code} ({c.description})
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-gray-600">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-semibold">₹{cartSubtotal}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Coupon ({appliedCoupon.code})</span>
                  <span>-₹{appliedCoupon.discountType === 'flat' ? appliedCoupon.discountValue : Math.round(cartSubtotal * appliedCoupon.discountValue / 100)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery Charges</span>
                <span className="font-semibold">₹{deliveryCharges}</span>
              </div>
              <div className="flex justify-between text-base font-black text-gray-900 pt-2 border-t border-gray-200">
                <span>Final Payable (COD)</span>
                <span className="text-emerald-700">₹{finalPayable}</span>
              </div>
            </div>

            <button
              onClick={() => { setIsCartOpen(false); setIsCheckoutOpen(true); }}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl shadow-lg transition text-sm"
            >
              Proceed to Checkout • ₹{finalPayable}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ================= 7. CHECKOUT MODAL =================
function CheckoutModal({ db, currentUser, cart, cartSubtotal, deliveryCharges, couponDiscountVal, finalPayable, setIsCheckoutOpen, handlePlaceOrder, fetchBootstrap, showToast }: any) {
  const addresses = (db?.addresses || []).filter((a: any) => a.customerId === currentUser?.id);
  const [selectedAddrId, setSelectedAddrId] = useState(addresses[0]?.id || '');

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl relative space-y-6 max-h-[90vh] overflow-y-auto">
        <button onClick={() => setIsCheckoutOpen(false)} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600">
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-gray-900">Checkout & Cash on Delivery</h3>

        <div className="space-y-4 text-xs">
          <div>
            <h4 className="font-bold text-gray-800 mb-2">1. Select Delivery Address</h4>
            <div className="space-y-2">
              {addresses.map((addr: any) => (
                <div
                  key={addr.id}
                  onClick={() => setSelectedAddrId(addr.id)}
                  className={`p-3 rounded-2xl border cursor-pointer transition ${
                    selectedAddrId === addr.id ? 'border-emerald-600 bg-emerald-50/50' : 'border-gray-200 bg-white'
                  }`}
                >
                  <p className="font-bold text-gray-900">{addr.type} ({addr.name})</p>
                  <p className="text-gray-600 mt-0.5">{addr.houseNo}, {addr.landmark}, {addr.city} - {addr.pincode}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-2xl space-y-2 border border-gray-200">
            <h4 className="font-bold text-gray-800">2. Price Breakdown</h4>
            <div className="flex justify-between text-gray-600">
              <span>Items Subtotal</span>
              <span>₹{cartSubtotal}</span>
            </div>
            {couponDiscountVal > 0 && (
              <div className="flex justify-between text-emerald-600 font-bold">
                <span>Coupon Discount</span>
                <span>-₹{couponDiscountVal}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-600">
              <span>Delivery Charges</span>
              <span>₹{deliveryCharges}</span>
            </div>
            <div className="flex justify-between text-sm font-black text-gray-900 pt-2 border-t border-gray-200">
              <span>Final Payable (Cash on Delivery)</span>
              <span className="text-emerald-700">₹{finalPayable}</span>
            </div>
          </div>
        </div>

        <button
          onClick={handlePlaceOrder}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl shadow-lg transition text-sm"
        >
          Confirm Order & Pay on Delivery • ₹{finalPayable}
        </button>
      </div>
    </div>
  );
}
