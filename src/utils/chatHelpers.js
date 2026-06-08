// Chat utility functions

/**
 * Handle chat navigation with proper validation
 * @param {Object} item - The service provider item (maid, chef, tiffin, etc.)
 * @param {Function} onChatNow - Callback to execute if validation passes
 * @returns {boolean} - True if chat can proceed, false otherwise
 */
export const handleChatClick = (item, onChatNow) => {
  // Check if user is authenticated
  const token = localStorage.getItem("token");
  const userStr = localStorage.getItem("user");

  if (!token || !userStr) {
    alert("Please log in to start a conversation");
    return false;
  }

  // Check if provider has a userId (meaning they're registered)
  if (!item.userId) {
    alert(
      "This service provider hasn't registered on Baiso yet and cannot receive messages. You can call them directly instead.",
    );
    return false;
  }

  // Proceed with chat
  if (onChatNow) {
    onChatNow(item);
    return true;
  }

  return false;
};
