import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { ArrowLeft, Package, Clock, DollarSign, Tag, Archive, Loader2, Edit2, Plus, Trash2, LogIn } from 'lucide-react';
import { fetchProductDetails } from '../store/slices/productSlice';
import { fetchActivity } from '../store/slices/activitySlice';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Filler static chart data mimicking product performance
const mockPerformanceData = [
  { name: 'W1', sales: 40 },
  { name: 'W2', sales: 30 },
  { name: 'W3', sales: 65 },
  { name: 'W4', sales: 45 },
  { name: 'W5', sales: 80 },
];

const getIcon = (action) => {
  if (action?.includes('CREATE')) return <Plus size={14} className="text-green-400" />;
  if (action?.includes('UPDATE')) return <Edit2 size={14} className="text-cyan-400" />;
  if (action?.includes('DELETE')) return <Trash2 size={14} className="text-red-400" />;
  if (action?.includes('LOGIN')) return <LogIn size={14} className="text-purple-400" />;
  return <Clock size={14} className="text-gray-400" />;
};

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { productDetails: product, isLoading, error } = useSelector((state) => state.products);
  const { logs } = useSelector((state) => state.activity);

  useEffect(() => {
    dispatch(fetchProductDetails(id));
    // Fetch global logs so we can filter local product logs
    if (logs.length === 0) dispatch(fetchActivity());
  }, [dispatch, id, logs.length]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-24">
        <Loader2 className="animate-spin text-cyan-500" size={40} />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="p-8 text-center text-red-400">
        <h2 className="text-xl font-bold bg-white/5 border border-red-500/20 rounded-xl p-4">{error || 'Product not found'}</h2>
        <button onClick={() => navigate('/inventory')} className="mt-4 text-gray-400 hover:text-white underline">Back to Inventory</button>
      </div>
    );
  }

  // Filter global activity logs explicitly targeting this _id
  const productLogs = logs.filter(log => log.product?._id === product._id || log.details?.includes(product.name));

  return (
    <div className="space-y-6">
      <button 
        onClick={() => navigate('/inventory')}
        className="flex items-center gap-2 text-gray-400 hover:text-cyan-400 transition-colors bg-white/5 px-4 py-2 rounded-lg w-max"
      >
        <ArrowLeft size={16} /> Back to Inventory
      </button>

      {/* Header Profile */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-8 border border-white/10 flex flex-col md:flex-row gap-8 items-start relative overflow-hidden"
      >
        <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-cyan-600 rounded-full mix-blend-multiply filter blur-[80px] opacity-20 pointer-events-none"></div>
        
        <div className="w-32 h-32 rounded-2xl bg-gradient-to-tr from-white/10 to-white/5 border border-white/10 flex items-center justify-center shrink-0 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
          <Package size={48} className="text-cyan-400 opacity-80" />
        </div>

        <div className="flex-1 space-y-4 z-10">
          <div>
            <h1 className="text-4xl font-bold text-white mb-1">{product.name}</h1>
            <p className="text-gray-400 text-lg tracking-wide font-mono">SKU: {product.sku}</p>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <div className="bg-white/5 border border-white/10 px-4 py-2 rounded-lg flex items-center gap-2">
              <Tag size={16} className="text-purple-400" />
              <span className="text-gray-300">{product.category}</span>
            </div>
            <div className={`px-4 py-2 rounded-lg flex items-center gap-2 border ${
              product.status === 'Active' ? 'bg-green-500/10 border-green-500/20 text-green-400' :
              product.status === 'Draft' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' :
              'bg-gray-500/10 border-gray-500/20 text-gray-400'
            }`}>
              <span className="font-semibold">{product.status}</span>
            </div>
            <div className="bg-white/5 border border-white/10 px-4 py-2 rounded-lg flex items-center gap-2">
              <Archive size={16} className={product.stock > 0 ? "text-cyan-400" : "text-red-400"} />
              <span className="text-gray-300">{product.stock} {product.stock === 1 ? 'unit' : 'units'} in stock</span>
            </div>
          </div>
        </div>

        <div className="z-10 bg-white/5 border border-white/10 p-6 rounded-2xl text-center min-w-[150px]">
          <p className="text-sm font-medium text-gray-400 mb-1">Unit Price</p>
          <p className="text-3xl font-bold text-white flex items-center justify-center">
            <DollarSign size={24} className="text-cyan-400 -ml-1" />
            {(Math.round(product.price * 100) / 100).toFixed(2)}
          </p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 glass-panel p-6 border border-white/10"
        >
          <h3 className="text-lg font-bold text-white mb-6">Sales Performance (Mock)</h3>
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockPerformanceData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#c084fc" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#c084fc" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" axisLine={false} tickLine={false} />
                <YAxis stroke="rgba(255,255,255,0.4)" axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 15, 27, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="sales" stroke="#c084fc" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Audit Log */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-panel p-6 border border-white/10 flex flex-col"
        >
          <h3 className="text-lg font-bold text-white mb-6">Product Audit Log</h3>
          
          <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
            {productLogs.length === 0 ? (
              <p className="text-gray-500 text-sm italic text-center py-10">No specific history found for this product.</p>
            ) : (
              productLogs.map((log) => (
                <div key={log._id} className="flex gap-3 bg-white/[0.02] p-3 rounded-xl border border-white/5">
                  <div className="mt-1 w-6 h-6 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                    {getIcon(log.action)}
                  </div>
                  <div>
                    <p className="text-xs text-white font-medium">{log.action.replace('_', ' ')}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5 leading-tight">{log.details}</p>
                    <p className="text-[10px] text-cyan-500/70 mt-1 font-mono">{new Date(log.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              ))
            )}
            {/* Native Creation Stamp fallback */}
            <div className="flex gap-3 bg-white/[0.02] p-3 rounded-xl border border-white/5">
              <div className="mt-1 w-6 h-6 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                <Plus size={14} className="text-green-400" />
              </div>
              <div>
                <p className="text-xs text-white font-medium">SYSTEM CREATED</p>
                <p className="text-[11px] text-gray-400 mt-0.5 leading-tight">Database entry initialized by {product.createdBy?.name || 'User'}</p>
                <p className="text-[10px] text-cyan-500/70 mt-1 font-mono">{new Date(product.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProductDetail;
