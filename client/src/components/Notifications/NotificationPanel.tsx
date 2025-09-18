import React, { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../../store/store'
import { fetchNotifications, markAsRead, markAllAsRead } from '../../store/slices/notificationsSlice'
import { XMarkIcon, CheckIcon } from '@heroicons/react/24/outline'
import { formatDistanceToNow } from 'date-fns'

interface NotificationPanelProps {
  onClose: () => void
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({ onClose }) => {
  const dispatch = useDispatch<AppDispatch>()
  const { notifications, loading } = useSelector((state: RootState) => state.notifications)

  useEffect(() => {
    dispatch(fetchNotifications({ limit: 20 }))
  }, [dispatch])

  const handleMarkAsRead = (notificationId: string) => {
    dispatch(markAsRead(notificationId))
  }

  const handleMarkAllAsRead = () => {
    dispatch(markAllAsRead())
  }

  const getNotificationIcon = (type: string, category: string) => {
    const iconClass = "h-8 w-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
    
    switch (category) {
      case 'order':
        return <div className={`${iconClass} bg-blue-500`}>O</div>
      case 'payment':
        return <div className={`${iconClass} bg-green-500`}>P</div>
      case 'inventory':
        return <div className={`${iconClass} bg-orange-500`}>I</div>
      case 'system':
        return <div className={`${iconClass} bg-gray-500`}>S</div>
      case 'promotion':
        return <div className={`${iconClass} bg-purple-500`}>PR</div>
      case 'task':
        return <div className={`${iconClass} bg-red-500`}>T</div>
      default:
        return <div className={`${iconClass} bg-gray-500`}>N</div>
    }
  }

  return (
    <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 z-50">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">Notifications</h3>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleMarkAllAsRead}
            className="text-sm text-primary-600 hover:text-primary-500"
          >
            Mark all read
          </button>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Notifications list */}
      <div className="max-h-96 overflow-y-auto">
        {loading ? (
          <div className="p-4 text-center text-gray-500">Loading...</div>
        ) : notifications.length === 0 ? (
          <div className="p-4 text-center text-gray-500">No notifications</div>
        ) : (
          <div className="divide-y divide-gray-200">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-4 hover:bg-gray-50 cursor-pointer ${
                  !notification.isRead ? 'bg-blue-50' : ''
                }`}
                onClick={() => !notification.isRead && handleMarkAsRead(notification.id)}
              >
                <div className="flex items-start space-x-3">
                  {getNotificationIcon(notification.type, notification.category)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className={`text-sm font-medium ${
                        !notification.isRead ? 'text-gray-900' : 'text-gray-600'
                      }`}>
                        {notification.title}
                      </p>
                      {!notification.isRead && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      {notification.message}
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                      {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={() => {
            onClose()
            // Navigate to notifications page
          }}
          className="w-full text-center text-sm text-primary-600 hover:text-primary-500"
        >
          View all notifications
        </button>
      </div>
    </div>
  )
}

export default NotificationPanel