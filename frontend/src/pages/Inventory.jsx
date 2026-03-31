import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, MoreHorizontal, Edit2, Trash2, Plus, X, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { fetchProducts, createProduct, updateProduct, deleteProduct } from '../store/slices/productSlice';

const Inventory = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedTerm, setDebouncedTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  
  const [showAddModal, setShowAddModal] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { products, isLoading, total, page, pages } = useSelector((state) => state.products);

  // Form State
  const [newProduct, setNewProduct] = useState({ name: '', sku: '', price: '', stock: '', category: '', status: 'Draft' });
  const [editingId, setEditingId] = useState(null);

  // Debounce search term to prevent spamming the Node server on every keystroke
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedTerm(searchTerm);
      setCurrentPage(1); // Reset to page 1 on new search
    }, 500);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Fetch from MongoDB whenever the exact page or debounced search term changes
  useEffect(() => {
    dispatch(fetchProducts(`page=${currentPage}&keyword=${debouncedTerm}`));
  }, [dispatch, currentPage, debouncedTerm]);

  const handleOpenAddModal = () => {
    setEditingId(null);
    setNewProduct({ name: '', sku: '', price: '', stock: '', category: '', status: 'Draft' });
    setShowAddModal(true);
  };

  const handleEditProduct = (product) => {
    setEditingId(product._id);
    setNewProduct({ ...product });
    setShowAddModal(true);
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you confirm permanent deletion of this product database entry?')) {
      await dispatch(deleteProduct(id));
      // Refresh current page dataset to recalibrate counts
      dispatch(fetchProducts(`page=${currentPage}&keyword=${debouncedTerm}`));
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (editingId) {
      await dispatch(updateProduct({ _id: editingId, ...newProduct }));
    } else {
      await dispatch(createProduct(newProduct));
    }
    setShowAddModal(false);
    setEditingId(null);
    setNewProduct({ name: '', sku: '', price: '', stock: '', category: '', status: 'Draft' });
    
    // Refresh to guarantee order and paginated views
    dispatch(fetchProducts(`page=${currentPage}&keyword=${debouncedTerm}`));
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Inventory</h1>
          <p className="text-gray-400">Manage your product catalog, pricing, and stock levels.</p>
        </div>
        <button onClick={handleOpenAddModal} className="btn-primary">
          <Plus size={20} /> Add Product
        </button>
      </div>

      <div className="glass-panel border border-white/10 overflow-hidden relative min-h-[400px]">
        {/* Table Toolbar */}
        <div className="p-4 border-b border-white/5 flex flex-col sm:flex-row gap-4 justify-between items-center bg-white/[0.02]">
          <div className="relative w-full sm:w-80">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search size={18} />
            </div>
            <input
              type="text"
              className="glass-input pl-10 h-10 py-1"
              placeholder="Search server database..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="btn-secondary h-10 px-4 text-sm font-medium">
            <Filter size={16} /> Filter
          </button>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto min-h-[300px]">
          {isLoading ? (
            <div className="flex items-center justify-center p-12">
              <Loader2 className="animate-spin text-cyan-500" size={32} />
            </div>
          ) : (
            <table className="w-full text-left whitespace-nowrap">
              <thead>
                <tr className="text-gray-400 text-sm border-b border-white/5 bg-white/[0.01]">
                  <th className="px-6 py-4 font-semibold text-gray-300">Product Name</th>
                  <th className="px-6 py-4 font-semibold text-gray-300">Category</th>
                  <th className="px-6 py-4 font-semibold text-gray-300">Price</th>
                  <th className="px-6 py-4 font-semibold text-gray-300">Stock</th>
                  <th className="px-6 py-4 font-semibold text-gray-300">Status</th>
                  <th className="px-6 py-4 font-semibold text-center text-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {products.map((product, i) => (
                    <motion.tr 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ delay: i * 0.05 }}
                      key={product._id} 
                      className="border-b border-white/5 hover:bg-white/[0.04] transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded bg-white/10 border border-white/5 flex items-center justify-center text-xs text-gray-500">
                            IMG
                          </div>
                          <div>
                            <p className="text-white font-medium">{product.name}</p>
                            <p className="text-xs text-gray-500">{product.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-300 text-sm">{product.category}</td>
                      <td className="px-6 py-4 text-white font-medium text-sm">${product.price.toFixed(2)}</td>
                      <td className="px-6 py-4 text-sm">
                        {product.stock === 0 ? (
                          <span className="text-red-400 font-medium">Out of stock</span>
                        ) : (
                          <span className="text-gray-300">{product.stock} units</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${
                          product.status === 'Active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 
                          product.status === 'Draft' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' : 
                          'bg-gray-500/10 text-gray-400 border-gray-500/20'
                        }`}>
                          {product.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-3">
                          <button onClick={() => handleEditProduct(product)} className="text-gray-400 hover:text-cyan-400 transition-colors"><Edit2 size={16} /></button>
                          <button onClick={() => handleDeleteProduct(product._id)} className="text-gray-400 hover:text-red-400 transition-colors"><Trash2 size={16} /></button>
                          <button onClick={() => navigate(`/product/${product._id}`)} className="text-gray-400 hover:text-white transition-colors"><MoreHorizontal size={16} /></button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
                
                {products.length === 0 && !isLoading && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                      No products found matching your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */ }
        <div className="p-4 border-t border-white/5 flex items-center justify-between text-sm text-gray-400 bg-white/[0.01]">
          <p>Total Server Match: {total} items</p>
          <div className="flex gap-2 items-center">
            <button 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              className="px-3 py-1 rounded border border-white/10 hover:bg-white/5 disabled:opacity-50" 
              disabled={page <= 1}
            >
              Previous
            </button>
            <span className="px-3 py-1 text-white">Page {page} / {pages === 0 ? 1 : pages}</span>
            <button 
              onClick={() => setCurrentPage(p => Math.min(pages, p + 1))}
              className="px-3 py-1 rounded border border-white/10 hover:bg-white/5 disabled:opacity-50" 
              disabled={page >= pages}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Add Product Modal Overlay */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="glass-panel w-full max-w-lg p-6 border border-white/20 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-white">{editingId ? 'Edit Product Database' : 'Create Database Entry'}</h3>
                <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-white transition">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Product Name</label>
                    <input required type="text" className="glass-input h-10 py-1" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">SKU</label>
                    <input required type="text" className="glass-input h-10 py-1" value={newProduct.sku} onChange={e => setNewProduct({...newProduct, sku: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Price</label>
                    <input required type="number" step="0.01" className="glass-input h-10 py-1" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: Number(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Stock</label>
                    <input required type="number" className="glass-input h-10 py-1" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: Number(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Category</label>
                    <input required type="text" className="glass-input h-10 py-1" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Status Classification</label>
                    <select className="glass-input h-10 py-1 bg-transparent" value={newProduct.status} onChange={e => setNewProduct({...newProduct, status: e.target.value})}>
                      <option className="text-black" value="Draft">Draft</option>
                      <option className="text-black" value="Active">Active</option>
                      <option className="text-black" value="Archived">Archived</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3 mt-4 border-t border-white/10">
                  <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary h-11">Discard</button>
                  <button type="submit" className="btn-primary h-11 px-8" disabled={isLoading}>
                    {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Commit to Database'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Inventory;
