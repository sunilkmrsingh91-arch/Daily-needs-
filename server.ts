import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = path.join(__dirname, 'data.json');

const defaultData = {
  storeSettings: {
    companyName: 'DAILY NEEDS',
    storeName: 'Daily Needs Express Hub - Central',
    storePhone: '+91 98200 12345',
    storeAddress: 'Shop 14, Palm Grove Complex, Lokhandwala, Mumbai 400053',
    deliveryCharges: 25,
    freeDeliveryThreshold: 499,
    minOrderAmount: 149,
    businessHours: '06:00 AM - 11:00 PM',
  },
  categories: [
    { id: 'cat-1', name: 'Grocery', icon: 'Wheat', description: 'Atta, rice, dal, oils & masalas' },
    { id: 'cat-2', name: 'Fruits', icon: 'Apple', description: 'Fresh seasonal & imported fruits' },
    { id: 'cat-3', name: 'Vegetables', icon: 'Carrot', description: 'Fresh farm vegetables delivered daily' },
    { id: 'cat-4', name: 'Dairy', icon: 'Milk', description: 'Milk, curd, paneer, butter & cheese' },
    { id: 'cat-5', name: 'Bakery', icon: 'Croissant', description: 'Bread, rusks, cakes & pastries' },
    { id: 'cat-6', name: 'Snacks', icon: 'Cookie', description: 'Chips, biscuits & cookies' },
    { id: 'cat-7', name: 'Namkeen', icon: 'Flame', description: 'Bhujia, mixture, sev & traditional namkeen' },
    { id: 'cat-8', name: 'Chocolates', icon: 'Candy', description: 'Chocolates, candies & sweet treats' },
    { id: 'cat-9', name: 'Cold Drinks', icon: 'CupSoda', description: 'Sodas, juices, energy drinks & iced tea' },
    { id: 'cat-10', name: 'Beverages', icon: 'Coffee', description: 'Tea, coffee, health drinks' },
    { id: 'cat-11', name: 'Personal Care', icon: 'Sparkles', description: 'Soaps, shampoos, skincare & oral care' },
    { id: 'cat-12', name: 'Household Items', icon: 'Home', description: 'Foil papers, garbage bags & scrubbers' },
    { id: 'cat-13', name: 'Cleaning Products', icon: 'SprayCan', description: 'Detergents, floor cleaners & dish wash' },
    { id: 'cat-14', name: 'Baby Care', icon: 'Baby', description: 'Diapers, baby wipes, baby soap & lotions' },
    { id: 'cat-15', name: 'Stationery', icon: 'BookOpen', description: 'Notebooks, pens, pencils & sticky notes' },
    { id: 'cat-16', name: 'Daily Essentials', icon: 'Package', description: 'Batteries, bulbs & emergency needs' },
  ],
  products: [
    {
      id: 'prod-1',
      name: 'Aashirvaad Shuddh Chakki Atta',
      brand: 'Aashirvaad',
      categoryId: 'cat-1',
      price: 245,
      mrp: 280,
      discount: 12,
      stock: 50,
      unit: '5 kg',
      rating: 4.8,
      reviewsCount: 142,
      stockStatus: 'In Stock',
      image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=600',
      description: '100% whole wheat atta with natural fibers for soft rotis.',
      specifications: 'Shelf Life: 3 Months | FSSAI Certified | 100% Whole Wheat',
      isFeatured: true,
      isBestSeller: true,
      isSponsored: false
    },
    {
      id: 'prod-2',
      name: 'India Gate Basmati Rice (Rozana)',
      brand: 'India Gate',
      categoryId: 'cat-1',
      price: 360,
      mrp: 420,
      discount: 14,
      stock: 40,
      unit: '5 kg',
      rating: 4.7,
      reviewsCount: 98,
      stockStatus: 'In Stock',
      image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=600',
      description: 'Aromatic long-grain basmati rice ideal for everyday pulao & biryani.',
      specifications: 'Aging: 1 Year | Premium Grain Selection',
      isFeatured: true,
      isBestSeller: false,
      isSponsored: true
    },
    {
      id: 'prod-3',
      name: 'Fortune Sunlite Sunflower Oil',
      brand: 'Fortune',
      categoryId: 'cat-1',
      price: 135,
      mrp: 160,
      discount: 15,
      stock: 65,
      unit: '1 L',
      rating: 4.6,
      reviewsCount: 210,
      stockStatus: 'In Stock',
      image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=600',
      description: 'Light and nutritious cooking oil rich in vitamins.',
      specifications: 'Refined Sunflower Oil | Low Absorption Technology',
      isFeatured: false,
      isBestSeller: true,
      isSponsored: false
    },
    {
      id: 'prod-4',
      name: 'Fresh Alphonso Mangoes',
      brand: 'Farm Fresh',
      categoryId: 'cat-2',
      price: 599,
      mrp: 750,
      discount: 20,
      stock: 25,
      unit: '1 kg',
      rating: 4.9,
      reviewsCount: 315,
      stockStatus: 'In Stock',
      image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&q=80&w=600',
      description: 'Sweet, juicy and farm-fresh premium king of fruits.',
      specifications: 'Origin: Devgad, Maharashtra | Naturally Ripened',
      isFeatured: true,
      isBestSeller: true,
      isSponsored: true
    },
    {
      id: 'prod-5',
      name: 'Fresh Kashmiri Apples',
      brand: 'Kashmir Orchards',
      categoryId: 'cat-2',
      price: 180,
      mrp: 220,
      discount: 18,
      stock: 35,
      unit: '1 kg',
      rating: 4.7,
      reviewsCount: 88,
      stockStatus: 'In Stock',
      image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&q=80&w=600',
      description: 'Crisp, juicy and naturally sweet red apples.',
      specifications: 'Handpicked Grade A | Rich in Antioxidants',
      isFeatured: false,
      isBestSeller: false,
      isSponsored: false
    },
    {
      id: 'prod-6',
      name: 'Amul Taaza Toned Fresh Milk',
      brand: 'Amul',
      categoryId: 'cat-4',
      price: 32,
      mrp: 34,
      discount: 5,
      stock: 120,
      unit: '500 ml',
      rating: 4.9,
      reviewsCount: 540,
      stockStatus: 'In Stock',
      image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=600',
      description: 'Pasteurized homogenized toned milk packed with nutrients.',
      specifications: 'Fat: 3.0% | SNF: 8.5%',
      isFeatured: true,
      isBestSeller: true,
      isSponsored: false
    },
    {
      id: 'prod-7',
      name: 'Amul Fresh Malai Paneer',
      brand: 'Amul',
      categoryId: 'cat-4',
      price: 95,
      mrp: 110,
      discount: 13,
      stock: 45,
      unit: '200 g',
      rating: 4.8,
      reviewsCount: 195,
      stockStatus: 'In Stock',
      image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&q=80&w=600',
      description: 'Soft and creamy fresh cottage cheese for delicious recipes.',
      specifications: '100% Pure Milk Paneer | High Protein',
      isFeatured: false,
      isBestSeller: true,
      isSponsored: false
    },
    {
      id: 'prod-8',
      name: 'English Oven Brown Sandwich Bread',
      brand: 'English Oven',
      categoryId: 'cat-5',
      price: 45,
      mrp: 50,
      discount: 10,
      stock: 30,
      unit: '400 g',
      rating: 4.5,
      reviewsCount: 110,
      stockStatus: 'In Stock',
      image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=600',
      description: 'High-fiber wholesome brown bread baked to perfection.',
      specifications: 'Made with Wheat Flour | Zero Cholesterol',
      isFeatured: false,
      isBestSeller: false,
      isSponsored: false
    },
    {
      id: 'prod-9',
      name: 'Cadbury Dairy Milk Silk',
      brand: 'Cadbury',
      categoryId: 'cat-8',
      price: 175,
      mrp: 190,
      discount: 8,
      stock: 60,
      unit: '150 g',
      rating: 4.9,
      reviewsCount: 420,
      stockStatus: 'In Stock',
      image: 'https://images.unsplash.com/photo-1548907040-4baa42d10919?auto=format&fit=crop&q=80&w=600',
      description: 'Smooth and creamy milk chocolate bar.',
      specifications: 'Rich Milk Chocolate | Melts in your mouth',
      isFeatured: true,
      isBestSeller: true,
      isSponsored: true
    },
    {
      id: 'prod-10',
      name: 'Haldiram Nagpur Bhujia Sev',
      brand: 'Haldiram',
      categoryId: 'cat-7',
      price: 90,
      mrp: 105,
      discount: 14,
      stock: 85,
      unit: '400 g',
      rating: 4.7,
      reviewsCount: 230,
      stockStatus: 'In Stock',
      image: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&q=80&w=600',
      description: 'Crispy and spicy traditional fried snack.',
      specifications: 'Authentic Nagpur Recipe | Spicy & Crunchy',
      isFeatured: false,
      isBestSeller: true,
      isSponsored: false
    },
    {
      id: 'prod-11',
      name: 'Surf Excel Easy Wash Detergent Powder',
      brand: 'Surf Excel',
      categoryId: 'cat-13',
      price: 145,
      mrp: 170,
      discount: 15,
      stock: 55,
      unit: '1 kg',
      rating: 4.8,
      reviewsCount: 165,
      stockStatus: 'In Stock',
      image: 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&q=80&w=600',
      description: 'Superior stain removal power for sparkling clean clothes.',
      specifications: 'Removes Tough Stains in 1 Wash',
      isFeatured: false,
      isBestSeller: true,
      isSponsored: false
    },
    {
      id: 'prod-12',
      name: 'Colgate Strong Teeth Toothpaste',
      brand: 'Colgate',
      categoryId: 'cat-11',
      price: 115,
      mrp: 130,
      discount: 11,
      stock: 70,
      unit: '200 g',
      rating: 4.8,
      reviewsCount: 310,
      stockStatus: 'In Stock',
      image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=600',
      description: 'Clinically proven cavity protection with amino power.',
      specifications: 'Freshens Breath | Strengthens Gums',
      isFeatured: false,
      isBestSeller: true,
      isSponsored: false
    },
    {
      id: 'prod-13',
      name: 'Pampers Baby Dry Diapers (Medium)',
      brand: 'Pampers',
      categoryId: 'cat-14',
      price: 699,
      mrp: 849,
      discount: 18,
      stock: 25,
      unit: '54 pcs',
      rating: 4.9,
      reviewsCount: 180,
      stockStatus: 'In Stock',
      image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&q=80&w=600',
      description: 'All-night lock gel dryness for comfortable baby sleep.',
      specifications: 'Up to 12 Hours Dryness | Breathable Material',
      isFeatured: true,
      isBestSeller: false,
      isSponsored: false
    },
    {
      id: 'prod-14',
      name: 'Classmate Spiral Notebook (A4, 300 Pages)',
      brand: 'Classmate',
      categoryId: 'cat-15',
      price: 120,
      mrp: 150,
      discount: 20,
      stock: 90,
      unit: '1 pc',
      rating: 4.7,
      reviewsCount: 95,
      stockStatus: 'In Stock',
      image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
      description: 'Smooth premium paper notebooks for school and college.',
      specifications: 'Chlorine-free Paper | Single Line',
      isFeatured: false,
      isBestSeller: false,
      isSponsored: false
    },
    {
      id: 'prod-15',
      name: 'Eveready LED 9W Bulb (Pack of 2)',
      brand: 'Eveready',
      categoryId: 'cat-16',
      price: 199,
      mrp: 350,
      discount: 43,
      stock: 40,
      unit: '2 pcs',
      rating: 4.6,
      reviewsCount: 140,
      stockStatus: 'In Stock',
      image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80&w=600',
      description: 'Energy saving bright cool day light LED bulbs.',
      specifications: 'B22 Base | 2 Years Warranty',
      isFeatured: true,
      isBestSeller: false,
      isSponsored: false
    }
  ],
  users: [
    {
      id: 'user-customer',
      name: 'Rahul Sharma',
      email: 'rahul@gmail.com',
      phone: '9988776655',
      role: 'customer',
      address: 'Flat 402, Green Valley Apartments, Lokhandwala, Andheri West, Mumbai 400053',
      password: 'password123',
      profilePhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
    }
  ],
  addresses: [
    {
      id: 'addr-1',
      customerId: 'user-customer',
      type: 'Home',
      name: 'Rahul Sharma',
      phone: '9988776655',
      houseNo: 'Flat 402, Green Valley Apartments',
      landmark: 'Near Lokhandwala Market',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400053',
      isDefault: true,
      instructions: 'Leave at security desk if doorbell does not ring.'
    }
  ],
  cart: [],
  savedCart: [],
  wishlist: ['prod-1', 'prod-4'],
  orders: [],
  returns: [],
  reviews: [],
  supportTickets: [],
  coupons: [
    { code: 'WELCOME50', discountType: 'flat', discountValue: 50, minOrder: 249, description: '₹50 OFF on your first order' },
    { code: 'DAILY100', discountType: 'flat', discountValue: 100, minOrder: 599, description: '₹100 OFF on orders above ₹599' }
  ],
  notifications: [
    {
      id: 'notif-1',
      title: 'Welcome to Daily Needs V1.0',
      message: 'Explore fresh groceries, daily essentials & instant delivery in 10-15 minutes.',
      timestamp: new Date().toISOString(),
      read: false
    }
  ]
};

function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const content = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(content);
    }
  } catch (e) {
    console.error('Error reading data file', e);
  }
  saveData(defaultData);
  return defaultData;
}

function saveData(data: any) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error writing data', e);
  }
}

let db = loadData();

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/bootstrap', (req, res) => {
    db = loadData();
    res.json(db);
  });

  // Auth: Login
  app.post('/api/auth/login', (req, res) => {
    db = loadData();
    const { email, password } = req.body;
    const user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });
    res.json({ success: true, user });
  });

  // Auth: Register
  app.post('/api/auth/register', (req, res) => {
    db = loadData();
    const { name, email, phone, password, address } = req.body;
    if (db.users.some((u: any) => u.email.toLowerCase() === email.toLowerCase())) {
      return res.status(400).json({ error: 'Email already registered' });
    }
    const newUser = {
      id: 'user-' + Date.now(),
      name,
      email,
      phone,
      role: 'customer',
      address: address || 'Flat 402, Mumbai',
      password: password || 'password123',
      profilePhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
    };
    db.users.push(newUser);
    saveData(db);
    res.json({ success: true, user: newUser });
  });

  // Update Profile
  app.put('/api/users/:id', (req, res) => {
    db = loadData();
    const idx = db.users.findIndex((u: any) => u.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'User not found' });
    db.users[idx] = { ...db.users[idx], ...req.body };
    saveData(db);
    res.json({ success: true, user: db.users[idx] });
  });

  // Addresses
  app.get('/api/addresses/:customerId', (req, res) => {
    db = loadData();
    const list = db.addresses.filter((a: any) => a.customerId === req.params.customerId);
    res.json(list);
  });

  app.post('/api/addresses', (req, res) => {
    db = loadData();
    const newAddr = { id: 'addr-' + Date.now(), ...req.body };
    if (newAddr.isDefault) {
      db.addresses.forEach((a: any) => { if (a.customerId === newAddr.customerId) a.isDefault = false; });
    }
    db.addresses.push(newAddr);
    saveData(db);
    res.json({ success: true, address: newAddr });
  });

  app.delete('/api/addresses/:id', (req, res) => {
    db = loadData();
    db.addresses = db.addresses.filter((a: any) => a.id !== req.params.id);
    saveData(db);
    res.json({ success: true });
  });

  // Wishlist
  app.post('/api/wishlist', (req, res) => {
    db = loadData();
    const { productId } = req.body;
    if (!db.wishlist.includes(productId)) {
      db.wishlist.push(productId);
    } else {
      db.wishlist = db.wishlist.filter((id: string) => id !== productId);
    }
    saveData(db);
    res.json({ success: true, wishlist: db.wishlist });
  });

  // Orders
  app.post('/api/orders', (req, res) => {
    db = loadData();
    const { customerId, customerName, customerPhone, deliveryAddress, items, subtotal, discount, couponDiscount, deliveryCharges, totalAmount, paymentMethod, couponCode } = req.body;

    for (const item of items) {
      const prod = db.products.find((p: any) => p.id === item.productId);
      if (!prod || prod.stock < item.quantity) {
        return res.status(400).json({ error: `Product "${prod?.name || item.name}" is out of stock.` });
      }
    }

    for (const item of items) {
      const prod = db.products.find((p: any) => p.id === item.productId);
      if (prod) {
        prod.stock -= item.quantity;
        if (prod.stock <= 0) {
          prod.stock = 0;
          prod.stockStatus = 'Out of Stock';
        }
      }
    }

    const orderId = 'DN-' + Math.floor(100000 + Math.random() * 900000);
    const deliveryPin = Math.floor(1000 + Math.random() * 9000).toString();

    const newOrder = {
      id: orderId,
      customerId,
      customerName,
      customerPhone,
      deliveryAddress,
      items,
      subtotal,
      discount: discount || 0,
      couponDiscount: couponDiscount || 0,
      couponCode: couponCode || null,
      deliveryCharges,
      totalAmount,
      paymentMethod: paymentMethod || 'Cash on Delivery',
      paymentStatus: 'Pending',
      orderStatus: 'Confirmed', // Draft, Pending, Confirmed, Processing, Packed, Ready for Dispatch, Out for Delivery, Delivered, Cancellation Requested, Cancelled, Return Requested, Return Approved, Refund Processing, Refunded
      deliveryPin,
      createdAt: new Date().toISOString(),
      statusHistory: [
        { status: 'Confirmed', timestamp: new Date().toISOString(), note: 'Order confirmed successfully via Cash on Delivery' }
      ]
    };

    db.orders.unshift(newOrder);

    db.notifications.unshift({
      id: 'notif-' + Date.now(),
      title: `Order #${orderId} Confirmed!`,
      message: `Your order for ₹${totalAmount} has been confirmed and is being packed.`,
      timestamp: new Date().toISOString(),
      read: false
    });

    saveData(db);
    res.json({ success: true, order: newOrder });
  });

  // Cancel order request
  app.patch('/api/orders/:id/cancel', (req, res) => {
    db = loadData();
    const order = db.orders.find((o: any) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    
    order.orderStatus = 'Cancelled';
    order.statusHistory.push({
      status: 'Cancelled',
      timestamp: new Date().toISOString(),
      note: req.body.reason || 'Cancelled by customer'
    });

    // Restore stock
    for (const item of order.items) {
      const prod = db.products.find((p: any) => p.id === item.productId);
      if (prod) {
        prod.stock += item.quantity;
        prod.stockStatus = prod.stock > 0 ? 'In Stock' : 'Out of Stock';
      }
    }

    saveData(db);
    res.json({ success: true, order });
  });

  // Return request
  app.post('/api/returns', (req, res) => {
    db = loadData();
    const ret = { id: 'ret-' + Date.now(), ...req.body, status: 'Return Requested', createdAt: new Date().toISOString() };
    db.returns.push(ret);
    const order = db.orders.find((o: any) => o.id === req.body.orderId);
    if (order) {
      order.orderStatus = 'Return Requested';
      order.statusHistory.push({ status: 'Return Requested', timestamp: new Date().toISOString(), note: req.body.reason });
    }
    saveData(db);
    res.json({ success: true, returnRequest: ret });
  });

  // Reviews
  app.post('/api/reviews', (req, res) => {
    db = loadData();
    const rev = { id: 'rev-' + Date.now(), ...req.body, createdAt: new Date().toISOString() };
    db.reviews.push(rev);
    saveData(db);
    res.json({ success: true, review: rev });
  });

  // Support Tickets
  app.post('/api/support', (req, res) => {
    db = loadData();
    const ticket = { id: 'sup-' + Date.now(), ...req.body, status: 'Open', createdAt: new Date().toISOString() };
    db.supportTickets.push(ticket);
    saveData(db);
    res.json({ success: true, ticket });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({ server: { middlewareMode: true, hmr: false } });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Daily Needs Customer App running on port ${PORT}`);
  });
}

startServer();
