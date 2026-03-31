import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { login, registerUser } from '../store/slices/authSlice';
import { Loader2 } from 'lucide-react';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const { register, handleSubmit, formState: { errors }, reset } = useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isLoading, error, userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    if (userInfo) {
      navigate('/');
    }
  }, [navigate, userInfo]);

  const toggleMode = () => {
    setIsLogin((prev) => !prev);
    reset(); // Clear form errors when switching modes
  };

  const submitHandler = async (data) => {
    if (isLogin) {
      dispatch(login({ email: data.email, password: data.password }));
    } else {
      dispatch(registerUser({ name: data.name, email: data.email, password: data.password }));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-[128px] opacity-30 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600 rounded-full mix-blend-multiply filter blur-[128px] opacity-30 animate-pulse" style={{ animationDelay: '2s' }}></div>

      <motion.div 
        layout
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-md z-10"
      >
        <div className="glass-panel p-10 flex flex-col items-center border border-white/20 relative overflow-hidden">
          <motion.div layout className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-400 to-blue-600 flex items-center justify-center text-white font-bold text-3xl mb-6 shadow-[0_0_30px_rgba(0,240,255,0.3)]">
            P
          </motion.div>
          
          <motion.h2 layout className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 mb-2">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </motion.h2>
          <motion.p layout className="text-gray-400 text-sm mb-8 text-center">
            {isLogin 
              ? 'Enter your credentials to access the Pulse Tracker dashboard.' 
              : 'Register your details to start managing your products.'}
          </motion.p>

          <form onSubmit={handleSubmit(submitHandler)} className="w-full space-y-5">
            <AnimatePresence mode="popLayout">
              {!isLogin && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <label className="block text-sm font-medium text-gray-300 mb-1.5 ml-1">Full Name</label>
                  <input
                    type="text"
                    {...register('name', { required: !isLogin ? 'Name is required' : false })}
                    className="glass-input transition-colors duration-200"
                    placeholder="John Doe"
                  />
                  {errors.name && <span className="text-xs text-red-400 mt-1 ml-1">{errors.name.message}</span>}
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div layout>
              <label className="block text-sm font-medium text-gray-300 mb-1.5 ml-1">Email Address</label>
              <input
                type="email"
                {...register('email', { required: 'Email is required' })}
                className="glass-input transition-colors duration-200"
                placeholder="admin@pulsetracker.com"
              />
              {errors.email && <span className="text-xs text-red-400 mt-1 ml-1">{errors.email.message}</span>}
            </motion.div>
            
            <motion.div layout>
              <label className="block text-sm font-medium text-gray-300 mb-1.5 ml-1">Password</label>
              <input
                type="password"
                {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Must be at least 6 characters' } })}
                className="glass-input transition-colors duration-200"
                placeholder="••••••••"
              />
              {errors.password && <span className="text-xs text-red-400 mt-1 ml-1">{errors.password.message}</span>}
            </motion.div>

            {error && <motion.p layout className="text-red-400 text-sm">{error}</motion.p>}

            <motion.button
              layout
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full mt-4 h-12"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : (isLogin ? 'Sign In' : 'Sign Up')}
            </motion.button>
          </form>

          <motion.p layout className="mt-6 text-sm text-gray-400 text-center">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <span onClick={toggleMode} className="text-cyan-400 cursor-pointer hover:underline">
              {isLogin ? 'Create Account' : 'Sign In'}
            </span>
          </motion.p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
