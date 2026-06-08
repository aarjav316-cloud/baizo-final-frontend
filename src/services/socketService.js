import { io } from 'socket.io-client'
import { API_BASE_URL } from '../config.js'

let socket = null

export const connectSocket = () => {
  if (socket?.connected) return socket

  const token = localStorage.getItem('token')
  if (!token) {
    console.warn('⚠️ No auth token found, cannot connect socket')
    return null
  }

  // Connect to backend - use relative URL so Vite proxy handles it
  socket = io(API_BASE_URL || window.location.origin, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
  })

  socket.on('connect', () => {
    console.log('🔌 Socket connected:', socket.id)
  })

  socket.on('connect_error', (err) => {
    console.error('🔌 Socket connection error:', err.message)
  })

  socket.on('disconnect', (reason) => {
    console.log('🔌 Socket disconnected:', reason)
  })

  return socket
}

export const getSocket = () => socket

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}

// ═══ Chat-specific socket helpers ═══

export const sendMessage = (data) => {
  if (socket?.connected) {
    socket.emit('send_message', data)
  }
}

export const emitTyping = (data) => {
  if (socket?.connected) {
    socket.emit('typing', data)
  }
}

export const emitStopTyping = (data) => {
  if (socket?.connected) {
    socket.emit('stop_typing', data)
  }
}

export const emitMarkSeen = (data) => {
  if (socket?.connected) {
    socket.emit('mark_seen', data)
  }
}

export const checkOnline = (targetUserId) => {
  if (socket?.connected) {
    socket.emit('check_online', { targetUserId })
  }
}
