import type { LucideIcon } from "lucide-react";
import { 
  LayoutDashboard, 
  UserCog, 
  FileCog , 
  HatGlasses , 
  Users, 
  Package, 
  ShoppingCart, 
  BarChart3, 
  LayersPlus, 
  CreditCard, 
  FileText, 
  Settings, 
  Settings2, 
  Tags  
} from "lucide-react";

export interface MenuChild {
  id: string;
  label: string;
  icon: LucideIcon;
  href: string;
  /** Permission required to show this item (e.g. "category:read"). If not set, shown when user has any permission. */
  requiredPermission?: string;
}

export interface MenuItem {
  id: string;
  label: string;
  icon: LucideIcon;
  href: string;
  children?: MenuChild[];
  /** Permission required to show this item (e.g. "product:read"). If not set, shown when user has any permission. Parent with children is shown if any child is visible. */
  requiredPermission?: string;
}

const menuItems: MenuItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
    { id: 'users', label: 'Users', icon: Users, href: '/users', requiredPermission: 'user:read' },
    { id: 'categories-management', label: 'Categories', icon: Settings , href: '/categories-management',
      children: [
        { id: 'categories', label: 'Categories', icon: Tags, href: '/categories', requiredPermission: 'category:read' },
        { id: 'coatings', label: 'Coatings', icon: LayersPlus , href: '/coatings', requiredPermission: 'coating:read' },
        { id: 'sub-categories', label: 'Sub Categories', icon: Tags, href: '/sub-categories', requiredPermission: 'subcategory:read' },
      ]
     },
    { id: 'products', label: 'Products', icon: Package, href: '/products', requiredPermission: 'product:read' },
    { id: 'orders', label: 'Orders', icon: ShoppingCart, href: '/orders' },
    { id: 'reports', label: 'Reports', icon: FileText, href: '/reports' },
    { id: 'management', label: 'Management', icon: UserCog, href: '/management',
        children: [
            { id: 'admin-managements', label: 'Admin Management', icon: Users, href: '/admin-managements', requiredPermission: 'admin:read' },
            { id: 'role-managements', label: 'Role Management', icon: HatGlasses, href: '/role-managements', requiredPermission: 'role:read' },
            { id: 'permission-managements', label: 'Permission Management', icon: Settings2, href: '/permission-managements', requiredPermission: 'permission:read' },
            { id: 'activity-logs', label: 'Activity Logs', icon: FileCog, href: '/activity-logs', requiredPermission: 'activitylog:read' },
        ]
     },
    { id: 'settings', label: 'Settings', icon: Settings, href: '/settings',children: [
        { id: 'banner-management', label: 'Banner Management', icon: Settings, href: '/banner-managements', requiredPermission: 'banner:read' },
    ] },
];

export {
    menuItems
}