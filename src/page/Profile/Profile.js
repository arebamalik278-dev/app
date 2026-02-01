import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useUser } from '../../context/UserContext/UserContext';
import backendApi from '../../services/api/backendApi';
import DeleteAccountModal from '../../components/DeleteAccountModal/DeleteAccountModal';
import './Profile.css';

const Profile = () => {
  const { user, isAuthenticated, logout, updateUser } = useUser();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({
    name: '',
    phone: ''
  });
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const fetchOrders = async () => {
      try {
        const response = await backendApi.getUserOrders();
        setOrders(response.data || response);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [isAuthenticated, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleDeleteAccount = () => {
    logout();
    localStorage.removeItem('shophub_user');
    localStorage.removeItem('shophub_token');
    navigate('/');
  };

  const handleEditClick = () => {
    setEditFormData({
      name: user.name || '',
      phone: user.phone || ''
    });
    setIsEditing(true);
    setSaveError('');
    setSaveSuccess('');
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setSaveError('');
    setSaveSuccess('');
  };

  const handleSaveProfile = async () => {
    try {
      setSaveLoading(true);
      setSaveError('');
      setSaveSuccess('');
      
      const token = localStorage.getItem('shophub_token');
      const response = await backendApi.updateUserProfile(token, editFormData);
      
      // Update user context with new data
      if (updateUser) {
        updateUser(response.data || response);
      }
      
      setSaveSuccess('Profile updated successfully!');
      setIsEditing(false);
    } catch (error) {
      setSaveError(error.message || 'Failed to update profile');
    } finally {
      setSaveLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusColor = (status) => {
    const statusColors = {
      'Delivered': '#28a745',
      'Shipped': '#17a2b8',
      'Processing': '#ffc107',
      'Pending': '#ffc107',
      'Cancelled': '#dc3545',
      'Confirmed': '#28a745'
    };
    return statusColors[status] || '#6c757d';
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="profile-container">
        <div className="profile-header">
          <h1>Please Login</h1>
          <p className="profile-welcome">You need to be logged in to view your profile.</p>
          <div className="profile-actions">
            <Link to="/login" className="btn btn-primary">Login</Link>
            <Link to="/signup" className="btn btn-secondary">Sign Up</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="profile-container">
        <div className="profile-header">
          <div className="profile-avatar">
            {getInitials(user.name || user.email)}
          </div>
          <h1>My Profile</h1>
          <p className="profile-welcome">Welcome back, {user.name || user.email}!</p>
        </div>

        <div className="profile-content">
          {/* Profile Info Card */}
          <div className="profile-card">
            <h2>Personal Information</h2>
            {saveError && <p className="error-message" style={{ color: '#dc3545', marginBottom: '10px' }}>{saveError}</p>}
            {saveSuccess && <p className="success-message" style={{ color: '#28a745', marginBottom: '10px' }}>{saveSuccess}</p>}
            <div className="profile-info">
              <div className="profile-field">
                <label>Full Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    name="name"
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="profile-input"
                    placeholder="Enter your name"
                  />
                ) : (
                  <span>{user.name || 'Not provided'}</span>
                )}
              </div>
              <div className="profile-field">
                <label>Email Address</label>
                <span>{user.email || 'Not provided'}</span>
              </div>
              <div className="profile-field">
                <label>Phone</label>
                {isEditing ? (
                  <input
                    type="tel"
                    name="phone"
                    value={editFormData.phone}
                    onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                    className="profile-input"
                    placeholder="Enter your phone number"
                  />
                ) : (
                  <span>{user.phone || 'Not provided'}</span>
                )}
              </div>
              <div className="profile-field">
                <label>Member Since</label>
                <span>{formatDate(user.createdAt)}</span>
              </div>
            </div>
            <div className="profile-actions">
              {isEditing ? (
                <>
                  <button 
                    className="btn btn-primary" 
                    onClick={handleSaveProfile}
                    disabled={saveLoading}
                  >
                    {saveLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button 
                    className="btn btn-secondary" 
                    onClick={handleCancelEdit}
                    disabled={saveLoading}
                    style={{ marginLeft: '10px' }}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button className="btn btn-primary" onClick={handleEditClick}>Edit Profile</button>
              )}
              <button className="btn btn-danger" onClick={handleLogout} style={{ marginLeft: isEditing ? '10px' : 0 }}>Logout</button>
              <button 
                className="btn btn-danger" 
                style={{ background: '#dc3545', marginLeft: '10px' }}
                onClick={() => setShowDeleteModal(true)}
              >
                Delete Account
              </button>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="profile-card">
            <h2>Quick Actions</h2>
            <div className="profile-menu">
              <Link to="/orders" className="btn btn-secondary">My Orders</Link>
              <Link to="/wishlist" className="btn btn-secondary">Wishlist</Link>
              <Link to="/cart" className="btn btn-secondary">Shopping Cart</Link>
              <Link to="/contact" className="btn btn-secondary">Contact Us</Link>
            </div>
          </div>

          {/* Recent Orders Card */}
          <div className="profile-card">
            <h2>Recent Orders</h2>
            {loading ? (
              <p>Loading orders...</p>
            ) : orders.length === 0 ? (
              <p>No orders found. <Link to="/">Start shopping!</Link></p>
            ) : (
              <div className="profile-info">
                {orders.slice(0, 3).map((order) => (
                  <div key={order._id} className="profile-field" style={{
                    padding: '15px',
                    border: '1px solid #e0e0e0',
                    borderRadius: '8px',
                    marginBottom: '10px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <strong>Order #{order._id?.slice(-6)}</strong>
                        <p style={{ margin: '5px 0', color: '#666', fontSize: '0.9rem' }}>
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <span style={{
                        padding: '5px 12px',
                        borderRadius: '20px',
                        fontSize: '0.85rem',
                        color: 'white',
                        backgroundColor: getStatusColor(order.status)
                      }}>
                        {order.status || 'Processing'}
                      </span>
                    </div>
                    <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'space-between' }}>
                      <span>Total: ${order.totalPrice || order.total}</span>
                      <Link to={`/orders`} style={{ color: '#667eea', textDecoration: 'none' }}>
                        View Details →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Account Stats Card */}
          <div className="profile-card">
            <h2>Account Summary</h2>
            <div className="profile-info" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '20px' }}>
              <div className="profile-field" style={{ textAlign: 'center', padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
                <label style={{ fontSize: '2rem', fontWeight: 'bold', color: '#667eea' }}>{orders.length}</label>
                <span>Total Orders</span>
              </div>
              <div className="profile-field" style={{ textAlign: 'center', padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
                <label style={{ fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>
                  {orders.filter(o => o.status === 'Delivered').length}
                </label>
                <span>Delivered</span>
              </div>
              <div className="profile-field" style={{ textAlign: 'center', padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
                <label style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ffc107' }}>
                  {orders.filter(o => ['Processing', 'Pending', 'Shipped', 'Confirmed'].includes(o.status)).length}
                </label>
                <span>In Progress</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <DeleteAccountModal 
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteAccount}
      />
    </>
  );
};

export default Profile;
