import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  FileDown,
  Printer,
  CheckCircle2,
  AlertCircle,
  Eye,
  Trash2,
  Calendar,
  DollarSign,
  Clock,
  Phone,
  Mail,
  MapPin,
  User,
  FileText,
  Send,
  Undo2,
  Copy,
  RefreshCw,
  X,
  HelpCircle,
  Code,
  ShieldCheck,
} from "lucide-react";
import {
  Order,
  OrderItem,
  Customer,
  ShippingInfo,
  InternalNote,
  TimelineEvent,
  getStoredOrders,
  saveStoredOrders,
  SUPABASE_SCHEMA_SQL,
  SUPABASE_QUERIES_CODE,
} from "../../data/ordersData";
import { StatCard } from "./StatCard";

export function OrdersManager() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [isSqlReferenceOpen, setIsSqlReferenceOpen] = useState(false);

  // Filtering & Pagination state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [paymentFilter, setPaymentFilter] = useState<string>("All");
  const [sortOrder, setSortOrder] = useState<"Newest" | "Oldest">("Newest");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // New Note & Notification state
  const [newNoteText, setNewNoteText] = useState("");
  const [notifType, setNotifType] = useState<"Email" | "SMS">("Email");
  const [notifMessage, setNotifMessage] = useState("");
  const [notifSuccess, setNotifSuccess] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  // Initial Seed & Load
  useEffect(() => {
    setOrders(getStoredOrders());
  }, []);

  // Sync to Local Storage on modification
  const syncOrders = (updatedOrders: Order[]) => {
    setOrders(updatedOrders);
    saveStoredOrders(updatedOrders);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  // 1. Calculations & Stats
  const stats = React.useMemo(() => {
    const totalOrders = orders.length;
    const revenue = orders
      .filter((o) => o.paymentStatus === "Paid")
      .reduce((sum, o) => sum + o.total, 0);
    const pendingOrders = orders.filter(
      (o) => o.orderStatus === "Pending",
    ).length;
    const refundRate =
      totalOrders > 0
        ? (
            (orders.filter((o) => o.paymentStatus === "Refunded").length /
              totalOrders) *
            100
          ).toFixed(1)
        : "0";
    const averageOrderValue =
      totalOrders > 0
        ? Math.round(orders.reduce((sum, o) => sum + o.total, 0) / totalOrders)
        : 0;

    return {
      totalOrders,
      revenue,
      pendingOrders,
      refundRate,
      averageOrderValue,
    };
  }, [orders]);

  // 2. Filter & Sort Logic
  const filteredOrders = React.useMemo(() => {
    let result = [...orders];

    // Search filter
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          o.customer.name.toLowerCase().includes(q) ||
          o.customer.phone.includes(q) ||
          o.customer.email.toLowerCase().includes(q),
      );
    }

    // Status filter
    if (statusFilter !== "All") {
      result = result.filter((o) => o.orderStatus === statusFilter);
    }

    // Payment filter
    if (paymentFilter !== "All") {
      result = result.filter((o) => o.paymentStatus === paymentFilter);
    }

    // Sort order
    result.sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return sortOrder === "Newest" ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [orders, searchQuery, statusFilter, paymentFilter, sortOrder]);

  // 3. Pagination Logic
  const totalPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / itemsPerPage),
  );
  const paginatedOrders = React.useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return filteredOrders.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredOrders, currentPage]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, paymentFilter, sortOrder]);

  // 4. Update Order Status
  const handleUpdateOrderStatus = (
    orderId: string,
    newStatus: Order["orderStatus"],
  ) => {
    const updated = orders.map((o) => {
      if (o.id === orderId) {
        const event: TimelineEvent = {
          id: Date.now().toString(),
          status: newStatus,
          timestamp: new Date().toISOString(),
          description: `Order status updated to ${newStatus}.`,
          actor: "Admin",
        };

        // Auto update payment if delivered and COD
        let pStatus = o.paymentStatus;
        if (
          newStatus === "Delivered" &&
          o.paymentMethod === "Cash on Delivery"
        ) {
          pStatus = "Paid";
        }

        const newOrder = {
          ...o,
          orderStatus: newStatus,
          paymentStatus: pStatus,
          timeline: [...o.timeline, event],
        };

        if (selectedOrder?.id === orderId) {
          setSelectedOrder(newOrder);
        }
        return newOrder;
      }
      return o;
    });

    syncOrders(updated);
    showToast(`Order status updated to ${newStatus}`);
  };

  // 5. Update Payment Status
  const handleUpdatePaymentStatus = (
    orderId: string,
    newStatus: Order["paymentStatus"],
  ) => {
    const updated = orders.map((o) => {
      if (o.id === orderId) {
        const event: TimelineEvent = {
          id: Date.now().toString(),
          status: "Payment Status",
          timestamp: new Date().toISOString(),
          description: `Payment status updated to ${newStatus}.`,
          actor: "Admin",
        };

        const newOrder = {
          ...o,
          paymentStatus: newStatus,
          timeline: [...o.timeline, event],
        };

        if (selectedOrder?.id === orderId) {
          setSelectedOrder(newOrder);
        }
        return newOrder;
      }
      return o;
    });

    syncOrders(updated);
    showToast(`Payment status updated to ${newStatus}`);
  };

  // 6. Delete Order
  const handleDeleteOrder = (orderId: string) => {
    if (
      window.confirm(
        `Are you sure you want to permanently delete Order ${orderId}?`,
      )
    ) {
      const updated = orders.filter((o) => o.id !== orderId);
      syncOrders(updated);
      setSelectedOrder(null);
      showToast(`Order ${orderId} has been deleted.`);
    }
  };

  // 7. Add Internal Note
  const handleAddInternalNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim() || !selectedOrder) return;

    const newNote: InternalNote = {
      id: Date.now().toString(),
      note: newNoteText.trim(),
      timestamp: new Date().toISOString(),
      author: "Super Admin",
    };

    const updated = orders.map((o) => {
      if (o.id === selectedOrder.id) {
        const newOrder = {
          ...o,
          notes: [...o.notes, newNote],
        };
        setSelectedOrder(newOrder);
        return newOrder;
      }
      return o;
    });

    syncOrders(updated);
    setNewNoteText("");
    showToast("Internal note saved successfully");
  };

  // 8. CSV Exporter
  const handleExportCSV = () => {
    const headers = [
      "Order ID",
      "Invoice No",
      "Customer Name",
      "Phone",
      "Email",
      "Subtotal",
      "Discount",
      "Shipping",
      "Total",
      "Order Status",
      "Payment Status",
      "Payment Method",
      "Date",
    ];
    const rows = filteredOrders.map((o) => [
      o.id,
      o.invoiceNo,
      o.customer.name,
      o.customer.phone,
      o.customer.email,
      o.subtotal,
      o.discount,
      o.shippingFee,
      o.total,
      o.orderStatus,
      o.paymentStatus,
      o.paymentMethod,
      new Date(o.date).toLocaleDateString("en-US"),
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [
        headers.join(","),
        ...rows.map((e) => e.map((val) => `"${val}"`).join(",")),
      ].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `elitehub_orders_export_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Exported orders list to CSV");
  };

  // 9. Send Notification (mock)
  const handleSendNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifMessage.trim() || !selectedOrder) return;

    setNotifSuccess(true);
    setTimeout(() => {
      setNotifSuccess(false);
      setNotifMessage("");
      showToast(
        `${notifType} notification sent to ${selectedOrder.customer.name}`,
      );
    }, 1200);
  };

  // Generate notification default template
  useEffect(() => {
    if (selectedOrder) {
      if (notifType === "Email") {
        setNotifMessage(
          `Dear ${selectedOrder.customer.name},\n\nYour Elite Hub order ${selectedOrder.id} status is now: ${selectedOrder.orderStatus.toUpperCase()}.\n\nThank you for shopping with us!\nElite Hub Support Team.`,
        );
      } else {
        setNotifMessage(
          `Elite Hub Order ${selectedOrder.id} is now ${selectedOrder.orderStatus}. Track here: https://elitehub.com.bd/track`,
        );
      }
    }
  }, [selectedOrder, notifType]);

  // Invoice dynamic details
  const printableInvoiceRef = useRef<HTMLDivElement>(null);

  const handlePrintInvoice = () => {
    window.print();
  };

  const getStatusColor = (status: Order["orderStatus"]) => {
    switch (status) {
      case "Pending":
        return "border-orange-200 text-orange-700 bg-orange-50";
      case "Processing":
        return "border-blue-200 text-blue-700 bg-blue-50";
      case "Shipped":
        return "border-indigo-200 text-indigo-700 bg-indigo-50";
      case "Delivered":
        return "border-green-200 text-green-700 bg-green-50";
      case "Cancelled":
        return "border-red-200 text-red-700 bg-red-50";
      default:
        return "border-gray-200 text-gray-700 bg-gray-50";
    }
  };

  const getPaymentStatusColor = (status: Order["paymentStatus"]) => {
    switch (status) {
      case "Paid":
        return "border-green-200 text-green-700 bg-green-50";
      case "Unpaid":
        return "border-red-200 text-red-700 bg-red-50";
      case "Refunded":
        return "border-amber-200 text-amber-700 bg-amber-50";
      default:
        return "border-gray-200 text-gray-700 bg-gray-50";
    }
  };

  return (
    <div className="space-y-8 print:hidden">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-[#0a2540] text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 z-50 animate-in slide-in-from-bottom duration-300 border border-slate-700">
          <CheckCircle2 className="w-5 h-5 text-brand-orange animate-bounce" />
          <span className="text-[12px] font-black uppercase tracking-widest">
            {toastMessage}
          </span>
        </div>
      )}

      {/* Stats Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Total Revenue"
          value={`${stats.revenue.toLocaleString()} BDT`}
          description={
            <span className="text-green-500 font-bold">From Paid orders</span>
          }
          icon={<DollarSign className="w-6 h-6" />}
          iconBgClass="bg-green-50"
          iconTextClass="text-green-600"
        />

        <StatCard
          label="Total Orders"
          value={stats.totalOrders}
          description={
            <span className="text-gray-400 font-medium">Life-time counts</span>
          }
          icon={<FileText className="w-6 h-6" />}
          iconBgClass="bg-blue-50"
          iconTextClass="text-blue-600"
        />

        <StatCard
          label="Pending Verification"
          value={stats.pendingOrders}
          description={
            <span className="text-orange-500 font-bold">
              Awaiting call confirm
            </span>
          }
          icon={<Clock className="w-6 h-6" />}
          iconBgClass="bg-orange-50"
          iconTextClass="text-orange-600"
          valueClass="text-orange-600"
        />

        <StatCard
          label="Refunded Rate"
          value={`${stats.refundRate}%`}
          description={
            <span className="text-gray-400 font-medium">
              Avg Value: {stats.averageOrderValue.toLocaleString()} BDT
            </span>
          }
          icon={<AlertCircle className="w-6 h-6" />}
          iconBgClass="bg-red-50"
          iconTextClass="text-red-600"
          valueClass="text-red-600"
        />
      </div>

      {/* Main Module Layout: List on Left/Center, Info or Supabase link on Right */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Filter Toolbar */}
        <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex flex-col xl:flex-row gap-4 items-center justify-between">
          {/* Search bar */}
          <div className="relative w-full xl:max-w-md">
            <Search className="absolute left-4 top-3.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by Order ID, Customer name, phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-gray-200 pl-11 pr-4 py-3 rounded-xl text-xs font-medium outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all text-black"
            />
          </div>

          {/* Filters selection */}
          <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto justify-start xl:justify-end">
            <div className="flex items-center gap-2 bg-white px-3 py-2 border border-gray-200 rounded-xl">
              <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400">
                Order:
              </span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-[11px] font-bold text-gray-800 focus:outline-none bg-transparent cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="flex items-center gap-2 bg-white px-3 py-2 border border-gray-200 rounded-xl">
              <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400">
                Payment:
              </span>
              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="text-[11px] font-bold text-gray-800 focus:outline-none bg-transparent cursor-pointer"
              >
                <option value="All">All Payments</option>
                <option value="Paid">Paid</option>
                <option value="Unpaid">Unpaid</option>
                <option value="Refunded">Refunded</option>
              </select>
            </div>

            <button
              onClick={() =>
                setSortOrder((prev) =>
                  prev === "Newest" ? "Oldest" : "Newest",
                )
              }
              className="flex items-center gap-2 bg-white px-4 py-2.5 border border-gray-200 rounded-xl text-[11px] font-bold hover:bg-gray-100 transition-colors text-gray-700"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
              <span>Sort: {sortOrder}</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 bg-brand-black text-white px-4 py-2.5 rounded-xl text-[11px] font-bold hover:bg-brand-orange transition-colors uppercase tracking-widest cursor-pointer"
              title="Export to CSV"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>CSV Export</span>
            </button>

            <button
              onClick={() => setIsSqlReferenceOpen((prev) => !prev)}
              className="flex items-center gap-2 bg-blue-50 text-blue-700 hover:bg-blue-100 px-4 py-2.5 rounded-xl text-[11px] font-bold transition-all uppercase tracking-widest border border-blue-200"
              title="Supabase Schema & Queries Reference"
            >
              <Code className="w-3.5 h-3.5" />
              <span>Supabase Schema</span>
            </button>
          </div>
        </div>

        {/* Database Reference Panel (Accordion style) */}
        {isSqlReferenceOpen && (
          <div className="p-6 bg-slate-900 text-slate-300 border-b border-gray-100 font-mono text-xs overflow-x-auto space-y-6 max-h-[400px] overflow-y-auto">
            <div className="flex justify-between items-center bg-slate-800 p-4 rounded-xl text-white">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-green-400" />
                <div>
                  <h4 className="font-bold">
                    Supabase Relational Database Blueprint
                  </h4>
                  <p className="text-[10px] text-slate-400 font-sans">
                    Ready-to-run DDL statements and Javascript CRUD functions
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsSqlReferenceOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <h5 className="font-bold text-white uppercase text-[11px] tracking-widest border-b border-slate-700 pb-2">
                1. Supabase PostgreSQL Tables (DDL)
              </h5>
              <pre className="p-4 bg-slate-950 text-emerald-400 rounded-xl overflow-x-auto text-[11px] leading-relaxed whitespace-pre-wrap">
                {SUPABASE_SCHEMA_SQL}
              </pre>
            </div>

            <div className="space-y-3">
              <h5 className="font-bold text-white uppercase text-[11px] tracking-widest border-b border-slate-700 pb-2">
                2. Supabase JS Client Operations
              </h5>
              <pre className="p-4 bg-slate-950 text-sky-400 rounded-xl overflow-x-auto text-[11px] leading-relaxed whitespace-pre-wrap">
                {SUPABASE_QUERIES_CODE}
              </pre>
            </div>
          </div>
        )}

        {/* Orders Table container */}
        <div className="overflow-x-auto w-full">
          {paginatedOrders.length === 0 ? (
            <div className="p-16 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mb-6">
                <AlertCircle className="w-6 h-6 text-gray-400" />
              </div>
              <h3 className="font-black text-xl uppercase tracking-widest text-[#0a2540] mb-2">
                No Orders Found
              </h3>
              <p className="text-[13px] font-medium text-gray-400 max-w-sm mb-6 leading-relaxed">
                We couldn't find any orders matching your current query or
                filters. Try adjusting your parameters.
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("All");
                  setPaymentFilter("All");
                }}
                className="bg-brand-orange text-white px-6 py-3 text-[11px] font-bold uppercase tracking-widest hover:bg-black transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/25">
                  <th className="p-6 font-bold text-[10px] uppercase tracking-widest text-gray-400">
                    Order ID
                  </th>
                  <th className="p-6 font-bold text-[10px] uppercase tracking-widest text-gray-400">
                    Customer Name
                  </th>
                  <th className="p-6 font-bold text-[10px] uppercase tracking-widest text-gray-400">
                    Phone
                  </th>
                  <th className="p-6 font-bold text-[10px] uppercase tracking-widest text-gray-400">
                    Total Amount
                  </th>
                  <th className="p-6 font-bold text-[10px] uppercase tracking-widest text-gray-400">
                    Payment Status
                  </th>
                  <th className="p-6 font-bold text-[10px] uppercase tracking-widest text-gray-400">
                    Order Status
                  </th>
                  <th className="p-6 font-bold text-[10px] uppercase tracking-widest text-gray-400">
                    Date
                  </th>
                  <th className="p-6 font-bold text-[10px] uppercase tracking-widest text-gray-400 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {paginatedOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-gray-50/50 transition-colors group"
                  >
                    {/* ID */}
                    <td className="p-6">
                      <div className="flex flex-col">
                        <span className="font-black text-[13px] text-brand-black">
                          {order.id}
                        </span>
                        <span className="text-[10px] font-mono text-gray-400 mt-1">
                          {order.invoiceNo}
                        </span>
                      </div>
                    </td>

                    {/* Customer */}
                    <td className="p-6">
                      <div className="flex flex-col">
                        <span className="font-bold text-[13px] text-[#0a2540]">
                          {order.customer.name}
                        </span>
                        <span className="text-[10px] text-gray-400 mt-0.5">
                          {order.customer.email}
                        </span>
                      </div>
                    </td>

                    {/* Phone */}
                    <td className="p-6 font-medium text-[12px] text-gray-500">
                      {order.customer.phone}
                    </td>

                    {/* Total */}
                    <td className="p-6">
                      <div className="flex flex-col">
                        <span className="font-mono font-black text-[13px] text-brand-black">
                          {order.total.toLocaleString()} BDT
                        </span>
                        <span className="text-[9px] text-gray-400 font-bold uppercase mt-0.5">
                          {order.paymentMethod}
                        </span>
                      </div>
                    </td>

                    {/* Payment Status Badges */}
                    <td className="p-6">
                      <span
                        className={`px-2.5 py-1 text-[9px] font-black uppercase tracking-wider border rounded-md ${getPaymentStatusColor(order.paymentStatus)}`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>

                    {/* Order Status Badges */}
                    <td className="p-6">
                      <span
                        className={`px-2.5 py-1 text-[9px] font-black uppercase tracking-wider border rounded-md ${getStatusColor(order.orderStatus)}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="p-6 text-[12px] text-gray-400 font-medium">
                      {new Date(order.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>

                    {/* Actions */}
                    <td className="p-6 text-right">
                      <div className="flex items-center justify-end gap-2.5">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="bg-white hover:bg-brand-black text-gray-500 hover:text-white p-2 rounded-lg border border-gray-200 transition-colors"
                          title="View Order Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedOrder(order);
                            setIsInvoiceOpen(true);
                          }}
                          className="bg-white hover:bg-brand-orange text-gray-500 hover:text-white p-2 rounded-lg border border-gray-200 transition-colors"
                          title="Print / View Invoice"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteOrder(order.id)}
                          className="bg-white hover:bg-red-500 text-gray-400 hover:text-white p-2 rounded-lg border border-gray-200 transition-colors"
                          title="Delete Order"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Table Footer with Pagination */}
        {filteredOrders.length > 0 && (
          <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-[12px] font-medium text-gray-400">
              Showing{" "}
              <strong className="text-black font-bold">
                {Math.min(
                  filteredOrders.length,
                  (currentPage - 1) * itemsPerPage + 1,
                )}
                -{Math.min(filteredOrders.length, currentPage * itemsPerPage)}
              </strong>{" "}
              of{" "}
              <strong className="text-black font-bold">
                {filteredOrders.length}
              </strong>{" "}
              orders
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-2 border border-gray-200 rounded-lg bg-white text-gray-500 hover:bg-gray-100 disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setCurrentPage(p)}
                  className={`px-3.5 py-1.5 text-xs font-bold rounded-lg border transition-all ${
                    currentPage === p
                      ? "bg-brand-black text-white border-brand-black"
                      : "bg-white text-gray-600 border-gray-200 hover:bg-gray-100"
                  }`}
                >
                  {p}
                </button>
              ))}

              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
                disabled={currentPage === totalPages}
                className="p-2 border border-gray-200 rounded-lg bg-white text-gray-500 hover:bg-gray-100 disabled:opacity-40 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Order Details Slide-over Panel */}
      {selectedOrder && !isInvoiceOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex justify-end z-50 animate-in fade-in duration-200">
          <div className="w-full max-w-3xl bg-white h-full flex flex-col shadow-2xl relative overflow-hidden animate-in slide-in-from-right duration-300">
            {/* Slide Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <div>
                <span className="text-[10px] font-black tracking-widest text-brand-orange uppercase">
                  {selectedOrder.invoiceNo}
                </span>
                <h3 className="text-xl font-black text-brand-black flex items-center gap-2">
                  Order Details: {selectedOrder.id}
                </h3>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-10 h-10 bg-white hover:bg-brand-black border border-gray-200 text-gray-400 hover:text-white rounded-full flex items-center justify-center transition-all cursor-pointer shadow-sm"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 text-black">
              {/* Order Status Controller Card */}
              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">
                    Update Order Status
                  </label>
                  <select
                    value={selectedOrder.orderStatus}
                    onChange={(e) =>
                      handleUpdateOrderStatus(
                        selectedOrder.id,
                        e.target.value as Order["orderStatus"],
                      )
                    }
                    className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl text-xs font-bold outline-none focus:border-brand-orange transition-colors text-black"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">
                    Update Payment Status
                  </label>
                  <select
                    value={selectedOrder.paymentStatus}
                    onChange={(e) =>
                      handleUpdatePaymentStatus(
                        selectedOrder.id,
                        e.target.value as Order["paymentStatus"],
                      )
                    }
                    className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl text-xs font-bold outline-none focus:border-brand-orange transition-colors text-black"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Unpaid">Unpaid</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                </div>
              </div>

              {/* Action Buttons Hub */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setIsInvoiceOpen(true)}
                  className="bg-brand-orange text-white hover:bg-black transition-colors px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  <Printer className="w-4 h-4" />
                  <span>Generate / Print Invoice</span>
                </button>
                {selectedOrder.orderStatus !== "Cancelled" && (
                  <button
                    onClick={() =>
                      handleUpdateOrderStatus(selectedOrder.id, "Cancelled")
                    }
                    className="bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 transition-colors px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Cancel Order
                  </button>
                )}
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(selectedOrder.id);
                    showToast("Order ID copied to clipboard!");
                  }}
                  className="bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy ID</span>
                </button>
              </div>

              {/* Customer & Shipping Split Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Customer Information Card */}
                <div className="bg-[#fafafa] rounded-2xl p-6 border border-gray-100 space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#0a2540] border-b border-gray-200/50 pb-3 flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400" />
                    <span>Customer Details</span>
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                        Full Name
                      </p>
                      <p className="text-[13px] font-bold text-gray-800">
                        {selectedOrder.customer.name}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Mail className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <a
                        href={`mailto:${selectedOrder.customer.email}`}
                        className="text-[12px] font-medium text-gray-600 hover:text-brand-orange transition-colors"
                      >
                        {selectedOrder.customer.email}
                      </a>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Phone className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <a
                        href={`tel:${selectedOrder.customer.phone}`}
                        className="text-[12px] font-mono font-bold text-gray-600 hover:text-brand-orange transition-colors"
                      >
                        {selectedOrder.customer.phone}
                      </a>
                    </div>
                  </div>
                </div>

                {/* Shipping Details Card */}
                <div className="bg-[#fafafa] rounded-2xl p-6 border border-gray-100 space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#0a2540] border-b border-gray-200/50 pb-3 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>Shipping Address</span>
                  </h4>
                  <div className="space-y-2.5">
                    <p className="text-[13px] font-bold text-gray-800 leading-relaxed">
                      {selectedOrder.shippingInfo.address}
                    </p>
                    <p className="text-[12px] text-gray-500 font-medium">
                      {selectedOrder.shippingInfo.city} –{" "}
                      {selectedOrder.shippingInfo.postalCode}
                    </p>
                    {selectedOrder.shippingInfo.notes && (
                      <div className="bg-amber-50 border border-amber-200/60 rounded-xl p-3 text-[11px] text-amber-800 font-medium">
                        <strong>Notes: </strong>{" "}
                        {selectedOrder.shippingInfo.notes}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Ordered Products Table */}
              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-[#0a2540] tracking-widest">
                  Ordered Products List
                </h4>

                <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 text-[10px] font-bold uppercase tracking-widest text-gray-400 border-b border-gray-200">
                        <th className="p-4">Product Details</th>
                        <th className="p-4 text-center">Qty</th>
                        <th className="p-4 text-right">Price</th>
                        <th className="p-4 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {selectedOrder.items.map((item) => (
                        <tr
                          key={item.id}
                          className="text-xs font-medium text-gray-800"
                        >
                          <td className="p-4 flex gap-3.5 items-center">
                            <img
                              src={item.image}
                              alt={item.productName}
                              className="w-12 h-12 rounded-lg object-cover shrink-0 border border-gray-100"
                            />
                            <div className="flex flex-col">
                              <span className="font-bold text-gray-900 leading-tight mb-1">
                                {item.productName}
                              </span>
                              <span className="text-[10px] text-gray-400 font-mono">
                                SKU: {item.sku}
                              </span>
                              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-0.5">
                                Size: {item.size} / Color: {item.color}
                              </span>
                            </div>
                          </td>
                          <td className="p-4 text-center font-mono font-bold text-gray-600">
                            {item.quantity}
                          </td>
                          <td className="p-4 text-right font-mono text-gray-500">
                            {item.price.toLocaleString()} BDT
                          </td>
                          <td className="p-4 text-right font-mono font-bold text-brand-black">
                            {(item.price * item.quantity).toLocaleString()} BDT
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Payment Breakdown Card */}
              <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200 flex flex-col md:flex-row justify-between gap-6">
                <div className="space-y-2">
                  <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest">
                    Payment Breakdown
                  </p>
                  <div className="flex flex-wrap gap-2.5 items-center">
                    <span className="text-xs font-semibold text-gray-500">
                      Method:
                    </span>
                    <strong className="text-xs font-black text-brand-black">
                      {selectedOrder.paymentMethod}
                    </strong>
                    <span className="text-gray-300">|</span>
                    <span className="text-xs font-semibold text-gray-500">
                      Status:
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[8px] font-black uppercase tracking-wider border rounded-[6px] ${getPaymentStatusColor(selectedOrder.paymentStatus)}`}
                    >
                      {selectedOrder.paymentStatus}
                    </span>
                  </div>
                </div>

                <div className="w-full md:w-64 space-y-2 text-xs font-semibold text-gray-500">
                  <div className="flex justify-between items-center">
                    <span>Subtotal</span>
                    <span className="font-mono text-gray-900">
                      {selectedOrder.subtotal.toLocaleString()} BDT
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-red-500">
                    <span>Discount</span>
                    <span className="font-mono">
                      - {selectedOrder.discount.toLocaleString()} BDT
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Shipping Fee</span>
                    <span className="font-mono text-gray-900">
                      {selectedOrder.shippingFee.toLocaleString()} BDT
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-t border-gray-200 pt-3 text-sm font-black text-brand-black">
                    <span className="uppercase tracking-widest">
                      Grand Total
                    </span>
                    <span className="font-mono text-lg text-brand-orange">
                      {selectedOrder.total.toLocaleString()} BDT
                    </span>
                  </div>
                </div>
              </div>

              {/* Customer Notifications Panel (Email/SMS Form) */}
              <div className="border border-gray-100 rounded-2xl p-6 bg-[#f8fafc] space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-[#0a2540] flex items-center gap-2">
                  <Send className="w-4 h-4 text-brand-orange" />
                  <span>Send Notification Alert to Customer</span>
                </h4>

                <form onSubmit={handleSendNotification} className="space-y-4">
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="radio"
                        name="notif_type"
                        checked={notifType === "Email"}
                        onChange={() => setNotifType("Email")}
                        className="accent-brand-orange"
                      />
                      <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                        Send Email
                      </span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="radio"
                        name="notif_type"
                        checked={notifType === "SMS"}
                        onChange={() => setNotifType("SMS")}
                        className="accent-brand-orange"
                      />
                      <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                        Send SMS text
                      </span>
                    </label>
                  </div>

                  <div className="space-y-1.5">
                    <textarea
                      required
                      rows={3}
                      value={notifMessage}
                      onChange={(e) => setNotifMessage(e.target.value)}
                      placeholder="Type your customer alert notification message..."
                      className="w-full bg-white border border-gray-200 rounded-xl p-3 text-xs font-medium text-gray-800 outline-none focus:border-brand-orange resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="bg-brand-black text-white hover:bg-brand-orange transition-colors px-4 py-2 text-[10px] font-bold uppercase tracking-widest cursor-pointer rounded-lg"
                  >
                    Send Outbound {notifType} Alert
                  </button>
                </form>
              </div>

              {/* Admin Internal Notes section */}
              <div className="space-y-4 border-t border-gray-100 pt-6">
                <h4 className="text-xs font-black uppercase tracking-widest text-[#0a2540]">
                  Admin Private Notes
                </h4>

                <div className="space-y-3">
                  {selectedOrder.notes.length === 0 ? (
                    <p className="text-xs text-gray-400 font-medium italic">
                      No internal logs or private admin notes written yet.
                    </p>
                  ) : (
                    selectedOrder.notes.map((note) => (
                      <div
                        key={note.id}
                        className="bg-yellow-50/50 border border-yellow-100 rounded-xl p-4 space-y-1"
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-black uppercase tracking-wider text-[#0a2540]">
                            {note.author}
                          </span>
                          <span className="text-[9px] text-gray-400 font-mono">
                            {new Date(note.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-gray-700 font-medium leading-relaxed">
                          {note.note}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                {/* Notes Input Form */}
                <form onSubmit={handleAddInternalNote} className="flex gap-2">
                  <input
                    type="text"
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Add a permanent internal note for staff members..."
                    className="flex-grow bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-xs font-medium text-gray-800 outline-none focus:border-brand-orange"
                    required
                  />
                  <button
                    type="submit"
                    className="bg-brand-black text-white px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-brand-orange transition-colors"
                  >
                    Save Note
                  </button>
                </form>
              </div>

              {/* Status Tracking Timeline */}
              <div className="space-y-4 border-t border-gray-100 pt-6">
                <h4 className="text-xs font-black uppercase tracking-widest text-[#0a2540]">
                  Order Tracking Lifecycle Logs
                </h4>

                <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-2 before:top-1.5 before:bottom-1.5 before:w-0.5 before:bg-gray-100">
                  {selectedOrder.timeline.map((event) => (
                    <div key={event.id} className="relative space-y-1">
                      {/* Milestone Bullet Dot */}
                      <span className="absolute -left-[22px] top-1 w-3 h-3 bg-white border-2 border-brand-orange rounded-full" />
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-black text-gray-800">
                          {event.status}
                        </span>
                        <span className="px-1.5 py-0.5 text-[8px] font-bold tracking-widest uppercase bg-gray-100 text-gray-500 rounded font-mono">
                          {event.actor}
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono ml-auto">
                          {new Date(event.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 font-medium leading-relaxed">
                        {event.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Full Screen Printable Modal Layout */}
      {selectedOrder && isInvoiceOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xs flex justify-center items-center z-50 overflow-y-auto p-4 md:p-8 animate-in fade-in duration-300 print:absolute print:inset-0 print:bg-white print:p-0">
          <div className="w-full max-w-4xl bg-white shadow-2xl flex flex-col h-[90vh] md:h-auto md:max-h-[95vh] rounded-2xl overflow-hidden relative print:shadow-none print:rounded-none print:max-h-none print:h-auto text-black">
            {/* Invoice Top Actions block - Hidden during physical browser printing */}
            <div className="p-4 bg-gray-100 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3 print:hidden">
              <div className="flex items-center gap-2">
                <Undo2 className="w-4 h-4 text-gray-500" />
                <button
                  onClick={() => setIsInvoiceOpen(false)}
                  className="text-xs font-bold uppercase tracking-wider text-gray-600 hover:text-black transition-colors"
                >
                  Back to Order Details
                </button>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handlePrintInvoice}
                  className="bg-brand-black text-white hover:bg-brand-orange transition-all px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Invoice / Save as PDF</span>
                </button>
                <button
                  onClick={() => setIsInvoiceOpen(false)}
                  className="bg-white hover:bg-gray-200 text-gray-800 border border-gray-300 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-widest"
                >
                  Close Preview
                </button>
              </div>
            </div>

            {/* Scrollable Printable A4 Area */}
            <div
              ref={printableInvoiceRef}
              className="flex-1 overflow-y-auto p-8 md:p-12 print:p-0 print:overflow-visible bg-white print:static print:block"
            >
              {/* Actual Printable Document markup */}
              <div className="w-full max-w-3xl mx-auto space-y-8 bg-white print:max-w-none print:w-full">
                {/* Header block (Logo and Store Details) */}
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-gray-100 pb-8">
                  <div>
                    <div className="text-3xl font-black tracking-tighter italic text-black mb-1 flex items-center">
                      ELITE HUB<span className="text-brand-orange">.</span>
                    </div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.25em]">
                      Premium Streetwear & Apparel
                    </p>
                    <p className="text-xs text-gray-500 mt-3 font-medium leading-relaxed">
                      House 42, Road 5, Dhanmondi
                      <br />
                      Dhaka – 1205, Bangladesh
                      <br />
                      Hotline: +16283998030
                      <br />
                      Email: support@elitehub.com.bd
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <span className="px-4 py-1.5 bg-brand-black text-white text-[11px] font-black uppercase tracking-[0.25em]">
                      INVOICE
                    </span>
                    <p className="text-xl font-black font-mono mt-4 text-[#0a2540]">
                      {selectedOrder.invoiceNo}
                    </p>
                    <p className="text-xs text-gray-500 font-semibold mt-1">
                      Date:{" "}
                      {new Date(selectedOrder.date).toLocaleDateString(
                        "en-US",
                        { month: "long", day: "numeric", year: "numeric" },
                      )}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 font-semibold">
                      Payment Method:{" "}
                      <span className="font-bold text-black">
                        {selectedOrder.paymentMethod}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Client / Customer and Shipping information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-gray-100 pb-8">
                  <div>
                    <h5 className="text-[10px] font-black tracking-widest text-gray-400 uppercase mb-3">
                      BILLED TO:
                    </h5>
                    <p className="text-base font-black text-brand-black mb-1">
                      {selectedOrder.customer.name}
                    </p>
                    <p className="text-xs text-gray-500 font-medium">
                      {selectedOrder.customer.email}
                    </p>
                    <p className="text-xs text-gray-500 font-bold mt-1">
                      {selectedOrder.customer.phone}
                    </p>
                  </div>

                  <div>
                    <h5 className="text-[10px] font-black tracking-widest text-gray-400 uppercase mb-3">
                      SHIPPED TO:
                    </h5>
                    <p className="text-sm font-bold text-gray-800 leading-relaxed">
                      {selectedOrder.shippingInfo.address}
                    </p>
                    <p className="text-xs text-gray-500 font-semibold mt-1">
                      {selectedOrder.shippingInfo.city} –{" "}
                      {selectedOrder.shippingInfo.postalCode}
                    </p>
                    <p className="text-xs text-gray-500 italic mt-2">
                      <strong>Notes: </strong>
                      {selectedOrder.shippingInfo.notes || "None"}
                    </p>
                  </div>
                </div>

                {/* Products Items invoice breakdown table */}
                <div className="space-y-4">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b-2 border-brand-black text-[10px] font-black uppercase tracking-widest text-gray-800">
                        <th className="py-3">Apparel Item & Specifications</th>
                        <th className="py-3 text-center">SKU</th>
                        <th className="py-3 text-center">Qty</th>
                        <th className="py-3 text-right">Unit Price</th>
                        <th className="py-3 text-right">Line Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-xs font-semibold text-gray-700">
                      {selectedOrder.items.map((item) => (
                        <tr key={item.id}>
                          <td className="py-4">
                            <div className="flex flex-col">
                              <span className="font-black text-brand-black text-[13px]">
                                {item.productName}
                              </span>
                              <span className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider font-bold">
                                Size: {item.size} | Color: {item.color}
                              </span>
                            </div>
                          </td>
                          <td className="py-4 text-center text-[11px] font-mono font-medium text-gray-500">
                            {item.sku}
                          </td>
                          <td className="py-4 text-center font-mono font-bold">
                            {item.quantity}
                          </td>
                          <td className="py-4 text-right font-mono">
                            {item.price.toLocaleString()} BDT
                          </td>
                          <td className="py-4 text-right font-mono font-black text-brand-black">
                            {(item.price * item.quantity).toLocaleString()} BDT
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Totals Section */}
                <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-t border-brand-black pt-6">
                  {/* Footer Terms */}
                  <div className="max-w-md">
                    <span className="px-2.5 py-1 text-[9px] font-black uppercase tracking-widest border rounded-[6px] bg-green-50 text-green-800 border-green-200">
                      Payment Status:{" "}
                      {selectedOrder.paymentStatus.toUpperCase()}
                    </span>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-6">
                      TERMS & RETURNS POLICY
                    </p>
                    <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed font-medium">
                      Since orders are packaged immediately, modifications must
                      be initiated within 2 hours. Returns and size exchanges
                      can be filed via support@elitehub.com.bd within 7 days of
                      order receipt. Must keep product tags intact.
                    </p>
                  </div>

                  {/* Calculations breakdown */}
                  <div className="w-full sm:w-64 space-y-2 text-xs font-semibold text-gray-500 self-end">
                    <div className="flex justify-between items-center">
                      <span>Subtotal</span>
                      <span className="font-mono text-gray-900">
                        {selectedOrder.subtotal.toLocaleString()} BDT
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-red-500">
                      <span>Discount (Promo)</span>
                      <span className="font-mono">
                        - {selectedOrder.discount.toLocaleString()} BDT
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Shipping Handover</span>
                      <span className="font-mono text-gray-900">
                        {selectedOrder.shippingFee.toLocaleString()} BDT
                      </span>
                    </div>
                    <div className="flex justify-between items-center border-t border-gray-300 pt-3 text-sm font-black text-brand-black">
                      <span className="uppercase tracking-widest">
                        Grand Total
                      </span>
                      <span className="font-mono text-base text-brand-orange">
                        {selectedOrder.total.toLocaleString()} BDT
                      </span>
                    </div>
                  </div>
                </div>

                {/* Final invoice signature */}
                <div className="flex justify-between items-center border-t border-gray-100 pt-10 text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  <span>Elite Hub Authorized Seal</span>
                  <span>Customer Signature</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
