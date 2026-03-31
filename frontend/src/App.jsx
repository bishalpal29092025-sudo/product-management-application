import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AnimatePresence } from 'framer-motion';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Inventory from './pages/Inventory';
import ActivityFeed from './pages/ActivityFeed';
import ProductDetail from './pages/ProductDetail';

function App() {
  const { userInfo } = useSelector((state) => state.auth);

  return (
    <Router>
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/login" element={!userInfo ? <Login /> : <Navigate to="/" />} />
          
          <Route element={<Layout />}>
            <Route path="/" element={userInfo ? <Dashboard /> : <Navigate to="/login" />} />
            <Route path="/inventory" element={userInfo ? <Inventory /> : <Navigate to="/login" />} />
            <Route path="/activity" element={userInfo ? <ActivityFeed /> : <Navigate to="/login" />} />
            <Route path="/product/:id" element={userInfo ? <ProductDetail /> : <Navigate to="/login" />} />
          </Route>
        </Routes>
      </AnimatePresence>
    </Router>
  );
}

export default App;