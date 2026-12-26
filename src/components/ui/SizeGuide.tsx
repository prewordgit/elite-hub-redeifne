import React, { useState, useEffect } from 'react';

interface ColumnHeader {
  key: string;
  label: string;
}

interface ChartData {
  title: string;
  description: string;
  headers: ColumnHeader[];
  rows: Array<Record<string, string | number>>;
}

// Highly organized size charts for ELITE HUB categories
const SIZE_CHARTS: Record<string, ChartData> = {
  punjabi: {
    title: "Punjabi / Kurta Size Guide",
    description: "Premium ethnic fits tailored with standard chest, drop, and traditional lengths.",
    headers: [
      { key: "size", label: "Size" },
      { key: "chest", label: "Chest Round" },
      { key: "length", label: "Kurta Length" },
      { key: "shoulder", label: "Shoulder" },
      { key: "sleeve", label: "Sleeve Length" }
    ],
    rows: [
      { size: '38 (S)', chest: 39.25, length: 39.25, shoulder: 17, sleeve: 23.5 },
      { size: '40 (M)', chest: 41.25, length: 40, shoulder: 18, sleeve: 24 },
      { size: '42 (L)', chest: 43.25, length: 42, shoulder: 18.5, sleeve: 24.25 },
      { size: '44 (XL)', chest: 45.25, length: 44, shoulder: 19, sleeve: 24.75 },
      { size: '46 (2XL)', chest: 47.25, length: 45.5, shoulder: 19.5, sleeve: 25 },
      { size: '48 (3XL)', chest: 49.25, length: 47, shoulder: 20.25, sleeve: 25.5 },
    ]
  },
  tshirts: {
    title: "T-Shirts & Oversized Tops Size Guide",
    description: "Relaxed street fits. For oversized tee looks, we recommend sticks to your true size.",
    headers: [
      { key: "size", label: "Size" },
      { key: "chest", label: "Chest Round" },
      { key: "length", label: "Length" },
      { key: "shoulder", label: "Shoulder width" },
      { key: "sleeve", label: "Sleeve length" }
    ],
    rows: [
      { size: 'S', chest: 38, length: 27, shoulder: 17.5, sleeve: 8 },
      { size: 'M', chest: 40, length: 28, shoulder: 18, sleeve: 8.5 },
      { size: 'L', chest: 42, length: 29, shoulder: 19, sleeve: 9 },
      { size: 'XL', chest: 44, length: 30, shoulder: 20, sleeve: 9.5 },
      { size: '2XL', chest: 46, length: 31, shoulder: 21, sleeve: 10 },
      { size: '3XL', chest: 48, length: 32, shoulder: 22, sleeve: 10.5 },
    ]
  },
  hoodies: {
    title: "Hoodies & Jackets Size Guide",
    description: "Double-lined premium fleece comfort. Fitted snug shoulders with roomy bodies.",
    headers: [
      { key: "size", label: "Size" },
      { key: "chest", label: "Chest Round" },
      { key: "length", label: "Back Length" },
      { key: "shoulder", label: "Shoulder" },
      { key: "sleeve", label: "Sleeve cuffs" }
    ],
    rows: [
      { size: 'S', chest: 40, length: 26.5, shoulder: 18, sleeve: 24.5 },
      { size: 'M', chest: 42, length: 27.5, shoulder: 19, sleeve: 25 },
      { size: 'L', chest: 44, length: 28.5, shoulder: 20, sleeve: 25.5 },
      { size: 'XL', chest: 46, length: 29.5, shoulder: 21, sleeve: 26 },
      { size: '2XL', chest: 48, length: 30.5, shoulder: 22, sleeve: 26.5 },
    ]
  },
  bottoms: {
    title: "Pants & Bottoms Size Guide",
    description: "Athletic/relaxed bottoms with flexible waistband ranges.",
    headers: [
      { key: "size", label: "Size" },
      { key: "chest", label: "Waist (Inches)" },
      { key: "length", label: "Length (Outseam)" },
      { key: "shoulder", label: "Hip Round" },
      { key: "sleeve", label: "Thigh Round" }
    ],
    rows: [
      { size: 'S (30)', chest: 30, length: 39, shoulder: 38, sleeve: 22 },
      { size: 'M (32)', chest: 32, length: 40, shoulder: 40, sleeve: 23 },
      { size: 'L (34)', chest: 34, length: 41, shoulder: 42, sleeve: 24 },
      { size: 'XL (36)', waist: 36, length: 42, shoulder: 44, sleeve: 25 },
      { size: '2XL (38)', waist: 38, length: 43, shoulder: 46, sleeve: 26 },
    ]
  }
};

interface SizeGuideProps {
  category?: string;
  productName?: string;
}

export function SizeGuide({ category = '', productName = '' }: SizeGuideProps) {
  const [unit, setUnit] = useState<'INCH' | 'CM'>('INCH');
  const [activeChartKey, setActiveChartKey] = useState<string>('tshirts');

  // Auto-detect correct size chart based on product properties
  useEffect(() => {
    const nameLower = productName.toLowerCase();
    const catLower = category.toLowerCase();

    if (nameLower.includes('punjabi') || nameLower.includes('kurta')) {
      setActiveChartKey('punjabi');
    } else if (catLower.includes('bottom') || catLower.includes('pant') || nameLower.includes('trouser') || nameLower.includes('cargo')) {
      setActiveChartKey('bottoms');
    } else if (catLower.includes('hoodie') || catLower.includes('outerwear') || nameLower.includes('jacket') || nameLower.includes('sweater')) {
      setActiveChartKey('hoodies');
    } else {
      setActiveChartKey('tshirts'); // Default to T-shirts
    }
  }, [category, productName]);

  const activeChart = SIZE_CHARTS[activeChartKey] || SIZE_CHARTS.tshirts;

  // Helper to format values dynamically
  const formatValue = (val: string | number) => {
    if (typeof val === 'string') return val;
    if (unit === 'CM') {
      return (val * 2.54).toFixed(1);
    }
    // Return precise values (no extra decimals for whole numbers)
    return val % 1 === 0 ? val.toString() : val.toFixed(2);
  };

  const getUnitSuffix = () => (unit === 'CM' ? 'cm' : 'in');

  return (
    <div className="w-full bg-white border border-gray-200 rounded-md p-6 my-4 select-none shadow-sm transition-all duration-300">
      
      {/* Dynamic Selector to Switch Size Guides Easily */}
      <div className="mb-6 pb-5 border-b border-gray-100">
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2.5">
          Select Clothing Fit Category / পোশাকের প্রকার নির্বাচন করুন:
        </label>
        <div className="flex flex-wrap gap-2">
          {Object.keys(SIZE_CHARTS).map((key) => {
            const chart = SIZE_CHARTS[key];
            const isSelected = activeChartKey === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveChartKey(key)}
                className={`px-4 py-2 text-xs font-semibold tracking-wide rounded border transition-all active:scale-95 duration-150 ${
                  isSelected
                    ? 'bg-black text-white border-black font-semibold shadow-sm'
                    : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100 hover:text-black'
                }`}
              >
                {chart.title.split(' Size ')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
        <div>
          <h3 className="text-base font-bold text-gray-900 tracking-tight flex items-center gap-2">
            {activeChart.title} — {unit === 'INCH' ? 'Inches' : 'Centimeters'}
          </h3>
          <p className="text-xs text-gray-500 mt-1">{activeChart.description}</p>
        </div>

        {/* Inch / CM toggle */}
        <div className="inline-flex p-1 bg-[#eeeeee] rounded-lg items-center self-start md:self-auto border border-gray-200/50">
          <button
            type="button"
            onClick={() => setUnit('INCH')}
            className={`px-4 py-1.5 text-[11px] font-bold tracking-wider rounded transition-all duration-150 ${
              unit === 'INCH'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            INCH
          </button>
          <button
            type="button"
            onClick={() => setUnit('CM')}
            className={`px-4 py-1.5 text-[11px] font-bold tracking-wider rounded transition-all duration-150 ${
              unit === 'CM'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            CM
          </button>
        </div>
      </div>

      {/* HTML Table displaying active size guide dynamically */}
      <div className="w-full overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full text-left border-collapse min-w-[500px]">
          <thead>
            <tr className="bg-[#fcfcfc] border-b border-gray-200 text-gray-700 text-[12px] font-bold">
              {activeChart.headers.map((h) => (
                <th key={h.key} className="p-3 border-r border-gray-200/60 font-semibold text-gray-700">
                  {h.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-[13px] text-gray-600">
            {activeChart.rows.map((row, index) => (
              <tr key={index} className="hover:bg-gray-50/50 transition-colors">
                {activeChart.headers.map((h, hIdx) => {
                  const val = row[h.key];
                  const formatted = formatValue(val === undefined ? row.chest || '' : val);
                  const isSizeCol = h.key === 'size';

                  return (
                    <td 
                      key={h.key} 
                      className={`p-3 border-r border-gray-200/60 ${isSizeCol ? 'text-gray-900 font-bold bg-gray-50/40' : 'font-mono text-gray-600'}`}
                    >
                      {formatted}
                      {!isSizeCol && typeof val === 'number' && (
                        <span className="text-[10px] text-gray-400 ml-1">{getUnitSuffix()}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Guidance in Bengali & English on how to manage size guides */}
      <div className="mt-5 p-4 rounded bg-gray-50 border border-gray-200 text-xs text-gray-500 leading-relaxed space-y-2">
        <div className="border-b border-gray-200/50 pb-2">
          <p className="font-semibold text-gray-800">💡 How to manage different Size Guides / সাইজ চার্ট কিভাবে পরিবর্তন বা যুক্ত করবেন:</p>
          <p className="mt-1">
            You can change these values or add new charts directly in the code of the <strong>SizeGuide</strong> component at <code className="bg-white px-1 border rounded text-orange-600 text-[11px]">/src/components/ui/SizeGuide.tsx</code>. 
            The component parses the database categories to auto-detect and display Punjabi, T-Shirt, Pants, or Jackets size guides automatically!
          </p>
        </div>
        <div>
          <p className="font-semibold text-gray-800">✅ বাংলায় নির্দেশিকা:</p>
          <p className="mt-1">
            আপনি আপনার সুবিধামতো যেকোনো ক্যাটাগরির সাইজ তৈরি এবং পরিবর্তন করতে পারবেন। খুবই সহজ! আমাদের এই কোড ফাইলে <code className="bg-white px-1 border rounded text-orange-600 text-[11px]">SIZE_CHARTS</code> ডিকশনারির ভেতরে নতুন ক্যাটাগরি এবং তার নির্দিষ্ট পরিমাপ (যেমন Chest, Shoulder) যুক্ত করলেই তা ওয়েবসাইট এবং প্রোডাক্ট ডিটেইলসে ক্যাটাগরি অনুযায়ী স্বয়ংক্রিয়ভাবে দেখাবে।
          </p>
        </div>
      </div>

    </div>
  );
}
