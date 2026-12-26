export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface ShippingInfo {
  address: string;
  city: string;
  postalCode: string;
  notes?: string;
}

export interface OrderItem {
  id: string;
  productName: string;
  sku: string;
  image: string;
  size: string;
  color: string;
  quantity: number;
  price: number; // in BDT
}

export interface TimelineEvent {
  id: string;
  status: string;
  timestamp: string;
  description: string;
  actor: string;
}

export interface InternalNote {
  id: string;
  note: string;
  timestamp: string;
  author: string;
}

export interface Invoice {
  invoiceNo: string;
  date: string;
}

export interface Order {
  id: string;
  invoiceNo: string;
  customer: Customer;
  shippingInfo: ShippingInfo;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  orderStatus: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  paymentStatus: 'Paid' | 'Unpaid' | 'Refunded';
  paymentMethod: 'bKash' | 'Nagad' | 'Cash on Delivery' | 'Visa/Mastercard';
  date: string;
  timeline: TimelineEvent[];
  notes: InternalNote[];
}

export const SUPABASE_SCHEMA_SQL = `-- Supabase eCommerce Schema Definition

-- 1. Create CUSTOMERS table
CREATE TABLE customers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(50) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Create ORDERS table
CREATE TABLE orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  invoice_no VARCHAR(50) UNIQUE NOT NULL,
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE NOT NULL,
  subtotal DECIMAL(12, 2) NOT NULL,
  discount DECIMAL(12, 2) DEFAULT 0.00 NOT NULL,
  shipping_fee DECIMAL(12, 2) DEFAULT 0.00 NOT NULL,
  total DECIMAL(12, 2) NOT NULL,
  order_status VARCHAR(50) DEFAULT 'Pending' CHECK (order_status IN ('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled')) NOT NULL,
  payment_status VARCHAR(50) DEFAULT 'Unpaid' CHECK (payment_status IN ('Paid', 'Unpaid', 'Refunded')) NOT NULL,
  payment_method VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. Create SHIPPING_INFO table
CREATE TABLE shipping_info (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE UNIQUE NOT NULL,
  address TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  postal_code VARCHAR(20) NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. Create ORDER_ITEMS table
CREATE TABLE order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  product_name VARCHAR(255) NOT NULL,
  sku VARCHAR(100) NOT NULL,
  image_url TEXT,
  size VARCHAR(20) NOT NULL,
  color VARCHAR(50) NOT NULL,
  quantity INTEGER CHECK (quantity > 0) NOT NULL,
  price DECIMAL(12, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 5. Create TIMELINE_EVENTS table
CREATE TABLE timeline_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  status VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  actor VARCHAR(100) DEFAULT 'System' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 6. Create INTERNAL_NOTES table
CREATE TABLE internal_notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  note TEXT NOT NULL,
  author VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 7. Create indexes for performance
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_timeline_events_order_id ON timeline_events(order_id);
CREATE INDEX idx_internal_notes_order_id ON internal_notes(order_id);
`;

export const SUPABASE_QUERIES_CODE = `// Supabase API Integration Client (Example)
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 1. Fetch All Orders (with relationships)
export async function fetchOrders() {
  const { data, error } = await supabase
    .from('orders')
    .select(\`
      id,
      invoice_no,
      subtotal,
      discount,
      shipping_fee,
      total,
      order_status,
      payment_status,
      payment_method,
      created_at,
      customers ( id, name, email, phone ),
      shipping_info ( address, city, postal_code, notes ),
      order_items ( id, product_name, sku, image_url, size, color, quantity, price )
    \`)
    .order('created_at', { ascending: false });
    
  if (error) throw error;
  return data;
}

// 2. Create Order
export async function createOrder(orderData: any) {
  // Step A: Insert customer first if new, or use existing
  const { data: customer, error: custError } = await supabase
    .from('customers')
    .insert([orderData.customer])
    .select()
    .single();
    
  if (custError) throw custError;

  // Step B: Insert order
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert([{
      invoice_no: orderData.invoiceNo,
      customer_id: customer.id,
      subtotal: orderData.subtotal,
      discount: orderData.discount,
      shipping_fee: orderData.shippingFee,
      total: orderData.total,
      order_status: 'Pending',
      payment_status: 'Unpaid',
      payment_method: orderData.paymentMethod
    }])
    .select()
    .single();

  if (orderError) throw orderError;

  // Step C: Insert shipping info
  const { error: shipError } = await supabase
    .from('shipping_info')
    .insert([{
      order_id: order.id,
      ...orderData.shippingInfo
    }]);

  if (shipError) throw shipError;

  // Step D: Insert order items
  const itemsToInsert = orderData.items.map((item: any) => ({
    order_id: order.id,
    product_name: item.productName,
    sku: item.sku,
    image_url: item.image,
    size: item.size,
    color: item.color,
    quantity: item.quantity,
    price: item.price
  }));

  const { error: itemsError } = await supabase
    .from('order_items')
    .insert(itemsToInsert);

  if (itemsError) throw itemsError;

  return order;
}

// 3. Update Order Status
export async function updateOrderStatus(orderId: string, status: string, notes: string) {
  // Update orders table
  const { data, error } = await supabase
    .from('orders')
    .update({ order_status: status })
    .eq('id', orderId)
    .select();

  if (error) throw error;

  // Append timeline event
  await supabase
    .from('timeline_events')
    .insert([{
      order_id: orderId,
      status: status,
      description: notes,
      actor: 'Admin'
    }]);

  return data;
}

// 4. Update Payment Status
export async function updatePaymentStatus(orderId: string, status: string) {
  const { data, error } = await supabase
    .from('orders')
    .update({ payment_status: status })
    .eq('id', orderId)
    .select();

  if (error) throw error;
  return data;
}
`;

const INITIAL_ORDERS: Order[] = [
  {
    id: "EH-7301",
    invoiceNo: "INV-2026-0001",
    customer: {
      id: "c1",
      name: "Tanzimul Islam Shakib",
      email: "tanzim.shakib@gmail.com",
      phone: "+880 1711-234567"
    },
    shippingInfo: {
      address: "Flat 4A, Imperial Heights, Road 11A",
      city: "Dhanmondi, Dhaka",
      postalCode: "1209",
      notes: "Please call before delivery. Avoid afternoon hours."
    },
    items: [
      {
        id: "oi1",
        productName: "Premium Silk Panjabi 'Royal Indigo'",
        sku: "PAN-PRM-IND-01",
        image: "https://images.unsplash.com/photo-1597983073453-ef916254b383?q=80&w=200&auto=format&fit=crop",
        size: "XL",
        color: "Royal Indigo",
        quantity: 1,
        price: 3450
      },
      {
        id: "oi2",
        productName: "Oversized 'Elite Hub' Graphic Tee",
        sku: "TSH-OVR-BLK-03",
        image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=200&auto=format&fit=crop",
        size: "L",
        color: "Carbon Black",
        quantity: 2,
        price: 1250
      }
    ],
    subtotal: 5950,
    discount: 500,
    shippingFee: 120,
    total: 5570,
    orderStatus: "Delivered",
    paymentStatus: "Paid",
    paymentMethod: "bKash",
    date: "2026-06-21T10:30:00Z",
    timeline: [
      { id: "t1", status: "Pending", timestamp: "2026-06-21T10:30:00Z", description: "Order placed via online checkout.", actor: "Customer" },
      { id: "t2", status: "Paid", timestamp: "2026-06-21T10:35:00Z", description: "bKash payment verified successfully (TxnID: BK8299A1).", actor: "System" },
      { id: "t3", status: "Processing", timestamp: "2026-06-21T14:15:00Z", description: "Order printed and forwarded to warehouse packaging.", actor: "Admin" },
      { id: "t4", status: "Shipped", timestamp: "2026-06-22T09:00:00Z", description: "Dispatched via Pathao Courier (Tracking ID: PATHAO-9912).", actor: "Admin" },
      { id: "t5", status: "Delivered", timestamp: "2026-06-23T11:45:00Z", description: "Delivered to customer doorstep.", actor: "System" }
    ],
    notes: [
      { id: "n1", note: "Customer requested premium gift packaging with box.", timestamp: "2026-06-21T10:32:00Z", author: "Shakib (System)" },
      { id: "n2", note: "Gift pack wrapping confirmed, invoice attached outside.", timestamp: "2026-06-21T14:10:00Z", author: "Asif (Warehouse)" }
    ]
  },
  {
    id: "EH-7302",
    invoiceNo: "INV-2026-0002",
    customer: {
      id: "c2",
      name: "Dr. Farah Rahman",
      email: "farah.rahman@outlook.com",
      phone: "+880 1819-987654"
    },
    shippingInfo: {
      address: "Apt 2B, Lily Mansion, Road 3, Sector 4",
      city: "Uttara, Dhaka",
      postalCode: "1230",
      notes: "Deliver to security guard house if not at home."
    },
    items: [
      {
        id: "oi3",
        productName: "Heavyweight Essential Hoodie",
        sku: "HUD-HW-GRY-02",
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=200&auto=format&fit=crop",
        size: "M",
        color: "Heather Gray",
        quantity: 1,
        price: 2499
      }
    ],
    subtotal: 2499,
    discount: 0,
    shippingFee: 120,
    total: 2619,
    orderStatus: "Processing",
    paymentStatus: "Unpaid",
    paymentMethod: "Cash on Delivery",
    date: "2026-06-22T15:20:00Z",
    timeline: [
      { id: "t6", status: "Pending", timestamp: "2026-06-22T15:20:00Z", description: "Order placed. Cash on delivery selected.", actor: "Customer" },
      { id: "t7", status: "Processing", timestamp: "2026-06-22T16:45:00Z", description: "Phone number verified. Ready for warehouse processing.", actor: "Admin" }
    ],
    notes: [
      { id: "n3", note: "Called customer, confirmed size is Medium. She was polite.", timestamp: "2026-06-22T16:44:00Z", author: "Rashed (Support)" }
    ]
  },
  {
    id: "EH-7303",
    invoiceNo: "INV-2026-0003",
    customer: {
      id: "c3",
      name: "Tahsan Ahmed",
      email: "tahsan99@yahoo.com",
      phone: "+880 1912-888444"
    },
    shippingInfo: {
      address: "House 51/A, Road 2, Nasirabad R/A",
      city: "Chittagong",
      postalCode: "4000",
      notes: "Please pack very securely."
    },
    items: [
      {
        id: "oi4",
        productName: "Cargo Parachute Pants",
        sku: "PNT-CRG-KHA-05",
        image: "https://images.unsplash.com/photo-1542272604-787c3835535d?q=80&w=200&auto=format&fit=crop",
        size: "32",
        color: "Desert Khaki",
        quantity: 1,
        price: 1899
      },
      {
        id: "oi5",
        productName: "Classic Logo Crewneck T-Shirt",
        sku: "TSH-LGO-WHT-01",
        image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=200&auto=format&fit=crop",
        size: "L",
        color: "Minimalist White",
        quantity: 1,
        price: 950
      }
    ],
    subtotal: 2849,
    discount: 150,
    shippingFee: 150,
    total: 2849,
    orderStatus: "Shipped",
    paymentStatus: "Paid",
    paymentMethod: "Nagad",
    date: "2026-06-22T08:12:00Z",
    timeline: [
      { id: "t8", status: "Pending", timestamp: "2026-06-22T08:12:00Z", description: "Order placed. Paid online via Nagad.", actor: "Customer" },
      { id: "t9", status: "Paid", timestamp: "2026-06-22T08:15:00Z", description: "Payment verified successfully.", actor: "System" },
      { id: "t10", status: "Processing", timestamp: "2026-06-22T11:30:00Z", description: "Prepared for shipment.", actor: "Admin" },
      { id: "t11", status: "Shipped", timestamp: "2026-06-23T09:40:00Z", description: "Dispatched via REDX (Tracking ID: REDX-CTG-78190).", actor: "Admin" }
    ],
    notes: []
  },
  {
    id: "EH-7304",
    invoiceNo: "INV-2026-0004",
    customer: {
      id: "c4",
      name: "Sumiya Akhter",
      email: "sumiya.akhter@gmail.com",
      phone: "+880 1521-443322"
    },
    shippingInfo: {
      address: "House 18, Road 4, Sector 1, Nirala R/A",
      city: "Khulna",
      postalCode: "9100",
      notes: ""
    },
    items: [
      {
        id: "oi6",
        productName: "Premium Silk Panjabi 'Crimson Sunset'",
        sku: "PAN-PRM-CRM-02",
        image: "https://images.unsplash.com/photo-1597983073453-ef916254b383?q=80&w=200&auto=format&fit=crop",
        size: "L",
        color: "Crimson Sunset",
        quantity: 1,
        price: 3650
      }
    ],
    subtotal: 3650,
    discount: 300,
    shippingFee: 150,
    total: 3500,
    orderStatus: "Pending",
    paymentStatus: "Unpaid",
    paymentMethod: "Cash on Delivery",
    date: "2026-06-23T06:45:00Z",
    timeline: [
      { id: "t12", status: "Pending", timestamp: "2026-06-23T06:45:00Z", description: "Order placed. Pending verification.", actor: "Customer" }
    ],
    notes: []
  },
  {
    id: "EH-7305",
    invoiceNo: "INV-2026-0005",
    customer: {
      id: "c5",
      name: "Imran Khan",
      email: "imran.cse@du.ac.bd",
      phone: "+880 1312-345678"
    },
    shippingInfo: {
      address: "Room 402, Shahidullah Hall, University of Dhaka",
      city: "Dhaka University, Dhaka",
      postalCode: "1000",
      notes: "Call when you reach the hall main gate."
    },
    items: [
      {
        id: "oi7",
        productName: "Heavyweight Essential Hoodie",
        sku: "HUD-HW-BLK-01",
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=200&auto=format&fit=crop",
        size: "XXL",
        color: "Midnight Black",
        quantity: 1,
        price: 2499
      },
      {
        id: "oi8",
        productName: "Elite Hub Minimalist Wallet",
        sku: "ACC-WLT-BRN-09",
        image: "https://images.unsplash.com/photo-1627123424574-724758594e93?q=80&w=200&auto=format&fit=crop",
        size: "One Size",
        color: "Rustic Brown",
        quantity: 1,
        price: 1150
      }
    ],
    subtotal: 3649,
    discount: 400,
    shippingFee: 60,
    total: 3309,
    orderStatus: "Cancelled",
    paymentStatus: "Refunded",
    paymentMethod: "Visa/Mastercard",
    date: "2026-06-20T11:15:00Z",
    timeline: [
      { id: "t13", status: "Pending", timestamp: "2026-06-20T11:15:00Z", description: "Order placed. Paid via credit card.", actor: "Customer" },
      { id: "t14", status: "Paid", timestamp: "2026-06-20T11:18:00Z", description: "Card authorized by SSLCommerz.", actor: "System" },
      { id: "t15", status: "Cancelled", timestamp: "2026-06-20T13:45:00Z", description: "Order cancelled by customer within 2 hours of placement.", actor: "Customer" },
      { id: "t16", status: "Refunded", timestamp: "2026-06-21T10:00:00Z", description: "Refund of 3309 BDT credited back to card.", actor: "System" }
    ],
    notes: [
      { id: "n4", note: "Customer wanted to change size to L but cancelled instead because L was out of stock.", timestamp: "2026-06-20T13:43:00Z", author: "Sumon (Support)" }
    ]
  }
];

export const getStoredOrders = (): Order[] => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('elitehub_orders_list');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        // ignore
      }
    }
  }
  return INITIAL_ORDERS;
};

export const saveStoredOrders = (orders: Order[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('elitehub_orders_list', JSON.stringify(orders));
  }
};
