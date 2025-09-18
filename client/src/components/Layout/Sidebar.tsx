import React from 'react'
import { NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Dialog, Transition } from '@headlessui/react'
import { Fragment } from 'react'
import {
  XMarkIcon,
  HomeIcon,
  ChartBarIcon,
  ShoppingCartIcon,
  CubeIcon,
  BuildingStorefrontIcon,
  MapIcon,
  TagIcon,
  CreditCardIcon,
  DocumentChartBarIcon,
  ClipboardDocumentCheckIcon,
  BellIcon,
  UserGroupIcon,
  Cog6ToothIcon,
  DevicePhoneMobileIcon,
  TruckIcon,
  DocumentTextIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline'
import { RootState } from '../../store/store'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user } = useSelector((state: RootState) => state.auth)

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: HomeIcon, roles: ['admin', 'sales_manager', 'sales_supervisor', 'coordinator', 'sales_person', 'merchandiser', 'cooler_technician'] },
    { name: 'Mobile Sales', href: '/mobile-sales', icon: DevicePhoneMobileIcon, roles: ['sales_person', 'merchandiser'] },
    { name: 'Visit Management', href: '/visits', icon: MapPinIcon, roles: ['sales_person', 'merchandiser', 'cooler_technician'] },
    { name: 'Survey Builder', href: '/surveys', icon: DocumentTextIcon, roles: ['admin', 'sales_manager', 'sales_supervisor'] },
    { name: 'Orders', href: '/orders', icon: ShoppingCartIcon, roles: ['admin', 'sales_manager', 'sales_supervisor', 'coordinator', 'sales_person'] },
    { name: 'Inventory Management', href: '/inventory', icon: CubeIcon, roles: ['admin', 'sales_manager', 'sales_supervisor', 'coordinator', 'merchandiser'] },
    { name: 'Advanced Inventory', href: '/inventory/advanced', icon: CubeIcon, roles: ['admin', 'sales_manager', 'coordinator'] },
    { name: 'Distributors', href: '/distributors', icon: BuildingStorefrontIcon, roles: ['admin', 'sales_manager', 'sales_supervisor', 'coordinator'] },
    { name: 'Routes & Delivery', href: '/routes', icon: MapIcon, roles: ['admin', 'sales_manager', 'sales_supervisor', 'coordinator'] },
    { name: 'Promotions', href: '/promotions', icon: TagIcon, roles: ['admin', 'sales_manager', 'sales_supervisor'] },
    { name: 'Payments', href: '/payments', icon: CreditCardIcon, roles: ['admin', 'sales_manager', 'sales_supervisor', 'coordinator'] },
    { name: 'Reports & Analytics', href: '/reports', icon: DocumentChartBarIcon, roles: ['admin', 'sales_manager', 'sales_supervisor'] },
    { name: 'Advanced Analytics', href: '/analytics', icon: DocumentChartBarIcon, roles: ['admin', 'sales_manager'] },
    { name: 'Workflow & Approvals', href: '/workflow', icon: ClipboardDocumentCheckIcon, roles: ['admin', 'sales_manager', 'sales_supervisor'] },
    { name: 'B2B Customer Portal', href: '/b2b-portal', icon: BuildingStorefrontIcon, roles: ['admin', 'sales_manager'] },
    { name: 'Notifications', href: '/notifications', icon: BellIcon, roles: ['admin', 'sales_manager', 'sales_supervisor', 'coordinator', 'sales_person', 'merchandiser', 'cooler_technician'] },
  ]

  const adminNavigation = [
    { name: 'User Management', href: '/admin/users', icon: UserGroupIcon },
    { name: 'Company Hierarchy', href: '/admin/hierarchy', icon: BuildingStorefrontIcon },
    { name: 'Audit Logs', href: '/audit', icon: DocumentTextIcon },
    { name: 'System Settings', href: '/admin/settings', icon: Cog6ToothIcon },
  ]

  const filteredNavigation = navigation.filter(item => 
    item.roles.includes(user?.role || '')
  )

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-center h-16 px-4 bg-primary-600">
        <h1 className="text-xl font-bold text-white">DCC SalesForce</h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {filteredNavigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            className={({ isActive }) =>
              `flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                isActive
                  ? 'bg-primary-100 text-primary-700 border-r-2 border-primary-500'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`
            }
            onClick={() => onClose()}
          >
            <item.icon className="mr-3 h-5 w-5" />
            {item.name}
          </NavLink>
        ))}

        {/* Admin Section */}
        {user?.role === 'admin' && (
          <>
            <div className="pt-6 mt-6 border-t border-gray-200">
              <h3 className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Administration
              </h3>
            </div>
            {adminNavigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary-100 text-primary-700 border-r-2 border-primary-500'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`
                }
                onClick={() => onClose()}
              >
                <item.icon className="mr-3 h-5 w-5" />
                {item.name}
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* User info */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-white">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </span>
            </div>
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-gray-500 capitalize">
              {user?.role?.replace('_', ' ')}
            </p>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile sidebar */}
      <Transition.Root show={isOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50 lg:hidden" onClose={onClose}>
          <Transition.Child
            as={Fragment}
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-900/80" />
          </Transition.Child>

          <div className="fixed inset-0 flex">
            <Transition.Child
              as={Fragment}
              enter="transition ease-in-out duration-300 transform"
              enterFrom="-translate-x-full"
              enterTo="translate-x-0"
              leave="transition ease-in-out duration-300 transform"
              leaveFrom="translate-x-0"
              leaveTo="-translate-x-full"
            >
              <Dialog.Panel className="relative mr-16 flex w-full max-w-xs flex-1">
                <Transition.Child
                  as={Fragment}
                  enter="ease-in-out duration-300"
                  enterFrom="opacity-0"
                  enterTo="opacity-100"
                  leave="ease-in-out duration-300"
                  leaveFrom="opacity-100"
                  leaveTo="opacity-0"
                >
                  <div className="absolute left-full top-0 flex w-16 justify-center pt-5">
                    <button
                      type="button"
                      className="-m-2.5 p-2.5"
                      onClick={onClose}
                    >
                      <XMarkIcon className="h-6 w-6 text-white" />
                    </button>
                  </div>
                </Transition.Child>
                <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white">
                  <SidebarContent />
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col">
        <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white border-r border-gray-200">
          <SidebarContent />
        </div>
      </div>
    </>
  )
}

export default Sidebar