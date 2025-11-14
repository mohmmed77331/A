
import React from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  BarChart2,
  Settings,
  Users,
  Sun,
  Moon,
  LogOut,
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  Search,
  Trash2,
  Edit,
  Printer,
  FileText,
  FileUp,
  FileDown,
  AlertCircle,
  X,
  User,
  Truck,
  File,
  DollarSign
} from 'lucide-react';

const Thobe = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
        <path d="M12 2C11.45 2 11 2.45 11 3V4.37C9.33 4.9 8 6.47 8 8.25V13H6.5C5.67 13 5 13.67 5 14.5V21.5C5 21.78 5.22 22 5.5 22H9.5C9.78 22 10 21.78 10 21.5V14C10 13.45 10.45 13 11 13H13C13.55 13 14 13.45 14 14V21.5C14 21.78 14.22 22 14.5 22H18.5C18.78 22 19 21.78 19 21.5V14.5C19 13.67 18.33 13 17.5 13H16V8.25C16 6.47 14.67 4.9 13 4.37V3C13 2.45 12.55 2 12 2ZM12 6C13.1 6 14 6.9 14 8V11H10V8C10 6.9 10.9 6 12 6Z" />
    </svg>
);


export const Icons = {
  Dashboard: LayoutDashboard,
  POS: ShoppingCart,
  Products: Package,
  Analytics: BarChart2,
  Settings: Settings,
  Users: Users,
  Sun: Sun,
  Moon: Moon,
  Logout: LogOut,
  ChevronLeft: ChevronLeft,
  ChevronRight: ChevronRight,
  Add: PlusCircle,
  Search: Search,
  Trash: Trash2,
  Edit: Edit,
  Print: Printer,
  Receipt: FileText,
  Import: FileUp,
  Export: FileDown,
  Warning: AlertCircle,
  Close: X,
  Customer: User,
  Supplier: Truck,
  Report: File,
  Dollar: DollarSign,
  Thobe: Thobe,
};