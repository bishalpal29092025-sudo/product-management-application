import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Package, TrendingUp, AlertCircle, RefreshCcw } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { fetchProducts } from '../store/slices/productSlice';

const data = [
  { name: 'Jan', revenue: 4000, products: 24 },
  { name: 'Feb', revenue: 3000, products: 13 },
  { name: 'Mar', revenue: 2000, products: 98 },
  { name: 'Apr', revenue: 2780, products: 39 },
  { name: 'May', revenue: 1890, products: 48 },
  { name: 'Jun', revenue: 2390, products: 38 },
  { name: 'Jul', revenue: 3490, products: 43 },
];

const StatCard = ({ title, value, icon, trend }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="glass-panel p-6"
  >
    <div className="flex justify-between items-start">
      <div>
        <p className="text-gray-400 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-white mb-2">{value}</h3>
        {trend && (
          <p className="text-sm">
            <span className={trend.isPositive ? 'text-green-400' : 'text-red-400'}>
              {trend.isPositive ? '↑' : '↓'} {trend.value}%
            </span>
            <span className="text-gray-500 ml-2">vs last month</span>
          </p>
        )}
      </div>
      <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-cyan-400">
        {icon}
      </div>
    </div>
  </motion.div>
);

const Dashboard = () => {
  const dispatch = useDispatch();
  const { total, products, isLoading } = useSelector(state => state.products);

  useEffect(() => {
    dispatch(fetchProducts(''));
  }, [dispatch]);

  const handleSync = () => {
    dispatch(fetchProducts(''));
  };

  const lowStockThreshold = 10;
  const lowStockCount = products.filter(p => p.stock < lowStockThreshold).length;

  return (
    <div className="space-y-8">
      {/* Header Profile / Welcome */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4"
      >
        <div>
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 mb-2">
            Overview
          </h1>
          <p className="text-gray-400">Here's what's happening with your products today.</p>
        </div>
        <button 
          onClick={handleSync}
          disabled={isLoading}
          className="btn-secondary h-11 items-center gap-2"
        >
          <RefreshCcw size={16} className={isLoading ? "animate-spin" : ""} /> Sync Data
        </button>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard 
          title="Total Catalog Products" 
          value={total} 
          icon={<Package size={24} />} 
          trend={{ isPositive: true, value: 5.2 }}
        />
        <StatCard 
          title="Monthly Revenue" 
          value="$48,294" 
          icon={<TrendingUp size={24} />} 
          trend={{ isPositive: true, value: 8.2 }}
        />
        <StatCard 
          title="Low Stock Alerts" 
          value={lowStockCount} 
          icon={<AlertCircle size={24} />} 
          trend={{ isPositive: false, value: lowStockCount > 5 ? 18.0 : 2.0 }}
        />
      </div>

      {/* Main Chart Area */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-panel p-6 border border-white/10"
      >
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-lg font-bold text-white">Revenue vs Product Addition</h3>
          <select className="bg-white/5 border border-white/10 text-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-cyan-500">
            <option>Last 7 Months</option>
            <option>This Year</option>
          </select>
        </div>
        <div className="w-full h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#00f0ff" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" axisLine={false} tickLine={false} />
              <YAxis yAxisId="left" stroke="rgba(255,255,255,0.4)" axisLine={false} tickLine={false} />
              <YAxis yAxisId="right" orientation="right" stroke="rgba(255,255,255,0.4)" axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'rgba(15, 15, 27, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                itemStyle={{ color: '#fff' }}
              />
              <Area yAxisId="left" type="monotone" dataKey="revenue" stroke="#00f0ff" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
