import React, { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../../store/store'
import {
  fetchB2BProducts,
  fetchB2BOrders,
  fetchB2BQuotes,
  addToCart,
  updateCartItem,
  removeFromCart,
  createB2BOrder,
  requestB2BQuote,
  clearCart,
} from '../../store/slices/b2bPortalSlice'
import {
  ShoppingCartIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  HeartIcon,
  StarIcon,
  PlusIcon,
  MinusIcon,
  TrashIcon,
  DocumentTextIcon,
  ClipboardDocumentListIcon,
} from '@heroicons/react/24/outline'
import { format } from 'date-fns'

const CustomerPortal: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { customer, products, orders, quotes, cart, loading, filters } = useSelector((state: RootState) => state.b2bPortal)
  
  const [selectedTab, setSelectedTab] = useState<'products' | 'orders' | 'quotes' | 'cart'>('products')
  const [searchQuery, setSearchQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<any>(null)

  useEffect(() => {
    dispatch(fetchB2BProducts())
    dispatch(fetchB2BOrders())
    dispatch(fetchB2BQuotes())
  }, [dispatch])

  const handleAddToCart = (productId: string, quantity: number = 1) => {
    dispatch(addToCart({ productId, quantity }))
  }

  const handleUpdateCartItem = (productId: string, quantity: number) => {
    if (quantity === 0) {
      dispatch(removeFromCart(productId))
    } else {
      dispatch(updateCartItem({ productId, quantity }))
    }
  }

  const handleCreateOrder = () => {
    const orderData = {
      customerId: customer?.id || '',
      orderDate: new Date().toISOString(),
      requestedDeliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'submitted' as const,
      items: cart.map(item => {
        const product = products.find(p => p.id === item.productId)
        return {
          productId: item.productId,
          productName: product?.name || '',
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discountAmount: 0,
          totalAmount: item.quantity * item.unitPrice,
        }
      }),
      subtotal: cart.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0),
      discountAmount: 0,
      taxAmount: 0,
      shippingAmount: 0,
      totalAmount: cart.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0),
      shippingAddress: {
        address: customer?.address || '',
        city: customer?.city || '',
        state: customer?.state || '',
        zipCode: customer?.zipCode || '',
        contactPerson: customer?.contactPerson || '',
        phoneNumber: customer?.phoneNumber || '',
      },
    }

    dispatch(createB2BOrder(orderData))
  }

  const getOrderStatusBadge = (status: string) => {
    const colors = {
      draft: 'bg-gray-100 text-gray-800',
      submitted: 'bg-blue-100 text-blue-800',
      confirmed: 'bg-green-100 text-green-800',
      processing: 'bg-yellow-100 text-yellow-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    }
    return colors[status as keyof typeof colors] || colors.draft
  }

  const cartTotal = cart.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0)
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary-600">DCC B2B Portal</h1>
              {customer && (
                <div className="ml-8">
                  <p className="text-sm text-gray-600">Welcome back,</p>
                  <p className="font-medium text-gray-900">{customer.companyName}</p>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Available Credit: <span className="font-medium text-green-600">${customer?.availableCredit.toLocaleString()}</span>
              </div>
              <button
                onClick={() => setSelectedTab('cart')}
                className="relative p-2 text-gray-400 hover:text-gray-500"
              >
                <ShoppingCartIcon className="h-6 w-6" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 bg-primary-600 text-white text-xs rounded-full flex items-center justify-center">
                    {cartItemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            {[
              { key: 'products', label: 'Products', count: products.length },
              { key: 'orders', label: 'My Orders', count: orders.length },
              { key: 'quotes', label: 'Quotes', count: quotes.length },
              { key: 'cart', label: 'Shopping Cart', count: cartItemCount },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setSelectedTab(tab.key as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  selectedTab === tab.key
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                    selectedTab === tab.key
                      ? 'bg-primary-100 text-primary-600'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Products Tab */}
        {selectedTab === 'products' && (
          <div className="space-y-6">
            {/* Search and Filters */}
            <div className="flex items-center space-x-4">
              <div className="flex-1 relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="input-field pl-10"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="btn-secondary flex items-center"
              >
                <FunnelIcon className="h-4 w-4 mr-2" />
                Filters
              </button>
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <div key={product.id} className="card hover:shadow-lg transition-shadow">
                  <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden rounded-lg bg-gray-200 mb-4">
                    {product.images.length > 0 ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-48 w-full object-cover object-center"
                      />
                    ) : (
                      <div className="h-48 w-full bg-gray-200 flex items-center justify-center">
                        <span className="text-gray-400">No Image</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium text-gray-900">{product.name}</h3>
                    <p className="text-xs text-gray-500">{product.code}</p>
                    <p className="text-sm text-gray-600 line-clamp-2">{product.description}</p>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-lg font-bold text-gray-900">${product.customerPrice.toFixed(2)}</p>
                        {product.discountPercentage > 0 && (
                          <p className="text-sm text-gray-500 line-through">${product.basePrice.toFixed(2)}</p>
                        )}
                      </div>
                      <div className="text-sm text-gray-600">
                        Stock: {product.availableStock}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 pt-2">
                      <button
                        onClick={() => handleAddToCart(product.id)}
                        disabled={product.availableStock === 0}
                        className="flex-1 btn-primary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Add to Cart
                      </button>
                      <button className="p-2 text-gray-400 hover:text-red-500">
                        <HeartIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {selectedTab === 'orders' && (
          <div className="card">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="table-header">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Order Number
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Order Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Items
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Delivery Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="table-cell">
                        <div className="text-sm font-medium text-gray-900">{order.orderNumber}</div>
                      </td>
                      <td className="table-cell">
                        <div className="text-sm text-gray-900">
                          {format(new Date(order.orderDate), 'MMM dd, yyyy')}
                        </div>
                      </td>
                      <td className="table-cell">
                        <div className="text-sm text-gray-900">{order.items.length} items</div>
                      </td>
                      <td className="table-cell">
                        <div className="text-sm font-medium text-gray-900">
                          ${order.totalAmount.toLocaleString()}
                        </div>
                      </td>
                      <td className="table-cell">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getOrderStatusBadge(order.status)}`}>
                          {order.status.replace('_', ' ').toUpperCase()}
                        </span>
                      </td>
                      <td className="table-cell">
                        <div className="text-sm text-gray-900">
                          {format(new Date(order.requestedDeliveryDate), 'MMM dd, yyyy')}
                        </div>
                      </td>
                      <td className="table-cell">
                        <button className="text-primary-600 hover:text-primary-900 text-sm">
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Shopping Cart Tab */}
        {selectedTab === 'cart' && (
          <div className="space-y-6">
            {cart.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingCartIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Your cart is empty</h3>
                <p className="mt-1 text-sm text-gray-500">Start shopping to add items to your cart.</p>
                <button
                  onClick={() => setSelectedTab('products')}
                  className="mt-6 btn-primary"
                >
                  Browse Products
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Cart Items */}
                <div className="lg:col-span-2">
                  <div className="card">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Shopping Cart ({cartItemCount} items)</h3>
                    <div className="space-y-4">
                      {cart.map((item) => {
                        const product = products.find(p => p.id === item.productId)
                        return (
                          <div key={item.productId} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                            <div className="flex-shrink-0 w-16 h-16 bg-gray-200 rounded-lg"></div>
                            <div className="flex-1">
                              <h4 className="text-sm font-medium text-gray-900">{product?.name}</h4>
                              <p className="text-sm text-gray-500">{product?.code}</p>
                              <p className="text-sm font-medium text-gray-900">${item.unitPrice.toFixed(2)} each</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleUpdateCartItem(item.productId, item.quantity - 1)}
                                className="p-1 text-gray-400 hover:text-gray-600"
                              >
                                <MinusIcon className="h-4 w-4" />
                              </button>
                              <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                              <button
                                onClick={() => handleUpdateCartItem(item.productId, item.quantity + 1)}
                                className="p-1 text-gray-400 hover:text-gray-600"
                              >
                                <PlusIcon className="h-4 w-4" />
                              </button>
                            </div>
                            <div className="text-sm font-medium text-gray-900">
                              ${(item.quantity * item.unitPrice).toFixed(2)}
                            </div>
                            <button
                              onClick={() => dispatch(removeFromCart(item.productId))}
                              className="p-1 text-gray-400 hover:text-red-600"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>

                {/* Order Summary */}
                <div className="lg:col-span-1">
                  <div className="card">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Order Summary</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span>Subtotal</span>
                        <span>${cartTotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Shipping</span>
                        <span>Free</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Tax</span>
                        <span>$0.00</span>
                      </div>
                      <div className="border-t border-gray-200 pt-3">
                        <div className="flex justify-between text-base font-medium">
                          <span>Total</span>
                          <span>${cartTotal.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-6 space-y-3">
                      <button
                        onClick={handleCreateOrder}
                        className="w-full btn-primary"
                      >
                        Place Order
                      </button>
                      <button
                        onClick={() => dispatch(clearCart())}
                        className="w-full btn-secondary"
                      >
                        Clear Cart
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default CustomerPortal