import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Clock, Edit2, Plus, Trash2, LogIn, Loader2 } from 'lucide-react';
import { fetchActivity } from '../store/slices/activitySlice';

const getIcon = (action) => {
  if (action.includes('CREATE')) return <Plus size={16} className="text-green-400" />;
  if (action.includes('UPDATE')) return <Edit2 size={16} className="text-cyan-400" />;
  if (action.includes('DELETE')) return <Trash2 size={16} className="text-red-400" />;
  if (action.includes('LOGIN')) return <LogIn size={16} className="text-purple-400" />;
  return <Clock size={16} className="text-gray-400" />;
};

const ActivityFeed = () => {
  const dispatch = useDispatch();
  const { logs, isLoading, error } = useSelector((state) => state.activity);

  useEffect(() => {
    dispatch(fetchActivity());
  }, [dispatch]);

  const getTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds} seconds ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Activity Feed</h1>
          <p className="text-gray-400">Track all changes and actions across the system.</p>
        </div>
        <button 
          onClick={() => dispatch(fetchActivity())}
          disabled={isLoading}
          className="btn-secondary h-11 px-4 text-sm font-medium"
        >
          {isLoading ? <Loader2 className="animate-spin" size={16} /> : 'Refresh Logs'}
        </button>
      </div>

      <div className="glass-panel p-6 border border-white/10 min-h-[400px]">
        {isLoading && logs.length === 0 ? (
          <div className="flex items-center justify-center p-12">
            <Loader2 className="animate-spin text-cyan-500" size={32} />
          </div>
        ) : error ? (
           <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg">
             Error loading activity logs: {error}
           </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No activity logs found. Try adding a product!
          </div>
        ) : (
          <div className="space-y-8">
            {logs.map((activity, index) => (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                key={activity._id} 
                className="flex gap-4 relative"
              >
                {/* Timeline Line */}
                {index !== logs.length - 1 && (
                  <div className="absolute left-5 top-10 bottom-[-32px] w-px bg-white/10"></div>
                )}
                
                <div className="z-10 w-10 h-10 rounded-full glass-panel flex items-center justify-center shrink-0 border border-white/10 shadow-lg">
                  {getIcon(activity.action)}
                </div>
                
                <div className="pt-1">
                  <p className="text-sm font-medium text-gray-300">
                    <span className="text-white font-bold">{activity.user?.name || 'Unknown User'}</span>{' '}
                    {activity.action.replace('_', ' ').toLowerCase()}
                  </p>
                  <p className="text-gray-400 text-sm mt-1">{activity.details}</p>
                  <div className="flex items-center gap-1 mt-2 text-xs text-cyan-500/80 font-semibold">
                    <Clock size={12} />
                    <span title={new Date(activity.createdAt).toLocaleString()}>{getTimeAgo(activity.createdAt)}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityFeed;
