import React from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import './ItemCard.css';

const ItemCard = ({ item, onDeleted }) => {
  const getStatusClass = (status) => {
    switch(status) {
      case 'pending': return 'status-pending';
      case 'matched': return 'status-matched';
      case 'returned': return 'status-returned';
      default: return '';
    }
  };

  const user = JSON.parse(localStorage.getItem('user'));
  const postedById = typeof item.postedBy === 'object' ? item.postedBy?._id : item.postedBy;
  const isOwner = user && postedById && postedById === user._id;
  const canEdit = isOwner || user?.role === 'admin';

  const handleDelete = async () => {
    if (!canEdit) return;
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await api.delete(`/items/${item._id}`);
        if (typeof onDeleted === 'function') {
          onDeleted(item._id);
        } else {
          // Fallback: refresh the page or let parent refetch
          window.location.reload();
        }
      } catch (err) {
        const message = err.response?.data?.message || 'Failed to delete item';
        alert(message);
      }
    }
  };

  return (
    <div className="item-card">
      {item.image && (
        <img 
          src={item.image} 
          alt={item.title} 
          className="item-image"
        />
      )}
      
      <h3 className="item-title">{item.title}</h3>
      
      <div className="item-meta">
        <span className="item-category">{item.category}</span>
        <span className="item-location">{item.location}</span>
      </div>
      
      <div className="item-meta">
        <span className="item-date">
          {new Date(item.date).toLocaleDateString()}
        </span>
        <span className={`status-badge ${getStatusClass(item.status)}`}>
          {item.status}
        </span>
      </div>
      
      <p className="item-description">
        {item.description.length > 100 
          ? `${item.description.substring(0, 100)}...` 
          : item.description}
      </p>
      
      <div className="item-actions">
        <Link to={`/items/${item._id}`} className="btn btn-primary">
          View Details
        </Link>
        {canEdit && (
          <>
            <Link to={`/edit-item/${item._id}`} className="btn btn-secondary">
              Edit
            </Link>
            <button className="btn btn-danger" onClick={handleDelete}>
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default ItemCard;
