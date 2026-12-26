import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  ShoppingBag,
  Users,
  Trello,
  TrendingUp,
  Settings,
  Layers,
  Plus,
  Pencil,
  Trash2,
  X,
  DollarSign,
  Images,
} from "lucide-react";
import { Logo } from "../components/ui/Logo";
import { refreshCategories } from "../data/mockData";
import { OrdersManager } from "../components/admin/OrdersManager";
import { ProductsManager } from "../components/admin/ProductsManager";
import { CustomersManager } from "../components/admin/CustomersManager";
import { CouponsManager } from "../components/admin/CouponsManager";
import { SettingsManager } from "../components/admin/SettingsManager";
import { StatCard } from "../components/admin/StatCard";
import { HeroBannerManager } from "../components/admin/HeroBannerManager";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  count: number;
  visible: boolean;
}

const getInitialCategories = (): CategoryItem[] => {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("elitehub_categories_list");
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        // ignore
      }
    }
  }
  return [
    {
      id: "1",
      name: "Premium Panjabi",
      slug: "premium-panjabi",
      count: 45,
      visible: true,
    },
    {
      id: "2",
      name: "Casual Panjabi",
      slug: "casual-panjabi",
      count: 28,
      visible: true,
    },
    { id: "3", name: "T-Shirts", slug: "t-shirts", count: 124, visible: true },
    { id: "4", name: "Oversized", slug: "oversized", count: 86, visible: true },
    { id: "5", name: "Hoodies", slug: "hoodies", count: 42, visible: true },
    { id: "6", name: "Bottoms", slug: "bottoms", count: 18, visible: true },
    {
      id: "7",
      name: "Accessories",
      slug: "accessories",
      count: 12,
      visible: true,
    },
  ];
};

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [categories, setCategories] =
    useState<CategoryItem[]>(getInitialCategories);
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catVisible, setCatVisible] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    localStorage.setItem(
      "elitehub_categories_list",
      JSON.stringify(categories),
    );
    refreshCategories();
  }, [categories]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCatName(val);
    if (!editingId) {
      const slug = val
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
      setCatSlug(slug);
    }
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) {
      setErrorMsg("Category name is required.");
      return;
    }

    const finalSlug =
      catSlug.trim() ||
      catName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");

    const isDuplicate = categories.some(
      (c) =>
        c.id !== editingId &&
        (c.name.toLowerCase() === catName.trim().toLowerCase() ||
          c.slug === finalSlug),
    );

    if (isDuplicate) {
      setErrorMsg("A category with this name or slug already exists.");
      return;
    }

    if (editingId) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === editingId
            ? {
                ...c,
                name: catName.trim(),
                slug: finalSlug,
                visible: catVisible,
              }
            : c,
        ),
      );
      setSuccessMsg("Category updated successfully!");
      setEditingId(null);
      setCatName("");
      setCatSlug("");
      setCatVisible(true);
    } else {
      const newCat: CategoryItem = {
        id: Date.now().toString(),
        name: catName.trim(),
        slug: finalSlug,
        count: 0,
        visible: catVisible,
      };
      setCategories((prev) => [...prev, newCat]);
      setSuccessMsg("Category added successfully!");
      setCatName("");
      setCatSlug("");
      setCatVisible(true);
    }

    setErrorMsg("");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleEditClick = (cat: CategoryItem) => {
    setEditingId(cat.id);
    setCatName(cat.name);
    setCatSlug(cat.slug);
    setCatVisible(cat.visible);
    setErrorMsg("");
    setSuccessMsg("");

    setTimeout(() => {
      const input = document.getElementById("category-name-input");
      if (input) {
        input.focus();
        input.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 50);
  };

  const handleDeleteClick = (id: string) => {
    if (window.confirm("Are you sure you want to delete this category?")) {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setSuccessMsg("Category deleted successfully!");
      setTimeout(() => setSuccessMsg(""), 3000);
      if (editingId === id) {
        handleCancelEdit();
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setCatName("");
    setCatSlug("");
    setCatVisible(true);
    setErrorMsg("");
  };

  const focusAddInput = () => {
    handleCancelEdit();
    setTimeout(() => {
      const input = document.getElementById("category-name-input");
      if (input) {
        input.focus();
        input.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 50);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row flex-grow">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-brand-black text-gray-500 flex-shrink-0 flex flex-col border-r border-gray-800">
        <div className="p-8">
          <div className="text-2xl font-black tracking-tighter italic text-white mb-2 uppercase flex items-center">
            <Logo className="w-8 h-8 mr-2 text-brand-orange" />
            ELITE HUB<span className="text-brand-orange">.</span>
          </div>
          <p className="text-[9px] uppercase tracking-[0.2em] font-bold">
            Admin Portal
          </p>
        </div>

        <nav className="flex-1 space-y-1">
          {[
            {
              id: "overview",
              icon: <LayoutDashboard className="w-4 h-4" />,
              label: "Overview",
            },
            {
              id: "orders",
              icon: <Trello className="w-4 h-4" />,
              label: "Orders",
            },
            {
              id: "products",
              icon: <ShoppingBag className="w-4 h-4" />,
              label: "Products",
            },
            {
              id: "categories",
              icon: <Layers className="w-4 h-4" />,
              label: "Categories",
            },
            {
              id: "hero-banners",
              icon: <Images className="w-4 h-4" />,
              label: "Hero Banners",
            },
            {
              id: "customers",
              icon: <Users className="w-4 h-4" />,
              label: "Customers",
            },
            {
              id: "coupons",
              icon: <DollarSign className="w-4 h-4" />,
              label: "Coupons",
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-4 px-8 py-4 text-[10px] font-bold uppercase tracking-[0.2em] transition-colors ${
                activeTab === tab.id
                  ? "bg-brand-orange text-white"
                  : "hover:bg-gray-800 hover:text-white text-gray-300"
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </nav>

        <div className="border-t border-gray-800">
          <button 
            onClick={() => setActiveTab("settings")}
            className={`w-full flex items-center gap-4 px-8 py-6 text-[10px] font-bold uppercase tracking-[0.2em] transition-colors ${
              activeTab === "settings"
                ? "bg-brand-orange text-white"
                : "hover:bg-gray-800 hover:text-white text-gray-300"
            }`}
          >
            <Settings className="w-4 h-4" /> Settings
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto w-full">
        <header className="flex justify-between items-end mb-10 pb-6 border-b border-gray-200">
          <div>
            <h1 className="font-black text-2xl uppercase tracking-widest text-brand-black">
              {activeTab === "overview" ? "Dashboard Overview" : activeTab}
            </h1>
            <p className="text-[12px] font-medium text-gray-400 mt-2">
              Welcome back, Super Admin
            </p>
          </div>
          <div className="flex items-center gap-4 hidden md:flex">
            <div className="w-10 h-10 bg-brand-black text-white flex justify-center items-center font-bold italic tracking-tighter text-sm rounded-xl border border-brand-black">
              A.
            </div>
          </div>
        </header>

        {activeTab === "overview" && (
          <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                label="Total Revenue"
                value="458,900 BDT"
                description={
                  <span className="text-green-500 font-bold uppercase tracking-widest text-[10px]">
                    +12.5% vs last month
                  </span>
                }
                icon={<DollarSign className="w-6 h-6" />}
                iconBgClass="bg-green-50"
                iconTextClass="text-green-600"
              />

              <StatCard
                label="Orders"
                value="342"
                description={
                  <span className="text-green-500 font-bold uppercase tracking-widest text-[10px]">
                    +5.2% vs last month
                  </span>
                }
                icon={<ShoppingBag className="w-6 h-6" />}
                iconBgClass="bg-blue-50"
                iconTextClass="text-blue-600"
              />

              <StatCard
                label="Customers"
                value="1,204"
                description={
                  <span className="text-green-500 font-bold uppercase tracking-widest text-[10px]">
                    +18.1% vs last month
                  </span>
                }
                icon={<Users className="w-6 h-6" />}
                iconBgClass="bg-purple-50"
                iconTextClass="text-purple-600"
              />

              <StatCard
                label="Avg Order Value"
                value="1,341 BDT"
                description={
                  <span className="text-red-500 font-bold uppercase tracking-widest text-[10px]">
                    -2.4% vs last month
                  </span>
                }
                icon={<TrendingUp className="w-6 h-6" />}
                iconBgClass="bg-orange-50"
                iconTextClass="text-orange-600"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recent Orders */}
              <div className="lg:col-span-2 bg-white border border-gray-200 p-8 rounded-[6px]">
                <div className="flex justify-between items-center mb-6 pb-6 border-b border-gray-100">
                  <h2 className="font-black text-lg uppercase tracking-widest text-brand-black">
                    Recent Orders
                  </h2>
                  <button className="text-[10px] text-brand-orange font-bold uppercase tracking-widest hover:text-brand-black transition-colors">
                    View All
                  </button>
                </div>
                <div className="overflow-x-auto w-full">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100">
                        <th className="pb-4 font-bold text-[10px] uppercase tracking-widest text-gray-400">
                          Order ID
                        </th>
                        <th className="pb-4 font-bold text-[10px] uppercase tracking-widest text-gray-400">
                          Customer
                        </th>
                        <th className="pb-4 font-bold text-[10px] uppercase tracking-widest text-gray-400">
                          Date
                        </th>
                        <th className="pb-4 font-bold text-[10px] uppercase tracking-widest text-gray-400">
                          Amount
                        </th>
                        <th className="pb-4 font-bold text-[10px] uppercase tracking-widest text-gray-400 text-right">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        {
                          id: "#AR-1002",
                          name: "Al Amin",
                          date: "Oct 24",
                          amt: "1899 BDT",
                          status: "Processing",
                        },
                        {
                          id: "#AR-1001",
                          name: "Sarah Khan",
                          date: "Oct 23",
                          amt: "4500 BDT",
                          status: "Shipped",
                        },
                        {
                          id: "#AR-1000",
                          name: "John Doe",
                          date: "Oct 22",
                          amt: "2499 BDT",
                          status: "Delivered",
                        },
                      ].map((row, i) => (
                        <tr
                          key={i}
                          className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors"
                        >
                          <td className="py-4 font-bold text-[12px]">
                            {row.id}
                          </td>
                          <td className="py-4 font-medium text-[13px]">
                            {row.name}
                          </td>
                          <td className="py-4 font-medium text-[13px] text-gray-400">
                            {row.date}
                          </td>
                          <td className="py-4 font-mono font-bold text-[13px] text-brand-black">
                            {row.amt}
                          </td>
                          <td className="py-4 text-right">
                            <span
                              className={`px-3 py-1 text-[9px] font-black uppercase tracking-[0.2em] border rounded-[6px] ${
                                row.status === "Delivered"
                                  ? "border-green-200 text-green-700 bg-green-50"
                                  : row.status === "Processing"
                                    ? "border-orange-200 text-orange-700 bg-orange-50"
                                    : "border-blue-200 text-blue-700 bg-blue-50"
                              }`}
                            >
                              {row.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Top Products */}
              <div className="bg-white border border-gray-200 p-8 rounded-[6px]">
                <h2 className="font-black text-lg uppercase tracking-widest mb-6 pb-6 border-b border-gray-100 text-brand-black">
                  Top Products
                </h2>
                <div className="space-y-4">
                  {[
                    { name: "Oversized 'Elite Hub' Graphic Tee", sales: 124 },
                    { name: "Heavyweight Essential Hoodie", sales: 98 },
                    { name: "Cargo Parachute Pants", sales: 85 },
                    { name: "Classic Logo T-Shirt", sales: 62 },
                  ].map((p, i) => (
                    <div
                      key={i}
                      className="flex justify-between items-center group"
                    >
                      <div className="truncate pr-4 w-[85%]">
                        <p className="font-bold text-[13px] mb-1 truncate group-hover:text-brand-orange transition-colors cursor-pointer">
                          {p.name}
                        </p>
                        <p className="text-[11px] font-medium text-gray-400">
                          Sales: {p.sales}
                        </p>
                      </div>
                      <div className="w-[15%] text-right font-black text-brand-black">
                        #{i + 1}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "categories" && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Top actions */}
            <div className="flex justify-between items-center bg-white p-6 border border-gray-200">
              <div>
                <h2 className="font-black text-xl uppercase tracking-widest text-brand-black">
                  Product Categories
                </h2>
                <p className="text-[12px] font-medium text-gray-400 mt-1">
                  Manage all categories across your store
                </p>
              </div>
              <button
                onClick={focusAddInput}
                className="bg-brand-orange text-white px-6 py-3 text-[11px] font-bold uppercase tracking-widest hover:bg-black transition-colors flex items-center gap-2 rounded-[6px]"
              >
                <Plus className="w-4 h-4" /> Add New Category
              </button>
            </div>

            {/* Success and Error alerts */}
            {successMsg && (
              <div className="bg-green-50 border border-green-200 text-green-800 text-[12px] font-bold uppercase tracking-wider px-6 py-4 rounded-md">
                {successMsg}
              </div>
            )}
            {errorMsg && (
              <div className="bg-red-50 border border-red-200 text-red-800 text-[12px] font-bold uppercase tracking-wider px-6 py-4 rounded-md">
                {errorMsg}
              </div>
            )}

            {/* KPI Stats Panel */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                label="Total Categories"
                value={categories.length}
                description={
                  <span className="text-gray-400 font-medium">
                    In store catalog
                  </span>
                }
                icon={<Layers className="w-6 h-6" />}
                iconBgClass="bg-blue-50"
                iconTextClass="text-blue-600"
              />

              <StatCard
                label="Active Categories"
                value={categories.filter((c) => c.visible).length}
                description={
                  <span className="text-green-500 font-bold uppercase tracking-widest">
                    Visible on storefront
                  </span>
                }
                icon={<ShoppingBag className="w-6 h-6" />}
                iconBgClass="bg-green-50"
                iconTextClass="text-green-600"
              />

              <StatCard
                label="Hidden Categories"
                value={categories.filter((c) => !c.visible).length}
                description={
                  <span className="text-gray-400 font-medium">
                    Drafts / Seasonal items
                  </span>
                }
                icon={<X className="w-6 h-6" />}
                iconBgClass="bg-gray-50"
                iconTextClass="text-gray-500"
              />

              <StatCard
                label="Assigned Products"
                value={categories.reduce((sum, c) => sum + (c.count || 0), 0)}
                description={
                  <span className="text-orange-500 font-bold uppercase tracking-widest">
                    Total products mapped
                  </span>
                }
                icon={<TrendingUp className="w-6 h-6" />}
                iconBgClass="bg-orange-50"
                iconTextClass="text-orange-600"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Category List */}
              <div className="lg:col-span-2 bg-white border border-gray-200 p-8">
                <h3 className="font-black text-lg uppercase tracking-widest mb-6 pb-6 border-b border-gray-100 text-brand-black">
                  Existing Categories
                </h3>
                <div className="overflow-x-auto w-full">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100">
                        <th className="pb-4 font-bold text-[10px] uppercase tracking-widest text-gray-400">
                          Category Name
                        </th>
                        <th className="pb-4 font-bold text-[10px] uppercase tracking-widest text-gray-400">
                          Slug
                        </th>
                        <th className="pb-4 font-bold text-[10px] uppercase tracking-widest text-gray-400">
                          Status
                        </th>
                        <th className="pb-4 font-bold text-[10px] uppercase tracking-widest text-gray-400">
                          Products
                        </th>
                        <th className="pb-4 font-bold text-[10px] uppercase tracking-widest text-gray-400 text-right">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map((cat) => (
                        <tr
                          key={cat.id}
                          className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors group"
                        >
                          <td className="py-4 font-bold text-[13px] text-brand-black">
                            {cat.name}
                          </td>
                          <td className="py-4 font-medium text-[12px] text-gray-400">
                            {cat.slug}
                          </td>
                          <td className="py-4">
                            <span
                              className={`px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider border rounded-[6px] ${
                                cat.visible
                                  ? "border-green-200 text-green-700 bg-green-50"
                                  : "border-gray-200 text-gray-500 bg-gray-50"
                              }`}
                            >
                              {cat.visible ? "Visible" : "Hidden"}
                            </span>
                          </td>
                          <td className="py-4 font-mono font-bold text-[13px] text-brand-black">
                            {cat.count}
                          </td>
                          <td className="py-4 text-right flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleEditClick(cat)}
                              className="text-gray-400 hover:text-brand-orange transition-colors"
                              title="Edit"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(cat.id)}
                              className="text-gray-400 hover:text-red-500 transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Add/Edit Category Form */}
              <div className="bg-white border border-gray-200 p-8 h-fit sticky top-6">
                <div className="flex justify-between items-center mb-6 pb-6 border-b border-gray-100">
                  <h3 className="font-black text-lg uppercase tracking-widest text-brand-black">
                    {editingId ? "Edit Category" : "Quick Add"}
                  </h3>
                  {editingId && (
                    <button
                      onClick={handleCancelEdit}
                      className="text-gray-400 hover:text-black transition-colors"
                      title="Cancel Edit"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveCategory} className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                      Category Name *
                    </label>
                    <input
                      id="category-name-input"
                      type="text"
                      value={catName}
                      onChange={handleNameChange}
                      placeholder="e.g. Premium Panjabi"
                      className="w-full bg-gray-50 border border-gray-200 p-4 text-[13px] font-medium outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all placeholder:text-gray-400 text-black"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                      Category Slug
                    </label>
                    <input
                      type="text"
                      value={catSlug}
                      onChange={(e) => setCatSlug(e.target.value)}
                      placeholder="e.g. premium-panjabi"
                      className="w-full bg-gray-50 border border-gray-200 p-4 text-[13px] font-medium outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all placeholder:text-gray-400 text-black"
                    />
                    <p className="text-[10px] text-gray-400 mt-2 font-medium">
                      Leave blank to auto-generate from name.
                    </p>
                  </div>
                  <div>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={catVisible}
                        onChange={(e) => setCatVisible(e.target.checked)}
                        className="w-4 h-4 accent-brand-orange bg-gray-50 border-gray-200"
                      />
                      <span className="text-[12px] font-bold uppercase tracking-widest text-brand-black select-none">
                        Visible on Storefront
                      </span>
                    </label>
                  </div>
                  <div className="flex flex-col gap-3">
                    <button
                      type="submit"
                      className="w-full bg-brand-black text-white py-4 text-[11px] font-bold uppercase tracking-widest hover:bg-brand-orange transition-colors cursor-pointer"
                    >
                      {editingId ? "Update Category" : "Save Category"}
                    </button>
                    {editingId && (
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="w-full bg-gray-100 text-gray-800 py-3 text-[11px] font-bold uppercase tracking-widest hover:bg-gray-200 transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {activeTab === "hero-banners" && <HeroBannerManager />}

        {activeTab === "orders" && <OrdersManager />}

        {activeTab === "products" && <ProductsManager />}

        {activeTab === "customers" && <CustomersManager />}

        {activeTab === "coupons" && <CouponsManager />}

        {activeTab === "settings" && <SettingsManager />}

        {activeTab !== "overview" &&
          activeTab !== "categories" &&
          activeTab !== "hero-banners" &&
          activeTab !== "orders" &&
          activeTab !== "products" &&
          activeTab !== "customers" &&
          activeTab !== "coupons" &&
          activeTab !== "settings" && (
            <div className="bg-white p-16 border border-gray-200 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-gray-50 flex items-center justify-center mb-6">
                <Settings className="w-6 h-6 text-gray-400" />
              </div>
              <h2 className="font-black text-2xl uppercase tracking-widest mb-4">
                Module Under Construction
              </h2>
              <p className="text-[13px] font-medium text-gray-500 max-w-md leading-relaxed">
                The {activeTab} management interface is currently being built.
                Please check the Overview dashboard for existing functionality.
              </p>
            </div>
          )}
      </main>
    </div>
  );
}
