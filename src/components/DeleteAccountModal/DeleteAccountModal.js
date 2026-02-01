import { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import backendApi from '../../services/api/backendApi';
import './DeleteAccountModal.css';

const DeleteAccountModal = ({ isOpen, onClose, onConfirm }) => {
  const [confirmation, setConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleDelete = async () => {
    if (confirmation.toLowerCase() !== 'delete') {
      setError('Please type "delete" to confirm');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await backendApi.deleteAccount();
      onConfirm();
    } catch (err) {
      setError(err.message || 'Failed to delete account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} style={{
          position: 'absolute',
          top: '15px',
          right: '15px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: '5px'
        }}>
          <X size={20} color="#999" />
        </button>

        <div className="modal-icon">
          <AlertTriangle />
        </div>

        <h2 className="modal-title">Delete Account</h2>

        <p className="modal-message">
          Are you sure you want to delete your account? This action is permanent and cannot be undone.<br /><br />
          <span className="warning-text">All your data, orders, and wishlist will be permanently removed.</span>
        </p>

        <input
          type="text"
          className="confirmation-input"
          placeholder='Type "delete" to confirm'
          value={confirmation}
          onChange={(e) => {
            setConfirmation(e.target.value);
            setError('');
          }}
        />

        {error && <p className="error-message">{error}</p>}

        <div className="modal-actions">
          <button className="modal-btn modal-btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button
            className="modal-btn modal-btn-delete"
            onClick={handleDelete}
            disabled={loading || confirmation.toLowerCase() !== 'delete'}
          >
            {loading ? 'Deleting...' : 'Delete My Account'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteAccountModal;
