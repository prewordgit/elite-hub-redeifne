import React, { useState, useMemo, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Users,
  TrendingUp,
  ShoppingBag,
  DollarSign,
  Search,
  Mail,
  Phone,
  Calendar,
  X,
  Database,
  ArrowUpDown,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Code,
  FileText,
  Check,
  AlertCircle,
  Filter,
  UserPlus,
  Ban,
  Unlock,
  Download,
  Plus,
  MapPin,
  MessageSquare,
  ArrowRight,
  UserCheck,
  Star,
  Activity,
  Award,
  Clock,
  Eye,
  RefreshCw
} from "lucide-react";
import {
  getStoredOrders,
  saveStoredOrders,
  Order,
  OrderItem
} from "../../data/ordersData";
import { StatCard } from "./StatCard";

interface ShippingAddress {
  id: string;
  address: string;
  city: string;
  postal_code: string;
  is_default: boolean;
}

interface CustomerNote {
  id: string;
  text: string;
  createdAt: string;
  author: string;
}

interface ActivityEvent {
  id: string;
  type: "order" | "system" | "note" | "status";
  action: string;
  timestamp: string;
}

// Full Customer Type for UI state
interface CustomerProfile {
  id: string; // Stable Customer ID e.g., CUST-1002
  email: string; // Identifier
  name: string;
  phone: string;
  totalSpent: number;
  totalOrders: number;
  averageOrderValue: number;
  lastOrderDate: string;
  firstOrderDate: string;
  segment: "VIP" | "Returning" | "New";
  status: "Active" | "Blocked";
  registrationDate: string;
  addresses: ShippingAddress[];
  notes: CustomerNote[];
  activities: ActivityEvent[];
  orders: Order[];
}

// Local storage key for custom persistent properties
const CUSTOMER_PREFERENCES_KEY = "elitehub_customer_preferences_v2";

export function CustomersManager() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSegment, setSelectedSegment] = useState<"All" | "VIP" | "Returning" | "New">("All");
  const [selectedStatus, setSelectedStatus] = useState<"All" | "Active" | "Blocked">("All");
  
  // Custom Filters
  const [spendingFilter, setSpendingFilter] = useState<"All" | "Low" | "Mid" | "High">("All");
  const [orderCountFilter, setOrderCountFilter] = useState<"All" | "1" | "2-5" | "6+">("All");
  const [timeFilter, setTimeFilter] = useState<"All" | "30days" | "90days" | "1year">("All");

  const [selectedCustomerEmail, setSelectedCustomerEmail] = useState<string | null>(null);
  const [detailsTab, setDetailsTab] = useState<"overview" | "orders" | "addresses" | "notes">("overview");

  // Inner search/filters inside Selected Customer Details orders tab
  const [innerOrderSearch, setInnerOrderSearch] = useState("");
  const [innerOrderStatus, setInnerOrderStatus] = useState<"All" | "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled">("All");

  // Sorting states
  const [sortField, setSortField] = useState<"name" | "totalOrders" | "totalSpent" | "lastOrderDate" | "registrationDate">("totalSpent");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;

  // Modals state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    phone: "",
    segment: "New" as "VIP" | "Returning" | "New",
    status: "Active" as "Active" | "Blocked",
    registrationDate: "",
    isManualOverride: false
  });
  const [customerToDelete, setCustomerToDelete] = useState<CustomerProfile | null>(null);

  // Note text input
  const [newNoteText, setNewNoteText] = useState("");

  // Address form input
  const [isAddressFormOpen, setIsAddressFormOpen] = useState(false);
  const [addressForm, setAddressForm] = useState({
    address: "",
    city: "",
    postal_code: "",
    is_default: true
  });

  // Modal view for Deep Order details integration
  const [inspectedOrder, setInspectedOrder] = useState<Order | null>(null);

  // Success Feedback Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Supabase connection state and parameters
  const [supabaseUrl, setSupabaseUrl] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("elitehub_supabase_url") || "";
    }
    return "";
  });
  const [supabaseAnonKey, setSupabaseAnonKey] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("elitehub_supabase_anon_key") || "";
    }
    return "";
  });
  const [supabaseStatus, setSupabaseStatus] = useState<"idle" | "testing" | "connected" | "error">("idle");
  const [supabaseError, setSupabaseError] = useState<string | null>(null);
  const [syncLogs, setSyncLogs] = useState<string[]>([
    "স্বাগতম (Welcome)! Your Supabase integration engine is ready. Input credentials below to establish a real-time Postgres connection."
  ]);
  const [dbStats, setDbStats] = useState<{ customersCount: number; ordersCount: number } | null>(null);
  const [isLiveWriteEnabled, setIsLiveWriteEnabled] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("elitehub_supabase_live_write") === "true";
    }
    return false;
  });

  const addLog = (msg: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setSyncLogs(prev => [`[${timestamp}] ${msg}`, ...prev].slice(0, 40));
  };

  const handleSaveCredentials = (url: string, key: string) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("elitehub_supabase_url", url);
      localStorage.setItem("elitehub_supabase_anon_key", key);
    }
    setSupabaseUrl(url);
    setSupabaseAnonKey(key);
    triggerToast("Supabase credentials stored locally!");
    testSupabaseConnection(url, key);
  };

  const testSupabaseConnection = async (url?: string, key?: string) => {
    const targetUrl = url !== undefined ? url : supabaseUrl;
    const targetKey = key !== undefined ? key : supabaseAnonKey;

    if (!targetUrl || !targetKey) {
      setSupabaseStatus("idle");
      setSupabaseError("Supabase URL and Anon Key are required to connect.");
      addLog("⚠️ Connection aborted: Missing API endpoint or anon key credentials.");
      return false;
    }

    setSupabaseStatus("testing");
    setSupabaseError(null);
    addLog(`🔌 Connecting to Supabase: ${targetUrl.slice(0, 30)}...`);

    try {
      const client = createClient(targetUrl, targetKey);
      const { data, error } = await client
        .from("customers")
        .select("id")
        .limit(1);

      if (error) {
        if (error.code === "PGRST116" || error.message.includes("relation \"customers\" does not exist")) {
          setSupabaseStatus("connected");
          setSupabaseError(null);
          addLog("🟢 Connection established successfully! Note: The table 'customers' was not detected yet. Paste the SQL script below into your Supabase SQL Editor to create it.");
          updateDbStats(client);
          return true;
        }
        throw error;
      }

      setSupabaseStatus("connected");
      setSupabaseError(null);
      addLog("🟢 Connected successfully! Database is initialized, schema tables matched.");
      updateDbStats(client);
      return true;
    } catch (err: any) {
      console.error(err);
      setSupabaseStatus("error");
      const errMsg = err?.message || "Failed to connect. Double check your service URL and anonymous access keys.";
      setSupabaseError(errMsg);
      addLog(`❌ Connection Error: ${errMsg}`);
      return false;
    }
  };

  const updateDbStats = async (client: any) => {
    try {
      const { count: custCount } = await client
        .from("customers")
        .select("*", { count: "exact", head: true });
      
      const { count: ordCount } = await client
        .from("orders")
        .select("*", { count: "exact", head: true });

      setDbStats({
        customersCount: custCount || 0,
        ordersCount: ordCount || 0
      });
    } catch (e) {
      // ignore
    }
  };

  const syncLocalDataToSupabase = async () => {
    if (!supabaseUrl || !supabaseAnonKey) {
      triggerToast("Supabase configuration missing!");
      return;
    }

    setSupabaseStatus("testing");
    addLog("⚡ Starting synchronization: Uploading offline records to Supabase tables...");

    try {
      const client = createClient(supabaseUrl, supabaseAnonKey);
      let successCustomers = 0;
      let successAddresses = 0;
      let successOrders = 0;

      for (const cust of customers) {
        addLog(`[Sync] Upserting customer profile: ${cust.name} (${cust.email})...`);
        const { data: upsertedCust, error: custErr } = await client
          .from("customers")
          .upsert({
            name: cust.name,
            email: cust.email,
            phone: cust.phone,
            customer_type: cust.segment,
            status: cust.status,
            total_spent: cust.totalSpent,
            total_orders: cust.totalOrders,
            created_at: cust.registrationDate
          }, { onConflict: "email" })
          .select()
          .single();

        if (custErr) {
          addLog(`⚠️ Customer upsert failed for ${cust.email}: ${custErr.message}`);
          continue;
        }

        successCustomers++;
        const customerUuid = upsertedCust.id;

        if (cust.addresses && cust.addresses.length > 0) {
          const addrRows = cust.addresses.map(addr => ({
            customer_id: customerUuid,
            address: addr.address,
            city: addr.city,
            postal_code: addr.postal_code,
            is_default: addr.is_default
          }));

          await client.from("customer_addresses").delete().eq("customer_id", customerUuid);
          const { error: addrErr } = await client.from("customer_addresses").insert(addrRows);
          if (addrErr) {
            addLog(`⚠️ Addresses failed for ${cust.email}: ${addrErr.message}`);
          } else {
            successAddresses += addrRows.length;
          }
        }

        if (cust.orders && cust.orders.length > 0) {
          for (const order of cust.orders) {
            const { error: orderErr } = await client
              .from("orders")
              .upsert({
                invoice_no: order.invoiceNo,
                customer_id: customerUuid,
                total: order.total,
                order_status: order.orderStatus,
                created_at: order.date
              }, { onConflict: "invoice_no" });

            if (orderErr) {
              addLog(`⚠️ Order failed for ${order.invoiceNo}: ${orderErr.message}`);
            } else {
              successOrders++;
            }
          }
        }
      }

      addLog(`🎉 Synchronized successfully! Uploaded ${successCustomers} customers, ${successAddresses} addresses, and ${successOrders} orders into Supabase.`);
      setSupabaseStatus("connected");
      updateDbStats(client);
      triggerToast("Supabase database sync completed!");
    } catch (err: any) {
      setSupabaseStatus("error");
      addLog(`❌ Sync Error: ${err?.message || "Unknown error occurred"}`);
      triggerToast("Failed to upload. Run table SQL first!");
    }
  };

  const pullLiveSupabaseData = async () => {
    if (!supabaseUrl || !supabaseAnonKey) {
      triggerToast("Supabase configuration missing!");
      return;
    }

    setSupabaseStatus("testing");
    addLog("📥 Fetching active profiles and records from Supabase cloud tables...");

    try {
      const client = createClient(supabaseUrl, supabaseAnonKey);
      const { data: dbCustomers, error: custErr } = await client
        .from("customers")
        .select(`
          email, name, phone, customer_type, status, created_at,
          customer_addresses ( address, city, postal_code, is_default ),
          orders ( id, invoice_no, total, order_status, created_at )
        `);

      if (custErr) throw custErr;

      if (!dbCustomers || dbCustomers.length === 0) {
        addLog("⚠️ No customer records found in your remote database. Sync aborted.");
        setSupabaseStatus("connected");
        triggerToast("No customer profiles found to download.");
        return;
      }

      const nextPrefs = { ...preferences };
      dbCustomers.forEach((c: any) => {
        const emailKey = c.email.toLowerCase();
        const mappedAddresses: ShippingAddress[] = (c.customer_addresses || []).map((addr: any, idx: number) => ({
          id: `addr-live-${idx}`,
          address: addr.address,
          city: addr.city,
          postal_code: addr.postal_code,
          is_default: addr.is_default
        }));

        nextPrefs[emailKey] = {
          ...nextPrefs[emailKey],
          name: c.name,
          phone: c.phone,
          status: c.status || "Active",
          segment: c.customer_type || "New",
          registrationDate: c.created_at,
          addresses: mappedAddresses,
          isManualOverride: true
        };
      });

      setPreferences(nextPrefs);
      addLog(`📥 Successfully fetched and merged ${dbCustomers.length} profiles from your Supabase schema into browser session memory!`);
      setSupabaseStatus("connected");
      updateDbStats(client);
      triggerToast("Pulled live database data successfully!");
    } catch (err: any) {
      setSupabaseStatus("error");
      addLog(`❌ Pull failed: ${err?.message || "Verify your tables configuration."}`);
      triggerToast("Could not import data from Supabase.");
    }
  };

  const toggleLiveWrite = (enabled: boolean) => {
    setIsLiveWriteEnabled(enabled);
    if (typeof window !== "undefined") {
      localStorage.setItem("elitehub_supabase_live_write", String(enabled));
    }
    triggerToast(enabled ? "Direct Supabase Live Write Enabled" : "Live Write Sync Disabled");
    addLog(enabled ? "🔌 Direct Supabase Live Write enabled. Updates will sync to cloud." : "🔌 Live write disabled. Offline mode active.");
  };

  // Run on mount to auto-verify connection if credentials exist
  useEffect(() => {
    if (supabaseUrl && supabaseAnonKey) {
      testSupabaseConnection();
    }
  }, []);

  // Dev Console tabs
  const [activeDevTab, setActiveDevTab] = useState<"live" | "sql" | "sdk">("live");

  // Persistent preferences/overrides state
  const [preferences, setPreferences] = useState<Record<string, {
    name?: string;
    phone?: string;
    segment?: "VIP" | "Returning" | "New";
    status?: "Active" | "Blocked";
    registrationDate?: string;
    isManualOverride?: boolean;
    addresses?: ShippingAddress[];
    notes?: CustomerNote[];
    activities?: ActivityEvent[];
  }>>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(CUSTOMER_PREFERENCES_KEY);
      if (stored) {
        try { return JSON.parse(stored); } catch (e) {}
      }
    }
    return {};
  });

  // Save changes to localStorage whenever preferences update
  useEffect(() => {
    localStorage.setItem(CUSTOMER_PREFERENCES_KEY, JSON.stringify(preferences));
  }, [preferences]);

  // Read orders from localStorage source-of-truth
  const rawOrders = useMemo(() => {
    return getStoredOrders();
  }, [toastMessage]); // Reload dynamically upon edits/deletions

  // Aggregate and form full Customer Profiles list
  const customers: CustomerProfile[] = useMemo(() => {
    const customerMap: Record<string, {
      email: string;
      name: string;
      phone: string;
      orders: Order[];
    }> = {};

    // First group real orders by lowercase email
    rawOrders.forEach((order) => {
      if (!order.customer || !order.customer.email) return;
      const email = order.customer.email.trim().toLowerCase();
      if (!customerMap[email]) {
        customerMap[email] = {
          email: order.customer.email,
          name: order.customer.name || "Anonymous",
          phone: order.customer.phone || "N/A",
          orders: []
        };
      }
      customerMap[email].orders.push(order);
    });

    // Make sure we generate stable visual Customer IDs
    const emailsList = Object.keys(customerMap).sort();

    return Object.entries(customerMap).map(([email, info], index): CustomerProfile => {
      // 1. Calculate realistic defaults from orders
      const validOrders = info.orders.filter(o => o.orderStatus !== "Cancelled");
      const totalSpent = validOrders.reduce((sum, o) => sum + o.total, 0);
      const sortedOrders = [...info.orders].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      const lastOrderDate = sortedOrders[0]?.date || "";
      const firstOrderDate = sortedOrders[sortedOrders.length - 1]?.date || "";

      // Derive customer stable ID
      const customerIndexCode = 1001 + emailsList.indexOf(email);
      const id = `CUST-${customerIndexCode}`;

      // Default registration date is 10 days before first order, or stable past date
      let defaultRegDate = "2025-02-14T10:00:00.000Z";
      if (firstOrderDate) {
        const firstDateObj = new Date(firstOrderDate);
        firstDateObj.setDate(firstDateObj.getDate() - 14); // 2 weeks before first order
        defaultRegDate = firstDateObj.toISOString();
      }

      // Default Addresses from past shipping info
      const defaultAddresses: ShippingAddress[] = [];
      const seenAddresses = new Set<string>();
      
      info.orders.forEach((order) => {
        if (order.shippingInfo && order.shippingInfo.address) {
          const addrStr = order.shippingInfo.address.trim();
          if (!seenAddresses.has(addrStr)) {
            seenAddresses.add(addrStr);
            defaultAddresses.push({
              id: `addr-${order.id}`,
              address: order.shippingInfo.address,
              city: order.shippingInfo.city || "Dhaka",
              postal_code: order.shippingInfo.postalCode || "1212",
              is_default: defaultAddresses.length === 0 // first is default
            });
          }
        }
      });

      if (defaultAddresses.length === 0) {
        defaultAddresses.push({
          id: "addr-def",
          address: "House 24, Road 5, Banani",
          city: "Dhaka",
          postal_code: "1213",
          is_default: true
        });
      }

      // Default Notes to make it look active
      const defaultNotes: CustomerNote[] = [
        {
          id: "note-init",
          text: "Registered on checkout. High interest in premium Eid clothing lines.",
          createdAt: defaultRegDate,
          author: "System Bot"
        }
      ];

      // Default Activities timeline
      const defaultActivities: ActivityEvent[] = [
        {
          id: "act-reg",
          type: "system",
          action: "Customer profile registered",
          timestamp: defaultRegDate
        }
      ];

      info.orders.forEach((order) => {
        defaultActivities.push({
          id: `act-order-${order.id}`,
          type: "order",
          action: `Placed order ${order.invoiceNo} (${order.total.toLocaleString()} BDT)`,
          timestamp: order.date
        });
      });

      // Apply saved overrides/preferences
      const pref = preferences[email] || {};
      const name = pref.name || info.name;
      const phone = pref.phone || info.phone;
      const status = pref.status || "Active";
      const registrationDate = pref.registrationDate || defaultRegDate;
      const addresses = pref.addresses || defaultAddresses;
      const notes = pref.notes || defaultNotes;
      const activities = pref.activities || defaultActivities;

      // Calculate Segment Category
      let segment: "VIP" | "Returning" | "New" = "New";
      if (pref.segment) {
        segment = pref.segment;
      } else {
        if (totalSpent > 12000 || validOrders.length >= 3) {
          segment = "VIP";
        } else if (validOrders.length > 1) {
          segment = "Returning";
        }
      }

      const totalOrders = info.orders.length;
      const averageOrderValue = totalOrders > 0 ? Math.round(totalSpent / totalOrders) : 0;

      return {
        id,
        email: info.email,
        name,
        phone,
        totalSpent,
        totalOrders,
        averageOrderValue,
        lastOrderDate,
        firstOrderDate,
        segment,
        status,
        registrationDate,
        addresses,
        notes,
        activities,
        orders: sortedOrders
      };
    });
  }, [rawOrders, preferences]);

  // Leaderboard of VIP/Highest-spending customers
  const topCustomers = useMemo(() => {
    return [...customers]
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 5);
  }, [customers]);

  // Compute live KPIs summary values
  const kpis = useMemo(() => {
    const totalCount = customers.length;
    const activeCount = customers.filter(c => c.status === "Active").length;
    const vipCount = customers.filter(c => c.segment === "VIP").length;
    const overallRevenue = customers.reduce((sum, c) => sum + c.totalSpent, 0);
    const avgSpentPerCustomer = totalCount > 0 ? Math.round(overallRevenue / totalCount) : 0;

    return {
      totalCount,
      activeCount,
      vipCount,
      overallRevenue,
      avgSpentPerCustomer
    };
  }, [customers]);

  // Filter, search and sort the list of customers
  const filteredAndSortedCustomers = useMemo(() => {
    let result = customers.filter((customer) => {
      // 1. Search queries
      const search = searchQuery.toLowerCase().trim();

      // Helper to extract core digits of a phone number for seamless matching without spaces/formatting
      const getCorePhoneDigits = (num: string) => {
        const digits = num.replace(/[^0-9]/g, "");
        if (digits.startsWith("880")) {
          return digits.slice(3); // strip Bangladeshi country code "880"
        }
        if (digits.startsWith("0")) {
          return digits.slice(1); // strip leading "0"
        }
        return digits;
      };

      const searchDigits = getCorePhoneDigits(search);
      const customerPhoneDigits = getCorePhoneDigits(customer.phone);

      const isPhoneMatch =
        customer.phone.toLowerCase().includes(search) ||
        (searchDigits.length > 0 && customerPhoneDigits.includes(searchDigits));

      const matchesSearch =
        customer.name.toLowerCase().includes(search) ||
        customer.email.toLowerCase().includes(search) ||
        isPhoneMatch ||
        customer.id.toLowerCase().includes(search);

      // 2. Segment dropdown filter
      const matchesSegment = selectedSegment === "All" || customer.segment === selectedSegment;

      // 3. Status dropdown filter
      const matchesStatus = selectedStatus === "All" || customer.status === selectedStatus;

      // 4. Custom Advanced Filters: Spending range
      let matchesSpending = true;
      if (spendingFilter === "Low") matchesSpending = customer.totalSpent < 3000;
      else if (spendingFilter === "Mid") matchesSpending = customer.totalSpent >= 3000 && customer.totalSpent <= 10000;
      else if (spendingFilter === "High") matchesSpending = customer.totalSpent > 10000;

      // 5. Custom Advanced Filters: Order Count range
      let matchesOrderCount = true;
      if (orderCountFilter === "1") matchesOrderCount = customer.totalOrders === 1;
      else if (orderCountFilter === "2-5") matchesOrderCount = customer.totalOrders >= 2 && customer.totalOrders <= 5;
      else if (orderCountFilter === "6+") matchesOrderCount = customer.totalOrders >= 6;

      // 6. Custom Advanced Filters: Registration Dates
      let matchesRegDate = true;
      if (timeFilter !== "All" && customer.registrationDate) {
        const regTime = new Date(customer.registrationDate).getTime();
        const diffTime = Date.now() - regTime;
        const diffDays = diffTime / (1000 * 60 * 60 * 24);

        if (timeFilter === "30days") matchesRegDate = diffDays <= 30;
        else if (timeFilter === "90days") matchesRegDate = diffDays <= 90;
        else if (timeFilter === "1year") matchesRegDate = diffDays <= 365;
      }

      return matchesSearch && matchesSegment && matchesStatus && matchesSpending && matchesOrderCount && matchesRegDate;
    });

    // 7. Handle sorting of list
    result.sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (sortField === "registrationDate" || sortField === "lastOrderDate") {
        valA = valA ? new Date(valA).getTime() : 0;
        valB = valB ? new Date(valB).getTime() : 0;
      } else if (typeof valA === "string") {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return sortDirection === "asc" ? -1 : 1;
      if (valA > valB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [customers, searchQuery, selectedSegment, selectedStatus, spendingFilter, orderCountFilter, timeFilter, sortField, sortDirection]);

  // Adjust pagination boundaries
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedSegment, selectedStatus, spendingFilter, orderCountFilter, timeFilter]);

  const totalItems = filteredAndSortedCustomers.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  
  const paginatedCustomers = useMemo(() => {
    return filteredAndSortedCustomers.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAndSortedCustomers, startIndex]);

  // Selected customer object derived dynamically
  const activeCustomer = useMemo(() => {
    if (!selectedCustomerEmail) return null;
    return customers.find(c => c.email.toLowerCase() === selectedCustomerEmail.toLowerCase()) || null;
  }, [customers, selectedCustomerEmail]);

  // Filter orders under customer details Orders Tab
  const activeCustomerFilteredOrders = useMemo(() => {
    if (!activeCustomer) return [];
    return activeCustomer.orders.filter((order) => {
      const matchStatus = innerOrderStatus === "All" || order.orderStatus === innerOrderStatus;
      const matchSearch = order.invoiceNo.toLowerCase().includes(innerOrderSearch.toLowerCase()) ||
        order.items.some(it => it.productName.toLowerCase().includes(innerOrderSearch.toLowerCase()));
      return matchStatus && matchSearch;
    });
  }, [activeCustomer, innerOrderStatus, innerOrderSearch]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Helper sorting columns click
  const handleSortToggle = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  // Export Customer list to CSV format
  const handleExportCSV = () => {
    const headers = ["Customer ID", "Name", "Email", "Phone", "Segment", "Status", "Total Spent (BDT)", "Total Orders", "AOV", "Registration Date"];
    
    const rows = filteredAndSortedCustomers.map(c => [
      c.id,
      `"${c.name.replace(/"/g, '""')}"`,
      c.email,
      c.phone,
      c.segment,
      c.status,
      c.totalSpent,
      c.totalOrders,
      c.averageOrderValue,
      c.registrationDate ? new Date(c.registrationDate).toLocaleDateString() : ""
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `elitehub_customers_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    triggerToast("Successfully exported customer database to CSV!");
  };

  // Block or unblock a customer profile
  const handleToggleBlock = (customer: CustomerProfile) => {
    const nextStatus = customer.status === "Active" ? "Blocked" : "Active";
    
    // Save state
    setPreferences(prev => ({
      ...prev,
      [customer.email.toLowerCase()]: {
        ...prev[customer.email.toLowerCase()],
        status: nextStatus,
        activities: [
          ...(prev[customer.email.toLowerCase()]?.activities || customer.activities),
          {
            id: `act-status-${Date.now()}`,
            type: "status",
            action: `Admin marked account as ${nextStatus}`,
            timestamp: new Date().toISOString()
          }
        ]
      }
    }));

    triggerToast(`Customer ${customer.name} is now ${nextStatus === "Blocked" ? "Blocked 🚫" : "Active ✅"}`);
  };

  // Admin open Edit Form
  const handleOpenEditModal = (customer: CustomerProfile) => {
    setEditForm({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      segment: customer.segment,
      status: customer.status,
      registrationDate: customer.registrationDate,
      isManualOverride: customer.segment !== "New" // If custom override
    });
    setIsEditModalOpen(true);
  };

  // Helper to perform live writes to Supabase
  const performLiveWrite = async (email: string, updates: any) => {
    if (!isLiveWriteEnabled || !supabaseUrl || !supabaseAnonKey) return;
    try {
      const client = createClient(supabaseUrl, supabaseAnonKey);
      const cleanUpdates: any = {};
      if (updates.name !== undefined) cleanUpdates.name = updates.name;
      if (updates.phone !== undefined) cleanUpdates.phone = updates.phone;
      if (updates.status !== undefined) cleanUpdates.status = updates.status;
      if (updates.segment !== undefined) cleanUpdates.customer_type = updates.segment;

      const { error } = await client
        .from("customers")
        .update(cleanUpdates)
        .eq("email", email);

      if (error) {
        addLog(`⚠️ Live Write Failed: ${error.message}`);
      } else {
        addLog(`🔌 [Live Write] Synced profile changes to Supabase for ${email}`);
        updateDbStats(client);
      }
    } catch (e: any) {
      addLog(`⚠️ Live Write Error: ${e.message}`);
    }
  };

  // Admin submits modified profile
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const emailKey = editForm.email.trim().toLowerCase();

    // Perform live Supabase write if enabled
    performLiveWrite(emailKey, {
      name: editForm.name,
      phone: editForm.phone,
      status: editForm.status,
      segment: editForm.isManualOverride ? editForm.segment : undefined
    });

    // 1. Save overrides state
    setPreferences(prev => ({
      ...prev,
      [emailKey]: {
        ...prev[emailKey],
        name: editForm.name,
        phone: editForm.phone,
        status: editForm.status,
        registrationDate: editForm.registrationDate,
        segment: editForm.isManualOverride ? editForm.segment : undefined,
        activities: [
          ...(prev[emailKey]?.activities || []),
          {
            id: `act-edit-${Date.now()}`,
            type: "system",
            action: "Admin updated customer credentials and settings",
            timestamp: new Date().toISOString()
          }
        ]
      }
    }));

    // Cascade Name & Phone to actual orders lists
    const currentOrders = getStoredOrders();
    const updatedOrders = currentOrders.map((o) => {
      if (o.customer && o.customer.email.trim().toLowerCase() === emailKey) {
        return {
          ...o,
          customer: {
            ...o.customer,
            name: editForm.name,
            phone: editForm.phone
          }
        };
      }
      return o;
    });
    saveStoredOrders(updatedOrders);

    setIsEditModalOpen(false);
    triggerToast(`Updated profile information for: ${editForm.name}`);
  };

  // Admin triggers Cascade Delete
  const handleOpenDeleteModal = (customer: CustomerProfile) => {
    setCustomerToDelete(customer);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!customerToDelete) return;
    const emailKey = customerToDelete.email.trim().toLowerCase();

    // Remove configurations
    setPreferences(prev => {
      const copy = { ...prev };
      delete copy[emailKey];
      return copy;
    });

    // Delete corresponding orders cascade
    const currentOrders = getStoredOrders();
    const updatedOrders = currentOrders.filter(
      o => !o.customer || o.customer.email.trim().toLowerCase() !== emailKey
    );
    saveStoredOrders(updatedOrders);

    if (selectedCustomerEmail?.toLowerCase() === emailKey) {
      setSelectedCustomerEmail(null);
    }

    setIsDeleteModalOpen(false);
    setCustomerToDelete(null);
    triggerToast("Customer profile deleted and cascading invoices purged.");
  };

  // Admin adds dynamic Customer Internal Note
  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim() || !activeCustomer) return;

    const emailKey = activeCustomer.email.toLowerCase();
    const currentNotes = activeCustomer.notes;
    
    const newNote: CustomerNote = {
      id: `note-${Date.now()}`,
      text: newNoteText.trim(),
      createdAt: new Date().toISOString(),
      author: "Administrator"
    };

    const newActivity: ActivityEvent = {
      id: `act-note-${Date.now()}`,
      type: "note",
      action: `Added administrative note: "${newNoteText.trim().slice(0, 30)}..."`,
      timestamp: new Date().toISOString()
    };

    setPreferences(prev => ({
      ...prev,
      [emailKey]: {
        ...prev[emailKey],
        notes: [newNote, ...currentNotes],
        activities: [newActivity, ...(prev[emailKey]?.activities || activeCustomer.activities)]
      }
    }));

    setNewNoteText("");
    triggerToast("Saved administrative note!");
  };

  // Admin deletes internal note
  const handleDeleteNote = (noteId: string) => {
    if (!activeCustomer) return;
    const emailKey = activeCustomer.email.toLowerCase();
    const nextNotes = activeCustomer.notes.filter(n => n.id !== noteId);

    setPreferences(prev => ({
      ...prev,
      [emailKey]: {
        ...prev[emailKey],
        notes: nextNotes
      }
    }));
    triggerToast("Removed administrative memo.");
  };

  // Admin adds shipping address
  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressForm.address.trim() || !activeCustomer) return;

    const emailKey = activeCustomer.email.toLowerCase();
    const updatedAddresses = activeCustomer.addresses.map(a => {
      if (addressForm.is_default) {
        return { ...a, is_default: false };
      }
      return a;
    });

    const newAddr: ShippingAddress = {
      id: `addr-${Date.now()}`,
      address: addressForm.address.trim(),
      city: addressForm.city.trim() || "Dhaka",
      postal_code: addressForm.postal_code.trim() || "1212",
      is_default: addressForm.is_default
    };

    setPreferences(prev => ({
      ...prev,
      [emailKey]: {
        ...prev[emailKey],
        addresses: [...updatedAddresses, newAddr],
        activities: [
          ...(prev[emailKey]?.activities || activeCustomer.activities),
          {
            id: `act-addr-${Date.now()}`,
            type: "system",
            action: `Added delivery address: ${newAddr.address}, ${newAddr.city}`,
            timestamp: new Date().toISOString()
          }
        ]
      }
    }));

    setAddressForm({ address: "", city: "", postal_code: "", is_default: false });
    setIsAddressFormOpen(false);
    triggerToast("Delivery address stored successfully!");
  };

  // Remove address
  const handleDeleteAddress = (addrId: string) => {
    if (!activeCustomer) return;
    const emailKey = activeCustomer.email.toLowerCase();
    const nextAddresses = activeCustomer.addresses.filter(a => a.id !== addrId);
    
    // Maintain default address constraint
    if (nextAddresses.length > 0 && !nextAddresses.some(a => a.is_default)) {
      nextAddresses[0].is_default = true;
    }

    setPreferences(prev => ({
      ...prev,
      [emailKey]: {
        ...prev[emailKey],
        addresses: nextAddresses
      }
    }));
    triggerToast("Removed shipping destination card.");
  };

  // Make default address
  const handleSetDefaultAddress = (addrId: string) => {
    if (!activeCustomer) return;
    const emailKey = activeCustomer.email.toLowerCase();
    const nextAddresses = activeCustomer.addresses.map(a => ({
      ...a,
      is_default: a.id === addrId
    }));

    setPreferences(prev => ({
      ...prev,
      [emailKey]: {
        ...prev[emailKey],
        addresses: nextAddresses
      }
    }));
    triggerToast("Default delivery destination changed!");
  };

  // Date styling formatters
  const formatDateTime = (dateStr: string) => {
    if (!dateStr) return "Never";
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const formatDateShort = (dateStr: string) => {
    if (!dateStr) return "Never";
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  const getSegmentStyles = (segment: "VIP" | "Returning" | "New") => {
    switch (segment) {
      case "VIP":
        return "border-rose-200 text-rose-700 bg-rose-50";
      case "Returning":
        return "border-indigo-200 text-indigo-700 bg-indigo-50";
      case "New":
        return "border-emerald-200 text-emerald-700 bg-emerald-50";
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Toast Alert Box */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-brand-black text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 border border-brand-orange/30 animate-in slide-in-from-bottom duration-300">
          <Check className="w-5 h-5 text-brand-orange shrink-0" />
          <span className="text-[12px] font-bold tracking-wide uppercase">{toastMessage}</span>
        </div>
      )}

      {/* Stats Cards Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Total Active Customers"
          value={kpis.activeCount}
          description={
            <div className="flex items-center gap-1.5 mt-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-500"></span>
              <span className="text-gray-400 font-medium">Out of {kpis.totalCount} total users</span>
            </div>
          }
          icon={<Users className="w-6 h-6" />}
          iconBgClass="bg-blue-50"
          iconTextClass="text-blue-600"
        />

        <StatCard
          label="VIP Segment Size"
          value={kpis.vipCount}
          description={
            <div className="flex items-center gap-1.5 mt-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
              <span className="text-rose-500 font-black uppercase text-[10px] tracking-wider">Top LTV Customers</span>
            </div>
          }
          icon={<TrendingUp className="w-6 h-6" />}
          iconBgClass="bg-rose-50"
          iconTextClass="text-rose-600"
        />

        <StatCard
          label="Customer Lifetime Value"
          value={`${kpis.overallRevenue.toLocaleString()} BDT`}
          description={
            <div className="flex items-center gap-1.5 mt-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-500"></span>
              <span className="text-green-600 font-bold">Accumulated gross turnover</span>
            </div>
          }
          icon={<DollarSign className="w-6 h-6" />}
          iconBgClass="bg-green-50"
          iconTextClass="text-green-600"
        />

        <StatCard
          label="Avg Customer Sales Index"
          value={`${kpis.avgSpentPerCustomer.toLocaleString()} BDT`}
          description={
            <div className="flex items-center gap-1.5 mt-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-purple-500"></span>
              <span className="text-purple-600 font-bold">Standard customer spent index</span>
            </div>
          }
          icon={<ShoppingBag className="w-6 h-6" />}
          iconBgClass="bg-purple-50"
          iconTextClass="text-purple-600"
        />
      </div>

      {/* Split Grid Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        
        {/* Main Directory panel: spans 3 columns */}
        <div className={`xl:col-span-3 space-y-6 rounded-[8px] ${activeCustomer ? "xl:col-span-2.5" : "xl:col-span-4"}`}>
          <div className="bg-white border border-gray-200 p-8 shadow-sm rounded-[8px]">
            
            {/* Header controls and title */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-6 mb-6">
              <div>
                <h2 className="font-black text-lg uppercase tracking-widest text-brand-black flex items-center gap-2">
                  <Award className="w-5 h-5 text-brand-orange" />
                  Customers Management System
                </h2>
                <p className="text-[11px] text-gray-400 font-medium mt-0.5">
                  Browse profiles, manage shipping destinations, track metrics, and export data.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  onClick={handleExportCSV}
                  className="flex items-center gap-2 bg-gray-50 border border-gray-200 px-4 py-2 text-[11px] font-black uppercase tracking-wider text-gray-600 hover:bg-brand-black hover:text-white hover:border-brand-black transition-all cursor-pointer rounded-[6px]"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              </div>
            </div>

            {/* Complex Filters Panel */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3.5 bg-gray-50/50 p-4 border border-gray-200/60 mb-6">
              
              {/* Filter 1: Segment Dropdown */}
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase tracking-widest text-gray-400">Segment Class</label>
                <div className="bg-white border border-gray-200 px-2.5 py-1.5 flex items-center rounded-xl">
                  <select
                    value={selectedSegment}
                    onChange={(e) => setSelectedSegment(e.target.value as any)}
                    className="w-full bg-transparent text-[11px] font-bold uppercase tracking-wider text-gray-600 outline-none cursor-pointer rounded-xl"
                  >
                    <option value="All">All Segments</option>
                    <option value="VIP">VIP Elite</option>
                    <option value="Returning">Returning</option>
                    <option value="New">New Users</option>
                  </select>
                </div>
              </div>

              {/* Filter 2: Account Status */}
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase tracking-widest text-gray-400">Account Status</label>
                <div className="bg-white border border-gray-200 px-2.5 py-1.5 flex items-center rounded-xl">
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value as any)}
                    className="w-full bg-transparent text-[11px] font-bold uppercase tracking-wider text-gray-600 outline-none cursor-pointer rounded-xl"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Active">Active Account</option>
                    <option value="Blocked">Blocked Account</option>
                  </select>
                </div>
              </div>

              {/* Filter 3: Spending Range */}
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase tracking-widest text-gray-400">Total Spent Range</label>
                <div className="bg-white border border-gray-200 px-2.5 py-1.5 flex items-center rounded-xl">
                  <select
                    value={spendingFilter}
                    onChange={(e) => setSpendingFilter(e.target.value as any)}
                    className="w-full bg-transparent text-[11px] font-bold uppercase tracking-wider text-gray-600 outline-none cursor-pointer rounded-xl"
                  >
                    <option value="All">Any Spending</option>
                    <option value="Low">Under 3,000 BDT</option>
                    <option value="Mid">3,000 - 10,000 BDT</option>
                    <option value="High">Over 10,000 BDT</option>
                  </select>
                </div>
              </div>

              {/* Filter 4: Order Count */}
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase tracking-widest text-gray-400">Order Count Range</label>
                <div className="bg-white border border-gray-200 px-2.5 py-1.5 flex items-center rounded-xl">
                  <select
                    value={orderCountFilter}
                    onChange={(e) => setOrderCountFilter(e.target.value as any)}
                    className="w-full bg-transparent text-[11px] font-bold uppercase tracking-wider text-gray-600 outline-none cursor-pointer rounded-xl"
                  >
                    <option value="All">Any Frequency</option>
                    <option value="1">Exactly 1 Order</option>
                    <option value="2-5">2 to 5 Orders</option>
                    <option value="6+">6 or More Orders</option>
                  </select>
                </div>
              </div>

              {/* Filter 5: Registration Dates */}
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase tracking-widest text-gray-400">Registration Date</label>
                <div className="bg-white border border-gray-200 px-2.5 py-1.5 flex items-center rounded-xl">
                  <select
                    value={timeFilter}
                    onChange={(e) => setTimeFilter(e.target.value as any)}
                    className="w-full bg-transparent text-[11px] font-bold uppercase tracking-wider text-gray-600 outline-none cursor-pointer rounded-xl"
                  >
                    <option value="All">All Time</option>
                    <option value="30days">Last 30 Days</option>
                    <option value="90days">Last 90 Days</option>
                    <option value="1year">Last 1 Year</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Keyword Search & Reset Button */}
            <div className="flex flex-col sm:flex-row gap-3.5 mb-6">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by ID, Name, Email or Phone Number..."
                  className="w-full bg-gray-50 border border-gray-200 pl-10 pr-4 py-2.5 text-[11px] font-bold uppercase tracking-widest outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all placeholder:text-gray-400 text-black rounded-xl"
                />
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              </div>
              
              {(searchQuery || selectedSegment !== "All" || selectedStatus !== "All" || spendingFilter !== "All" || orderCountFilter !== "All" || timeFilter !== "All") && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedSegment("All");
                    setSelectedStatus("All");
                    setSpendingFilter("All");
                    setOrderCountFilter("All");
                    setTimeFilter("All");
                  }}
                  className="px-5 py-2.5 border border-dashed border-red-300 text-red-500 hover:bg-red-50 text-[10px] font-black uppercase tracking-wider transition-colors rounded-xl"
                >
                  Clear Filters
                </button>
              )}
            </div>

            {/* Customers Table representation */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th
                      onClick={() => handleSortToggle("name")}
                      className="pb-4 font-black text-[10px] uppercase tracking-widest text-gray-400 cursor-pointer hover:text-brand-orange select-none transition-colors"
                    >
                      <div className="flex items-center gap-1.5">
                        Customer Info {sortField === "name" && (sortDirection === "asc" ? "▲" : "▼")}
                      </div>
                    </th>
                    <th className="pb-4 font-black text-[10px] uppercase tracking-widest text-gray-400">
                      Contact Details
                    </th>
                    <th className="pb-4 font-black text-[10px] uppercase tracking-widest text-gray-400 text-center">
                      Segment
                    </th>
                    <th className="pb-4 font-black text-[10px] uppercase tracking-widest text-gray-400 text-center">
                      Status
                    </th>
                    <th
                      onClick={() => handleSortToggle("totalOrders")}
                      className="pb-4 font-black text-[10px] uppercase tracking-widest text-gray-400 text-center cursor-pointer hover:text-brand-orange select-none transition-colors"
                    >
                      <div className="flex items-center justify-center gap-1.5">
                        Orders {sortField === "totalOrders" && (sortDirection === "asc" ? "▲" : "▼")}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSortToggle("totalSpent")}
                      className="pb-4 font-black text-[10px] uppercase tracking-widest text-gray-400 text-right cursor-pointer hover:text-brand-orange select-none transition-colors"
                    >
                      <div className="flex items-center justify-end gap-1.5">
                        Spent {sortField === "totalSpent" && (sortDirection === "asc" ? "▲" : "▼")}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSortToggle("lastOrderDate")}
                      className="pb-4 font-black text-[10px] uppercase tracking-widest text-gray-400 text-right cursor-pointer hover:text-brand-orange select-none transition-colors"
                    >
                      <div className="flex items-center justify-end gap-1.5">
                        Last Order {sortField === "lastOrderDate" && (sortDirection === "asc" ? "▲" : "▼")}
                      </div>
                    </th>
                    <th className="pb-4 font-black text-[10px] uppercase tracking-widest text-gray-400 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedCustomers.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-16 text-center">
                        <div className="flex flex-col items-center justify-center text-gray-400">
                          <Users className="w-10 h-10 mb-3 text-gray-300" />
                          <p className="text-[12px] font-black uppercase tracking-wider">No matching customer profiles.</p>
                          <p className="text-[10px] font-medium mt-1">Try resetting filters or checking your spelling.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedCustomers.map((customer) => (
                      <tr
                        key={customer.email}
                        onClick={() => {
                          setSelectedCustomerEmail(customer.email);
                          setDetailsTab("overview");
                        }}
                        className={`border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors cursor-pointer ${
                          selectedCustomerEmail?.toLowerCase() === customer.email.toLowerCase() ? "bg-orange-50/25" : ""
                        }`}
                      >
                        {/* Name + Avatar */}
                        <td className="py-4 pl-1">
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-[11px] ${
                              customer.segment === "VIP" 
                                ? "bg-rose-100 text-rose-800"
                                : customer.segment === "Returning"
                                  ? "bg-indigo-100 text-indigo-800"
                                  : "bg-emerald-100 text-emerald-800"
                            }`}>
                              {customer.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <p className="font-bold text-[13px] text-brand-black">{customer.name}</p>
                                {customer.segment === "VIP" && (
                                  <Star className="w-3.5 h-3.5 fill-rose-500 text-rose-500 shrink-0" />
                                )}
                              </div>
                              <span className="font-mono text-[9px] text-gray-400 uppercase tracking-wider font-bold">
                                {customer.id}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Contacts */}
                        <td className="py-4 text-[11px] text-gray-500">
                          <div className="flex items-center gap-1.5">
                            <Mail className="w-3 h-3 text-gray-400 shrink-0" />
                            <span className="font-medium text-gray-700">{customer.email}</span>
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <Phone className="w-3 h-3 text-gray-400 shrink-0" />
                            <span className="font-mono font-semibold text-gray-600">{customer.phone}</span>
                          </div>
                        </td>

                        {/* Segment badge */}
                        <td className="py-4 text-center">
                          <span className={`inline-block px-2.5 py-1 text-[8px] font-black uppercase tracking-widest border rounded-md ${getSegmentStyles(customer.segment)}`}>
                            {customer.segment}
                          </span>
                        </td>

                        {/* Status dot */}
                        <td className="py-4 text-center">
                          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[6px] text-[9px] font-black uppercase tracking-wider ${
                            customer.status === "Active" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${customer.status === "Active" ? "bg-green-500" : "bg-red-500"}`}></span>
                            {customer.status}
                          </span>
                        </td>

                        {/* Order Frequency */}
                        <td className="py-4 text-center font-mono font-bold text-[12px] text-brand-black">
                          {customer.totalOrders}
                        </td>

                        {/* Spent */}
                        <td className="py-4 text-right font-mono font-bold text-[12px] text-brand-black">
                          {customer.totalSpent.toLocaleString()} BDT
                        </td>

                        {/* Last order date */}
                        <td className="py-4 text-right text-[11px] text-gray-500">
                          {customer.lastOrderDate ? (
                            <span className="font-medium text-gray-700">{formatDateShort(customer.lastOrderDate)}</span>
                          ) : (
                            <span className="text-gray-400 italic">Never</span>
                          )}
                        </td>

                        {/* Table actions */}
                        <td className="py-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-end gap-1">
                            <button
                              onClick={() => {
                                setSelectedCustomerEmail(customer.email);
                                setDetailsTab("overview");
                              }}
                              className="p-1.5 text-gray-400 hover:text-brand-orange hover:bg-gray-100 rounded-[5px] transition-all"
                              title="Inspect Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleOpenEditModal(customer)}
                              className="p-1.5 text-gray-400 hover:text-brand-black hover:bg-gray-100 rounded-[5px] transition-all"
                              title="Edit Credentials"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleToggleBlock(customer)}
                              className={`p-1.5 rounded-[5px] transition-all ${
                                customer.status === "Active" 
                                  ? "text-gray-400 hover:text-red-500 hover:bg-red-50" 
                                  : "text-red-500 hover:text-green-500 hover:bg-green-50"
                              }`}
                              title={customer.status === "Active" ? "Block Account" : "Unblock Account"}
                            >
                              {customer.status === "Active" ? <Ban className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                            </button>
                            <button
                              onClick={() => handleOpenDeleteModal(customer)}
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-[5px] transition-all"
                              title="Delete Cascadingly"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination widgets */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-gray-100 mt-6 pt-6">
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                  Showing <span className="text-gray-700">{startIndex + 1}</span> to <span className="text-gray-700">{Math.min(startIndex + itemsPerPage, totalItems)}</span> of <span className="text-gray-700">{totalItems}</span> Customers
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    className="p-2 border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-transparent rounded transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {Array.from({ length: totalPages }).map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentPage(idx + 1)}
                      className={`w-8 h-8 text-[11px] font-black rounded transition-colors ${
                        currentPage === idx + 1
                          ? "bg-brand-black text-white"
                          : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    className="p-2 border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-transparent rounded transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>


        </div>

        {/* Selected Customer Detailed Inspector pane: Spans 1 column when active */}
        {activeCustomer && (
          <div className="xl:col-span-1 space-y-6 rounded-[8px]">
            <div className="bg-white border-2 border-brand-black p-8 shadow-md flex flex-col h-full animate-in slide-in-from-right duration-300 rounded-[8px]">
              
              {/* Profile Card Header */}
              <div className="flex justify-between items-start mb-6 pb-6 border-b border-gray-100">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap gap-1.5">
                    <span className={`inline-block px-2 py-0.5 text-[8px] font-black uppercase tracking-widest border rounded-md ${getSegmentStyles(activeCustomer.segment)}`}>
                      {activeCustomer.segment}
                    </span>
                    <span className={`inline-block px-2 py-0.5 text-[8px] font-black uppercase tracking-widest border rounded-md ${
                      activeCustomer.status === "Active" ? "bg-green-50 text-green-700 border-green-200" : "bg-red-50 text-red-700 border-red-200"
                    }`}>
                      {activeCustomer.status}
                    </span>
                  </div>
                  <h3 className="font-black text-lg text-brand-black uppercase tracking-tight">
                    {activeCustomer.name}
                  </h3>
                  <p className="font-mono text-[10px] text-gray-400 font-bold">{activeCustomer.id}</p>
                </div>
                <button
                  onClick={() => setSelectedCustomerEmail(null)}
                  className="text-gray-400 hover:text-black p-1 hover:bg-gray-100 transition-all rounded"
                  title="Collapse Details Pane"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Multi-Tab Buttons */}
              <div className="flex border-b border-gray-200 mb-6 gap-1 overflow-x-auto">
                {(["overview", "orders", "addresses", "notes"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setDetailsTab(tab)}
                    className={`flex-1 pb-2.5 text-center text-[10px] font-black uppercase tracking-widest border-b-2 transition-all ${
                      detailsTab === tab
                        ? "border-brand-black text-brand-black"
                        : "border-transparent text-gray-400 hover:text-gray-700"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Tab Contents */}
              <div className="flex-1 space-y-6">
                
                {/* 1. OVERVIEW TAB */}
                {detailsTab === "overview" && (
                  <div className="space-y-6">
                    
                    {/* Basic Meta Grid */}
                    <div className="bg-gray-50 border border-gray-200/60 p-5 space-y-4">
                      <div className="flex items-center gap-3 text-[11px]">
                        <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                        <span className="font-semibold text-gray-700 select-all truncate">{activeCustomer.email}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px]">
                        <Phone className="w-4 h-4 text-gray-400 shrink-0" />
                        <span className="font-mono font-bold text-gray-700 select-all">{activeCustomer.phone}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px]">
                        <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                        <div>
                          <p className="text-[9px] font-black uppercase text-gray-400 tracking-wider">Registered Since</p>
                          <span className="font-bold text-gray-700">{formatDateShort(activeCustomer.registrationDate)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Stats Blocks */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-gray-50 border border-gray-200/50 p-4 text-center rounded">
                        <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Total Spent</p>
                        <p className="font-mono font-black text-[13px] text-brand-black mt-1">
                          {activeCustomer.totalSpent.toLocaleString()} BDT
                        </p>
                      </div>
                      <div className="bg-gray-50 border border-gray-200/50 p-4 text-center rounded">
                        <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Total Invoices</p>
                        <p className="font-mono font-black text-[13px] text-brand-black mt-1">
                          {activeCustomer.totalOrders}
                        </p>
                      </div>
                      <div className="bg-gray-50 border border-gray-200/50 p-4 text-center rounded">
                        <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Average Order Value</p>
                        <p className="font-mono font-black text-[13px] text-brand-orange mt-1">
                          {activeCustomer.averageOrderValue.toLocaleString()} BDT
                        </p>
                      </div>
                      <div className="bg-gray-50 border border-gray-200/50 p-4 text-center rounded">
                        <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Last Purchase</p>
                        <p className="font-mono font-black text-[11px] text-brand-black mt-1 truncate">
                          {activeCustomer.lastOrderDate ? formatDateShort(activeCustomer.lastOrderDate) : "Never"}
                        </p>
                      </div>
                    </div>

                    {/* Admin Actions */}
                    <div className="space-y-2 border-t border-gray-100 pt-4">
                      <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2">Account Control Panel</p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleOpenEditModal(activeCustomer)}
                          className="flex-1 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-brand-black text-[10px] font-black uppercase tracking-widest transition-colors flex items-center justify-center gap-1.5 rounded-[6px]"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          Edit Info
                        </button>
                        <button
                          onClick={() => handleToggleBlock(activeCustomer)}
                          className={`flex-1 py-2 border text-[10px] font-black uppercase tracking-widest transition-colors flex items-center justify-center gap-1.5 rounded-[6px] ${
                            activeCustomer.status === "Active"
                              ? "border-red-200 text-red-600 bg-red-50 hover:bg-red-100/70"
                              : "border-green-200 text-green-600 bg-green-50 hover:bg-green-100/70"
                          }`}
                        >
                          {activeCustomer.status === "Active" ? (
                            <>
                              <Ban className="w-3.5 h-3.5" />
                              Block User
                            </>
                          ) : (
                            <>
                              <Unlock className="w-3.5 h-3.5" />
                              Activate
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Quick Activity Timeline */}
                    <div className="border-t border-gray-100 pt-4 space-y-3">
                      <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5 text-brand-orange animate-pulse" />
                        Dynamic Activity Log
                      </p>
                      <div className="space-y-3 max-h-[160px] overflow-y-auto pr-1 text-[11px]">
                        {activeCustomer.activities.map((act) => (
                          <div key={act.id} className="flex gap-2 border-l-2 border-gray-200 pl-3 py-0.5 relative">
                            <span className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-gray-300"></span>
                            <div>
                              <p className="font-semibold text-gray-700 leading-normal">{act.action}</p>
                              <span className="text-[9px] text-gray-400 font-medium">{formatDateTime(act.timestamp)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. ORDERS TAB */}
                {detailsTab === "orders" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">Order Logs ({activeCustomerFilteredOrders.length})</p>
                      
                      {/* Filter by status inside Details panel */}
                      <select
                        value={innerOrderStatus}
                        onChange={(e) => setInnerOrderStatus(e.target.value as any)}
                        className="bg-transparent border border-gray-200 px-1 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-600 outline-none"
                      >
                        <option value="All">All Status</option>
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>

                    {/* Inner Search bar */}
                    <div className="relative">
                      <input
                        type="text"
                        value={innerOrderSearch}
                        onChange={(e) => setInnerOrderSearch(e.target.value)}
                        placeholder="Search invoice or items..."
                        className="w-full bg-gray-50 border border-gray-200 pl-8 pr-3 py-1.5 text-[10px] font-bold uppercase outline-none focus:border-brand-black text-black"
                      />
                      <Search className="w-3 h-3 text-gray-400 absolute left-2.5 top-2.5" />
                    </div>

                    <div className="space-y-3.5 max-h-[440px] overflow-y-auto pr-1">
                      {activeCustomerFilteredOrders.length === 0 ? (
                        <p className="text-center text-[11px] font-bold text-gray-400 py-8 uppercase tracking-widest">No order invoices matched.</p>
                      ) : (
                        activeCustomerFilteredOrders.map((order) => (
                          <div
                            key={order.id}
                            onClick={() => setInspectedOrder(order)}
                            className="border border-gray-150 p-4 hover:border-brand-orange hover:bg-orange-50/5 cursor-pointer transition-all flex flex-col justify-between rounded group"
                            title="Click to view full integrated invoice specs"
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-[11px] font-black text-brand-black group-hover:text-brand-orange transition-colors">
                                {order.invoiceNo}
                              </span>
                              <span className={`px-2 py-0.5 text-[8px] font-black uppercase tracking-wider border rounded-[6px] ${
                                order.orderStatus === "Delivered"
                                  ? "border-green-200 text-green-700 bg-green-50"
                                  : order.orderStatus === "Cancelled"
                                    ? "border-red-200 text-red-700 bg-red-50"
                                    : "border-orange-200 text-orange-700 bg-orange-50"
                              }`}>
                                {order.orderStatus}
                              </span>
                            </div>

                            <div className="flex items-center justify-between text-[11px] font-medium text-gray-500 mb-2">
                              <span>{formatDateShort(order.date)}</span>
                              <span className={`font-semibold ${order.paymentStatus === "Paid" ? "text-green-600" : "text-amber-600"}`}>
                                {order.paymentStatus}
                              </span>
                            </div>

                            <div className="flex justify-between items-center border-t border-dashed border-gray-100 pt-2 text-[12px] font-black">
                              <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider">Total Charge</span>
                              <span className="text-brand-black">{order.total.toLocaleString()} BDT</span>
                            </div>

                            <div className="mt-2 text-right opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-end gap-1 text-brand-orange font-bold text-[9px] uppercase tracking-wider">
                              Inspect Invoice <ArrowRight className="w-3 h-3" />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* 3. ADDRESSES TAB */}
                {detailsTab === "addresses" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">Shipping Cards ({activeCustomer.addresses.length})</p>
                      
                      {!isAddressFormOpen && (
                        <button
                          onClick={() => setIsAddressFormOpen(true)}
                          className="text-[10px] font-black text-brand-orange uppercase tracking-wider flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add Card
                        </button>
                      )}
                    </div>

                    {isAddressFormOpen && (
                      <form onSubmit={handleAddAddress} className="bg-gray-50 border border-gray-200 p-4 space-y-3.5">
                        <div className="flex justify-between items-center border-b border-gray-200 pb-1.5">
                          <span className="text-[10px] font-black uppercase text-brand-black">New Destination</span>
                          <button
                            type="button"
                            onClick={() => setIsAddressFormOpen(false)}
                            className="text-gray-400 hover:text-black"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div>
                          <label className="text-[8px] font-black uppercase text-gray-400 tracking-wider block mb-1">Street Address</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. House 52, Road 11"
                            value={addressForm.address}
                            onChange={(e) => setAddressForm(p => ({ ...p, address: e.target.value }))}
                            className="w-full bg-white border border-gray-200 px-3 py-1.5 text-[11px] font-medium text-black outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[8px] font-black uppercase text-gray-400 tracking-wider block mb-1">City</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Dhaka"
                              value={addressForm.city}
                              onChange={(e) => setAddressForm(p => ({ ...p, city: e.target.value }))}
                              className="w-full bg-white border border-gray-200 px-3 py-1.5 text-[11px] font-medium text-black outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[8px] font-black uppercase text-gray-400 tracking-wider block mb-1">Postal Code</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. 1212"
                              value={addressForm.postal_code}
                              onChange={(e) => setAddressForm(p => ({ ...p, postal_code: e.target.value }))}
                              className="w-full bg-white border border-gray-200 px-3 py-1.5 text-[11px] font-medium text-black outline-none"
                            />
                          </div>
                        </div>

                        <label className="flex items-center gap-2 select-none cursor-pointer pt-1.5">
                          <input
                            type="checkbox"
                            checked={addressForm.is_default}
                            onChange={(e) => setAddressForm(p => ({ ...p, is_default: e.target.checked }))}
                            className="rounded border-gray-300 text-brand-orange focus:ring-brand-orange"
                          />
                          <span className="text-[10px] font-bold uppercase text-gray-500">Set as Primary Address</span>
                        </label>

                        <button
                          type="submit"
                          className="w-full py-2 bg-brand-black text-white hover:bg-brand-orange text-[10px] font-black uppercase tracking-wider transition-colors"
                        >
                          Save Address
                        </button>
                      </form>
                    )}

                    <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                      {activeCustomer.addresses.map((addr) => (
                        <div 
                          key={addr.id}
                          className={`p-4 border rounded flex justify-between gap-3 relative transition-all ${
                            addr.is_default 
                              ? "border-brand-black bg-brand-black/[0.01]" 
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <div className="space-y-1 text-[11px]">
                            <div className="flex items-center gap-2">
                              <MapPin className="w-3.5 h-3.5 text-gray-400" />
                              <span className="font-bold text-gray-800">{addr.address}</span>
                              {addr.is_default && (
                                <span className="px-1.5 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wide bg-brand-black text-white">Default</span>
                              )}
                            </div>
                            <p className="text-gray-500 pl-5 font-medium">{addr.city}, {addr.postal_code}</p>
                          </div>

                          <div className="flex flex-col gap-1 justify-center shrink-0">
                            {!addr.is_default && (
                              <button
                                onClick={() => handleSetDefaultAddress(addr.id)}
                                className="text-[9px] font-black uppercase tracking-wider text-gray-400 hover:text-brand-orange"
                              >
                                Make Default
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteAddress(addr.id)}
                              className="text-[9px] font-black uppercase tracking-wider text-red-400 hover:text-red-600 self-end"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4. NOTES TAB */}
                {detailsTab === "notes" && (
                  <div className="space-y-4">
                    <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">Internal Memos ({activeCustomer.notes.length})</p>
                    
                    <form onSubmit={handleAddNote} className="space-y-2">
                      <textarea
                        required
                        placeholder="Write dynamic memo/internal note about this customer..."
                        value={newNoteText}
                        onChange={(e) => setNewNoteText(e.target.value)}
                        className="w-full min-h-[75px] bg-gray-50 border border-gray-200 p-3 text-[11px] font-medium outline-none focus:border-brand-orange text-black placeholder:text-gray-400"
                      />
                      <button
                        type="submit"
                        className="w-full py-2 bg-brand-black text-white hover:bg-brand-orange text-[10px] font-black uppercase tracking-widest transition-colors"
                      >
                        Add Internal Note
                      </button>
                    </form>

                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                      {activeCustomer.notes.map((note) => (
                        <div key={note.id} className="bg-yellow-50/45 border border-yellow-200/60 p-4 rounded text-[11px] relative">
                          <button
                            onClick={() => handleDeleteNote(note.id)}
                            className="absolute top-3 right-3 text-gray-400 hover:text-red-500"
                            title="Delete Memo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <div className="flex items-center gap-1 text-[9px] font-black uppercase text-amber-800 tracking-wider mb-1">
                            <Clock className="w-3 h-3 text-amber-700" />
                            <span>{note.author} • {formatDateTime(note.createdAt)}</span>
                          </div>
                          <p className="text-gray-700 font-medium whitespace-pre-line leading-relaxed pr-6">{note.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Supabase developer specs console */}
      <div className="bg-white border border-gray-200 p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-gray-100 pb-5 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 rounded-xl">
              <Database className="w-5 h-5 text-indigo-600 animate-pulse" />
            </div>
            <div>
              <h3 className="font-black text-sm uppercase tracking-wider text-brand-black flex items-center gap-2">
                Supabase integration panel
                <span className="text-[10px] bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded font-black tracking-widest uppercase">Live Sync</span>
              </h3>
              <p className="text-[11px] text-gray-400 font-medium">Postgres DDL setup and real-time database synchronizer tool for customer accounts.</p>
            </div>
          </div>

          <div className="flex gap-1.5 border border-gray-200 p-1 bg-gray-50 self-start lg:self-center">
            <button
              onClick={() => setActiveDevTab("live")}
              className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-wider transition-all rounded-xl ${
                activeDevTab === "live"
                  ? "bg-brand-black text-white shadow-sm"
                  : "text-gray-500 hover:text-black"
              }`}
            >
              🔌 Connection Dashboard
            </button>
            <button
              onClick={() => setActiveDevTab("sql")}
              className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-wider transition-all rounded-xl ${
                activeDevTab === "sql"
                  ? "bg-brand-black text-white shadow-sm"
                  : "text-gray-500 hover:text-black"
              }`}
            >
              SQL DDL Script
            </button>
            <button
              onClick={() => setActiveDevTab("sdk")}
              className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-wider transition-all rounded-xl ${
                activeDevTab === "sdk"
                  ? "bg-brand-black text-white shadow-sm"
                  : "text-gray-500 hover:text-black"
              }`}
            >
              TS SDK Integration
            </button>
          </div>
        </div>

        {activeDevTab === "live" && (
          <div className="space-y-6">
            {/* Bengali Guide and Status Banner */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="col-span-2 bg-slate-50 border border-slate-200 p-5 space-y-2">
                <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-800 flex items-center gap-1.5">
                  💡 নির্দেশনা (Supabase Setup Instructions)
                </h4>
                <div className="text-[11.5px] text-gray-600 leading-relaxed space-y-1.5 font-medium">
                  <p>
                    ১. প্রথমে পাশের <strong className="text-indigo-600">SQL DDL Script</strong> ট্যাব থেকে কোডটি কপি করুন এবং আপনার Supabase SQL Editor-এ রান করে টেবিলগুলো তৈরি করুন।
                  </p>
                  <p>
                    ২. আপনার Supabase Project Settings &gt; API সেকশন থেকে <strong className="text-indigo-600">Project URL</strong> এবং <strong className="text-indigo-600">anon public key</strong> নিচে প্রদান করে কানেক্ট করুন।
                  </p>
                  <p>
                    ৩. কানেকশন সফল হলে আপনি আপনার লোকাল মক ডাটা সরাসরি Supabase-এ পুশ করতে পারবেন অথবা Supabase থেকে লাইভ ডাটা এই ড্যাশবোর্ডে পুল করতে পারবেন!
                  </p>
                </div>
              </div>

              {/* Status Info Card */}
              <div className="bg-gray-50 border border-gray-200 p-5 flex flex-col justify-between">
                <div>
                  <span className="text-[9px] font-black uppercase tracking-wider text-gray-400 block mb-1">HANDSHAKE STATUS</span>
                  <div className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${
                      supabaseStatus === "connected" ? "bg-emerald-500 animate-ping" :
                      supabaseStatus === "testing" ? "bg-amber-500 animate-pulse" :
                      supabaseStatus === "error" ? "bg-red-500" : "bg-gray-300"
                    }`} />
                    <span className="text-[12px] font-black uppercase tracking-wider text-brand-black">
                      {supabaseStatus === "connected" && "CONNECTED (LIVE)"}
                      {supabaseStatus === "testing" && "CONNECTING..."}
                      {supabaseStatus === "error" && "HANDSHAKE ERROR"}
                      {supabaseStatus === "idle" && "OFFLINE fallback"}
                    </span>
                  </div>
                  {supabaseError && (
                    <p className="text-[10px] font-semibold text-red-600 mt-1.5 bg-red-50 border border-red-100 p-2 leading-relaxed">
                      Error: {supabaseError}
                    </p>
                  )}
                </div>

                <div className="border-t border-gray-200 pt-3.5 mt-3.5">
                  <span className="text-[9px] font-black uppercase tracking-wider text-gray-400 block mb-1">REMOTE ROW COUNT</span>
                  {dbStats ? (
                    <div className="grid grid-cols-2 gap-2 text-[11px] font-mono font-bold text-gray-700">
                      <div>Customers: <span className="text-indigo-600">{dbStats.customersCount}</span></div>
                      <div>Orders: <span className="text-indigo-600">{dbStats.ordersCount}</span></div>
                    </div>
                  ) : (
                    <span className="text-[10px] text-gray-400 italic">No stats. Handshake required.</span>
                  )}
                </div>
              </div>
            </div>

            {/* Credentials Input Fields */}
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              handleSaveCredentials(
                String(formData.get("url") || ""),
                String(formData.get("key") || "")
              );
            }} className="bg-slate-50 border border-slate-150 p-6 space-y-4">
              <h5 className="text-[10px] font-black uppercase tracking-widest text-brand-black border-b border-slate-200 pb-2">
                🔑 Supabase API Gateway Credentials
              </h5>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black uppercase tracking-wider text-gray-400 block mb-1.5">Supabase Project URL</label>
                  <input
                    type="url"
                    name="url"
                    required
                    placeholder="https://your-project-id.supabase.co"
                    defaultValue={supabaseUrl}
                    className="w-full bg-white border border-gray-200 px-3.5 py-2.5 text-[11.5px] font-medium text-black outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black uppercase tracking-wider text-gray-400 block mb-1.5">Anon Public Key (Role: anon)</label>
                  <input
                    type="password"
                    name="key"
                    required
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    defaultValue={supabaseAnonKey}
                    className="w-full bg-white border border-gray-200 px-3.5 py-2.5 text-[11.5px] font-medium text-black outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200/60">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isLiveWriteEnabled}
                    onChange={(e) => toggleLiveWrite(e.target.checked)}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div className="text-left">
                    <span className="text-[10px] font-black uppercase text-brand-black block">Enable Direct Live Write Sync</span>
                    <span className="text-[9px] font-medium text-gray-400 block">Write customer updates directly to Supabase REST tables in real-time</span>
                  </div>
                </label>

                <button
                  type="submit"
                  className="px-6 py-2.5 bg-brand-black text-white hover:bg-indigo-600 transition-colors text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  Save & Handshake
                </button>
              </div>
            </form>

            {/* Sync Controls Panel */}
            <div className="bg-indigo-50/20 border border-indigo-100 p-6 space-y-4">
              <h5 className="text-[10px] font-black uppercase tracking-widest text-indigo-950 flex items-center gap-2 border-b border-indigo-100/70 pb-2">
                <RefreshCw className="w-4 h-4 text-indigo-600" />
                রিয়েল ডাটা সিনক্রোনাইজেশন টুলস (Real Database Sync Tools)
              </h5>

              <p className="text-[11.5px] text-gray-500 font-medium leading-relaxed">
                যেহেতু আপনি রিয়েল ডাটা দিয়ে ফ্রেশ শুরু করতে চান, তাই মক ডাটা দিয়ে ডাটাবেস সীড করার কোনো প্রয়োজন নেই। নিচে থাকা <strong>Pull live data</strong> বাটনে ক্লিক করে সরাসরি আপনার Supabase Postgres ডাটাবেসের রিয়েল রেকর্ডগুলো এই অ্যাডমিন ড্যাশবোর্ডে লোড করতে পারবেন।
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={pullLiveSupabaseData}
                  disabled={supabaseStatus !== "connected"}
                  className="flex-1 px-5 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-[10px] font-black uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Pull live real data from Supabase
                </button>
              </div>
            </div>

            {/* Integration Logs Monitor Terminal */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-wider text-gray-400 px-1">
                <span>Developer Sync Terminal Log</span>
                <button
                  onClick={() => setSyncLogs(["Terminal output cleared."])}
                  className="text-gray-400 hover:text-black uppercase"
                >
                  Clear log
                </button>
              </div>
              <div className="bg-[#1e1e1e] rounded-xl border border-gray-800 p-5 font-mono text-[10.5px] leading-relaxed text-[#d4d4d4] h-[150px] overflow-y-auto space-y-1 scrollbar-thin select-text">
                {syncLogs.map((log, index) => (
                  <div key={index} className="whitespace-pre-wrap border-b border-gray-900 pb-0.5 last:border-0 last:pb-0">
                    <span className="text-indigo-400 font-bold">&gt;&nbsp;</span>
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeDevTab === "sql" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-[11px] font-bold text-gray-400 uppercase tracking-wider px-1">
              <span>Postgres Relational Table Setup (Foreign Keys & Cascade)</span>
              <span className="text-indigo-600 bg-indigo-50 px-2 py-0.5 border border-indigo-100 rounded">Compatible with Supabase SQL Editor</span>
            </div>
            <pre className="bg-[#1e1e1e] text-[#d4d4d4] p-6 rounded-xl font-mono text-[11px] leading-relaxed overflow-x-auto select-all max-h-[350px]">
{`-- 1. Create CUSTOMERS table
CREATE TABLE customers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(50) NOT NULL,
  customer_type VARCHAR(50) DEFAULT 'New' CHECK (customer_type IN ('New', 'Returning', 'VIP')),
  status VARCHAR(50) DEFAULT 'Active' CHECK (status IN ('Active', 'Blocked')),
  total_spent DECIMAL(12, 2) DEFAULT 0.00 NOT NULL,
  total_orders INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Create CUSTOMER_ADDRESSES table
CREATE TABLE customer_addresses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE NOT NULL,
  address VARCHAR(500) NOT NULL,
  city VARCHAR(255) NOT NULL,
  postal_code VARCHAR(20) NOT NULL,
  is_default BOOLEAN DEFAULT false NOT NULL
);

-- 3. Create ORDERS table with foreign key linkage
CREATE TABLE orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  invoice_no VARCHAR(50) UNIQUE NOT NULL,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  total DECIMAL(12, 2) NOT NULL,
  order_status VARCHAR(50) DEFAULT 'Pending' CHECK (order_status IN ('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);`}
            </pre>
          </div>
        )}

        {activeDevTab === "sdk" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-[11px] font-bold text-gray-400 uppercase tracking-wider px-1">
              <span>React Hooks & Supabase Client Query Engine</span>
              <span className="text-indigo-600 bg-indigo-50 px-2 py-0.5 border border-indigo-100 rounded">Type-Safe Client Mappings</span>
            </div>
            <pre className="bg-[#1e1e1e] text-[#d4d4d4] p-6 rounded-xl font-mono text-[11px] leading-relaxed overflow-x-auto select-all max-h-[350px]">
{`import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Fetch customer profiles complete with addresses and order list
export async function getDetailedCustomerProfile(email: string) {
  const { data, error } = await supabase
    .from('customers')
    .select(\`
      id, name, email, phone, customer_type, status, total_spent, total_orders, created_at,
      customer_addresses ( id, address, city, postal_code, is_default ),
      orders ( id, invoice_no, total, order_status, payment_status, date )
    \`)
    .eq('email', email)
    .single();
    
  if (error) throw error;
  return data;
}

// Block / unblock profile state
export async function updateCustomerStatus(email: string, status: 'Active' | 'Blocked') {
  const { error } = await supabase
    .from('customers')
    .update({ status })
    .eq('email', email);
    
  if (error) throw error;
}`}
            </pre>
          </div>
        )}
      </div>

      {/* MODAL 1: Edit Profile Details Form */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white border border-gray-200 p-8 w-full max-w-md shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setIsEditModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-black transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-gray-100 pb-4 mb-6">
              <div className="p-2 bg-orange-50 rounded text-brand-orange">
                <Edit2 className="w-5 h-5" />
              </div>
              <h4 className="font-black text-md uppercase tracking-wider text-brand-black">
                Edit Customer Profile
              </h4>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-5">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-gray-50 border border-gray-200 px-4 py-3 text-[12px] font-medium outline-none focus:border-brand-orange text-black"
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-1.5">
                  Email Identifier (Primary Key)
                </label>
                <input
                  type="email"
                  disabled
                  value={editForm.email}
                  className="w-full bg-gray-100 border border-gray-200 px-4 py-3 text-[12px] font-mono font-medium text-gray-500 outline-none cursor-not-allowed"
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-1.5">
                  Contact Phone
                </label>
                <input
                  type="text"
                  required
                  value={editForm.phone}
                  onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full bg-gray-50 border border-gray-200 px-4 py-3 text-[12px] font-medium outline-none focus:border-brand-orange text-black"
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-1.5">
                  Registration Date
                </label>
                <input
                  type="datetime-local"
                  value={editForm.registrationDate ? editForm.registrationDate.substring(0, 16) : ""}
                  onChange={(e) => setEditForm(prev => ({ ...prev, registrationDate: new Date(e.target.value).toISOString() }))}
                  className="w-full bg-gray-50 border border-gray-200 px-4 py-3 text-[12px] font-medium outline-none focus:border-brand-orange text-black"
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-1.5">
                  Account Status
                </label>
                <select
                  value={editForm.status}
                  onChange={(e) => setEditForm(prev => ({ ...prev, status: e.target.value as any }))}
                  className="w-full bg-gray-50 border border-gray-200 px-4 py-3 text-[12px] font-bold uppercase tracking-wider text-gray-700 outline-none focus:border-brand-orange"
                >
                  <option value="Active">Active Profile</option>
                  <option value="Blocked">Blocked / Suspended</option>
                </select>
              </div>

              <div className="border-t border-gray-100 pt-4 mt-2">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block">
                    Customer Segment Type
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={editForm.isManualOverride}
                      onChange={(e) => setEditForm(prev => ({ 
                        ...prev, 
                        isManualOverride: e.target.checked 
                      }))}
                      className="rounded border-gray-300 text-brand-orange focus:ring-brand-orange"
                    />
                    <span className="text-[10px] font-bold uppercase text-brand-orange tracking-wide">Manual Override</span>
                  </label>
                </div>
                
                <select
                  disabled={!editForm.isManualOverride}
                  value={editForm.segment}
                  onChange={(e) => setEditForm(prev => ({ 
                    ...prev, 
                    segment: e.target.value as any 
                  }))}
                  className="w-full bg-gray-50 border border-gray-200 px-4 py-3 text-[12px] font-bold uppercase tracking-wider text-gray-700 outline-none focus:border-brand-orange disabled:opacity-50 disabled:bg-gray-100"
                >
                  <option value="New">New Customer</option>
                  <option value="Returning">Returning Customer</option>
                  <option value="VIP">VIP Elite Customer</option>
                </select>
              </div>

              <div className="flex gap-3 border-t border-gray-100 pt-6 mt-6">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="flex-1 py-3 border border-gray-200 text-gray-600 text-[11px] font-black uppercase tracking-widest hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-brand-black text-white text-[11px] font-black uppercase tracking-widest hover:bg-brand-orange transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Delete Cascade Confirmation */}
      {isDeleteModalOpen && customerToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white border border-gray-200 p-8 w-full max-w-md shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-black transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-start gap-4 mb-6">
              <div className="p-3 bg-red-50 text-red-600 rounded-full shrink-0">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-black text-md uppercase tracking-wider text-brand-black">
                  Confirm Profile Deletion
                </h4>
                <p className="text-[11px] text-gray-400 font-medium mt-1">This operation cannot be undone.</p>
              </div>
            </div>

            <div className="bg-red-50/50 border border-red-100 p-4 space-y-2 mb-6">
              <p className="text-[12px] font-medium text-red-800 leading-relaxed">
                You are about to delete <span className="font-black uppercase">{customerToDelete.name}</span>.
              </p>
              <p className="text-[11px] text-red-700/80 leading-relaxed">
                As a cascading relational database constraint, this will permanently remove all of their <span className="font-bold">{customerToDelete.orders.length} orders</span> from storage.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="flex-1 py-3 border border-gray-200 text-gray-600 text-[11px] font-black uppercase tracking-widest hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="flex-1 py-3 bg-red-600 text-white text-[11px] font-black uppercase tracking-widest hover:bg-red-700 transition-colors"
              >
                Delete Cascadingly
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: DEEP ORDER DETAILS INTEGRATION OVERLAY */}
      {inspectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white border-2 border-brand-black p-8 w-full max-w-2xl shadow-2xl relative my-8 animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setInspectedOrder(null)}
              className="absolute top-6 right-6 text-gray-400 hover:text-black p-1 hover:bg-gray-100 transition-colors rounded"
              title="Close Invoice Panel"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="border-b border-gray-150 pb-6 mb-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                <span className="text-[10px] font-mono font-black text-brand-orange bg-orange-50 px-2 py-1 rounded border border-orange-200">
                  {inspectedOrder.invoiceNo}
                </span>
                <div className="flex gap-2">
                  <span className={`px-2.5 py-1 text-[9px] font-black uppercase tracking-wider border rounded-[6px] ${
                    inspectedOrder.paymentStatus === "Paid" ? "border-green-200 text-green-700 bg-green-50" : "border-amber-200 text-amber-700 bg-amber-50"
                  }`}>
                    Payment: {inspectedOrder.paymentStatus}
                  </span>
                  <span className={`px-2.5 py-1 text-[9px] font-black uppercase tracking-wider border rounded-[6px] ${
                    inspectedOrder.orderStatus === "Delivered" ? "border-green-200 text-green-700 bg-green-50" : "border-orange-200 text-orange-700 bg-orange-50"
                  }`}>
                    Delivery: {inspectedOrder.orderStatus}
                  </span>
                </div>
              </div>
              <h3 className="font-black text-xl text-brand-black uppercase tracking-tight">Order Invoice Specs</h3>
              <p className="text-[11px] text-gray-400 font-medium mt-1">Placed on {formatDateTime(inspectedOrder.date)}</p>
            </div>

            {/* Main Order Specs details */}
            <div className="space-y-6">
              
              {/* Order Items Table */}
              <div>
                <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2.5">Purchased Items</p>
                <div className="border border-gray-150 rounded overflow-hidden">
                  <div className="bg-gray-50 text-[10px] font-black uppercase text-gray-400 tracking-wider p-3 grid grid-cols-12 gap-3 border-b border-gray-150">
                    <span className="col-span-6">Item details</span>
                    <span className="col-span-2 text-center">Price</span>
                    <span className="col-span-2 text-center">Qty</span>
                    <span className="col-span-2 text-right">Total</span>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {inspectedOrder.items.map((it: OrderItem) => (
                      <div key={it.id} className="p-3 text-[12px] grid grid-cols-12 gap-3 items-center">
                        <div className="col-span-6 flex gap-3 items-center">
                          {it.image && (
                            <img src={it.image} alt={it.productName} className="w-10 h-10 object-cover border border-gray-200 shrink-0" referrerPolicy="no-referrer" />
                          )}
                          <div>
                            <p className="font-bold text-brand-black truncate">{it.productName}</p>
                            <span className="text-[9px] text-gray-400 uppercase font-semibold font-mono">Size: {it.size} | Color: {it.color}</span>
                          </div>
                        </div>
                        <span className="col-span-2 text-center font-mono text-gray-600 font-medium">{it.price.toLocaleString()} BDT</span>
                        <span className="col-span-2 text-center font-mono font-bold text-gray-700">x{it.quantity}</span>
                        <span className="col-span-2 text-right font-mono font-bold text-brand-black">{(it.price * it.quantity).toLocaleString()} BDT</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Invoice Summary and Address */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Shipping Info */}
                <div className="bg-gray-50 border border-gray-200 p-5 space-y-3">
                  <h5 className="text-[10px] font-black uppercase tracking-widest text-brand-black flex items-center gap-1.5 border-b border-gray-200 pb-2">
                    <MapPin className="w-3.5 h-3.5 text-brand-orange" />
                    Delivery Destination
                  </h5>
                  {inspectedOrder.shippingInfo ? (
                    <div className="text-[12px] space-y-1.5">
                      <p className="font-bold text-gray-800">{inspectedOrder.customer?.name}</p>
                      <p className="text-gray-600 font-medium">{inspectedOrder.shippingInfo.address}</p>
                      <p className="text-gray-600 font-semibold">{inspectedOrder.shippingInfo.city}, {inspectedOrder.shippingInfo.postalCode}</p>
                      {inspectedOrder.shippingInfo.notes && (
                        <p className="text-[10px] text-brand-orange font-bold bg-amber-50 border border-amber-200 p-2 mt-2">
                          Memo: "{inspectedOrder.shippingInfo.notes}"
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-gray-400 italic text-[11px]">No delivery details recorded.</p>
                  )}
                </div>

                {/* Subtotal Calculations */}
                <div className="bg-gray-50 border border-gray-200 p-5 space-y-3">
                  <h5 className="text-[10px] font-black uppercase tracking-widest text-brand-black border-b border-gray-200 pb-2">
                    Charges Breakdown
                  </h5>
                  <div className="text-[11px] space-y-2 font-medium">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Subtotal Cost</span>
                      <span className="font-mono text-gray-800">{inspectedOrder.subtotal.toLocaleString()} BDT</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Promo Discount</span>
                      <span className="font-mono text-red-600">- {inspectedOrder.discount.toLocaleString()} BDT</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Logistics Fee</span>
                      <span className="font-mono text-gray-800">+ {inspectedOrder.shippingFee.toLocaleString()} BDT</span>
                    </div>
                    <div className="flex justify-between border-t border-dashed border-gray-200 pt-2.5 text-[13px] font-black text-brand-black">
                      <span>Total Invoice</span>
                      <span className="font-mono text-brand-orange">{inspectedOrder.total.toLocaleString()} BDT</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Timeline Logs */}
              {inspectedOrder.timeline && inspectedOrder.timeline.length > 0 && (
                <div>
                  <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2.5">Logistics Status Timeline</p>
                  <div className="border border-gray-150 p-4 space-y-3 text-[11px]">
                    {inspectedOrder.timeline.map((event) => (
                      <div key={event.id} className="flex justify-between gap-4">
                        <div className="flex gap-2">
                          <span className="font-bold text-gray-800">[{event.status}]</span>
                          <span className="text-gray-600">{event.description}</span>
                        </div>
                        <span className="text-gray-400 font-mono text-[9px] shrink-0">{formatDateTime(event.timestamp)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3 justify-end border-t border-gray-100 pt-6 mt-6">
              <button
                onClick={() => setInspectedOrder(null)}
                className="px-6 py-2.5 bg-brand-black text-white text-[11px] font-black uppercase tracking-widest hover:bg-brand-orange transition-colors cursor-pointer"
              >
                Close Specs
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
