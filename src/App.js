import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext/CartContext';
import { UserProvider } from './context/UserContext/UserContext';
import { WishlistProvider } from './context/WishlistContext/WishlistContext';
import { NotificationProvider } from './context/NotificationContext/NotificationContext';
import './context/NotificationContext/NotificationContext.css';
import MainLayout from './components/MainLayout/MainLayout';
import Gatekeeper from './components/Gatekeeper/Gatekeeper';
import Home from './page/Home/Home';
import ProductPage from './page/ProductPage/ProductPage';
import CartPage from './page/CartPage/CartPage';
import Checkout from './page/Checkout/Checkout';
import PaymentPage from './page/Checkout/PaymentPage';
import Login from './page/Login/Login';
import Signup from './page/Signup/Signup';
import AuthCallback from './page/AuthCallback/AuthCallback';
import OrderHistory from './page/OrderHistoryPage/OrderHistory';
import Profile from './page/Profile/Profile';
import Verification from './page/Verification/Verification';
import CompleteProfile from './page/CompleteProfile/CompleteProfile';
import ProductUpdate from './page/ProductUpdate/ProductUpdate';
import CategoryPage from './page/CategoryPage/CategoryPage';
import AboutUs from './page/AboutUs/AboutUs';
import Contact from './page/Contact/Contact';
import FAQ from './page/FAQ/FAQ';
import Careers from './page/Careers/Careers';
import PrivacyPolicy from './page/PrivacyPolicy/PrivacyPolicy';
import TermsConditions from './page/TermsConditions/TermsConditions';
import SearchPage from './page/SearchPage/SearchPage';
import WishlistPage from './page/WishlistPage/WishlistPage';
import ForgotPassword from './page/ForgotPassword/ForgotPassword';
import ResetPassword from './page/ResetPassword/ResetPassword';
import './App.css';


function App() {
  return (
    <NotificationProvider>
      <Router>
        <UserProvider>
          <CartProvider>
            <WishlistProvider>
              <MainLayout>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/product/:id" element={<ProductPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<Gatekeeper requireAuth>{<Checkout />}</Gatekeeper>} />
                  <Route path="/payment" element={<Gatekeeper requireAuth>{<PaymentPage />}</Gatekeeper>} />
                  <Route path="/login" element={<Gatekeeper requireAuth={false}>{<Login />}</Gatekeeper>} />
                  <Route path="/signup" element={<Gatekeeper requireAuth={false}>{<Signup />}</Gatekeeper>} />
                  <Route path="/orders" element={<Gatekeeper requireAuth>{<OrderHistory />}</Gatekeeper>} />
                  <Route path="/profile" element={<Gatekeeper requireAuth>{<Profile />}</Gatekeeper>} />
                  <Route path="/verification" element={<Verification />} />
                  <Route path="/complete-profile" element={<Gatekeeper requireAuth>{<CompleteProfile />}</Gatekeeper>} />
                  <Route path="/product-update" element={<ProductUpdate />} />
                  <Route path="/category/:slug" element={<CategoryPage />} />
                  <Route path="/about" element={<AboutUs />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/faq" element={<FAQ />} />
                  <Route path="/careers" element={<Careers />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                  <Route path="/terms-conditions" element={<TermsConditions />} />
                  <Route path="/search" element={<SearchPage />} />
                  <Route path="/wishlist" element={<Gatekeeper requireAuth>{<WishlistPage />}</Gatekeeper>} />
                  <Route path="/auth/callback" element={<AuthCallback />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/reset-password/:token" element={<ResetPassword />} />
                </Routes>
            </MainLayout>
            </WishlistProvider>
          </CartProvider>
        </UserProvider>
      </Router>
    </NotificationProvider>
  );
}

export default App;
