import { API_BASE_URL } from '../config.js';

// Centralized API service for Baiso frontend
const API_BASE = API_BASE_URL;

console.log('🔗 API Base URL:', API_BASE);

// Helper to get auth headers
function getAuthHeaders() {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

// Fetch all listings for the dashboard (preview: first items of each type)
export async function fetchDashboardListings() {
  try {
    const response = await fetch(`${API_BASE}/api/listings/all`);
    const data = await response.json();
    if (data.success) {
      return data.data;
    }
    console.error('API error:', data.message);
    return null;
  } catch (error) {
    console.error('Failed to fetch dashboard listings:', error);
    return null;
  }
}

// Fetch listings by type: 'hostels' | 'maids' | 'chefs' | 'tiffins' | 'flats'
export async function fetchListings(type) {
  try {
    const response = await fetch(`${API_BASE}/api/${type}`);
    const data = await response.json();
    if (data.success) {
      return data.data || [];
    }
    console.error('API error:', data.message);
    return [];
  } catch (error) {
    console.error(`Failed to fetch ${type} listings:`, error);
    return [];
  }
}

// Fetch saved items for a user
export async function fetchSavedItemsAPI(userId) {
  try {
    const response = await fetch(`${API_BASE}/api/users/saved/${userId}`, {
      headers: getAuthHeaders()
    });
    const data = await response.json();
    if (data.success) {
      return data.data.savedItems;
    }
    console.error('API error:', data.message);
    return null;
  } catch (error) {
    console.error(`Failed to fetch saved items:`, error);
    return null;
  }
}

// Add item to saved list
export async function saveItemAPI(userId, itemType, item) {
  try {
    const typeMap = { 'hostels': 'hostel', 'maids': 'maid', 'chefs': 'chef', 'tiffins': 'tiffin', 'flats': 'flat' };
    const type = typeMap[itemType] || itemType;
    const itemId = item._id || item.id;
    
    const response = await fetch(`${API_BASE}/api/users/saved/add`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ userId, itemId, type })
    });
    const data = await response.json();
    return data.success;
  } catch (error) {
    console.error(`Failed to save item:`, error);
    return false;
  }
}

// Remove item from saved list
export async function removeSavedItemAPI(userId, itemType, itemId) {
  try {
    const typeMap = { 'hostels': 'hostel', 'maids': 'maid', 'chefs': 'chef', 'tiffins': 'tiffin', 'flats': 'flat' };
    const type = typeMap[itemType] || itemType;
    
    const response = await fetch(`${API_BASE}/api/users/saved/remove`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ userId, itemId, type })
    });
    const data = await response.json();
    return data.success;
  } catch (error) {
    console.error(`Failed to remove saved item:`, error);
    return false;
  }
}

// Update a listing
export async function updateListingAPI(type, userId, listingData) {
  try {
    const response = await fetch(`${API_BASE}/api/listings/${type}/${userId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(listingData)
    });
    const data = await response.json();
    if (data.success) {
      return { success: true, data: data.data };
    }
    console.error('API error:', data.message);
    return { success: false, error: data.message };
  } catch (error) {
    console.error(`Failed to update ${type} listing:`, error);
    return { success: false, error: error.message };
  }
}

// Export the base URL so Join pages can use it too
export { API_BASE };

// Fetch reviews for an item
export async function fetchReviews(type, itemId) {
  try {
    const response = await fetch(`${API_BASE}/api/reviews/${type}/${itemId}`);
    const data = await response.json();
    if (data.success) {
      return data.data;
    }
    console.error('API error:', data.message);
    return null;
  } catch (error) {
    console.error('Failed to fetch reviews:', error);
    return null;
  }
}

// Submit a new review
export async function submitReview(type, itemId, rating, comment) {
  try {
    const response = await fetch(`${API_BASE}/api/reviews/add`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ type, itemId, rating, comment })
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to submit review:', error);
    return { success: false, message: 'Network error occurred' };
  }
}
