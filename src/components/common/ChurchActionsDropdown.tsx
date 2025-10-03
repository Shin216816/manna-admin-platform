import React, { useState, useRef, useEffect } from 'react';
import { 
  EllipsisVerticalIcon,
  CheckCircleIcon,
  XCircleIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  DocumentTextIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import Button from '../design-system/Button';

interface ChurchActionsDropdownProps {
  churchId: number;
  churchName: string;
  status: string;
  kycStatus: string;
  isActive: boolean;
  onView: (churchId: number) => void;
  onEdit: (churchId: number) => void;
  onActivate: (churchId: number) => void;
  onDeactivate: (churchId: number) => void;
  onApproveKYC: (churchId: number) => void;
  onRejectKYC: (churchId: number) => void;
  onViewKYC: (churchId: number) => void;
  onViewAnalytics: (churchId: number) => void;
  onViewMembers: (churchId: number) => void;
  onViewDonations: (churchId: number) => void;
  onTriggerPayout: (churchId: number) => void;
  onDelete: (churchId: number) => void;
  disabled?: boolean;
}

const ChurchActionsDropdown: React.FC<ChurchActionsDropdownProps> = ({
  churchId,
  churchName,
  status,
  kycStatus,
  isActive,
  onView,
  onEdit,
  onActivate,
  onDeactivate,
  onApproveKYC,
  onRejectKYC,
  onViewKYC,
  onViewAnalytics,
  onViewMembers,
  onViewDonations,
  onTriggerPayout,
  onDelete,
  disabled = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleAction = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  const getActionItems = () => {
    const items: Array<{
      label: string;
      icon: React.ReactNode;
      action: () => void;
      variant: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'ghost';
    }> = [
      {
        label: 'View Details',
        icon: <EyeIcon className="h-4 w-4" />,
        action: () => onView(churchId),
        variant: 'ghost'
      },
      {
        label: 'Edit Church',
        icon: <PencilIcon className="h-4 w-4" />,
        action: () => onEdit(churchId),
        variant: 'ghost'
      },
      {
        label: 'View Analytics',
        icon: <ChartBarIcon className="h-4 w-4" />,
        action: () => onViewAnalytics(churchId),
        variant: 'ghost'
      },
      {
        label: 'View Members',
        icon: <UserGroupIcon className="h-4 w-4" />,
        action: () => onViewMembers(churchId),
        variant: 'ghost'
      },
      {
        label: 'View Donations',
        icon: <CurrencyDollarIcon className="h-4 w-4" />,
        action: () => onViewDonations(churchId),
        variant: 'ghost'
      },
      {
        label: 'KYC Documents',
        icon: <DocumentTextIcon className="h-4 w-4" />,
        action: () => onViewKYC(churchId),
        variant: 'ghost'
      }
    ];

    // Add status-specific actions
    if (!isActive) {
      items.push({
        label: 'Activate Church',
        icon: <CheckCircleIcon className="h-4 w-4" />,
        action: () => onActivate(churchId),
        variant: 'success'
      });
    } else {
      items.push({
        label: 'Deactivate Church',
        icon: <XCircleIcon className="h-4 w-4" />,
        action: () => onDeactivate(churchId),
        variant: 'warning'
      });
    }

    // Add KYC-specific actions
    if (kycStatus === 'pending') {
      items.push(
        {
          label: 'Approve KYC',
          icon: <CheckCircleIcon className="h-4 w-4" />,
          action: () => onApproveKYC(churchId),
          variant: 'success'
        },
        {
          label: 'Reject KYC',
          icon: <XCircleIcon className="h-4 w-4" />,
          action: () => onRejectKYC(churchId),
          variant: 'danger'
        }
      );
    }

    // Add payout action
    items.push({
      label: 'Trigger Payout',
      icon: <CurrencyDollarIcon className="h-4 w-4" />,
      action: () => onTriggerPayout(churchId),
      variant: 'primary'
    });

    // Add delete action (dangerous)
    items.push({
      label: 'Delete Church',
      icon: <TrashIcon className="h-4 w-4" />,
      action: () => onDelete(churchId),
      variant: 'danger'
    });

    return items;
  };

  const actionItems = getActionItems();

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant="ghost"
        size="sm"
        icon={<EllipsisVerticalIcon className="h-4 w-4" />}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        disabled={disabled}
        className="relative"
      />
      
      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
          <div className="py-1" role="menu">
            <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                {churchName}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Status: {status} • KYC: {kycStatus}
              </p>
            </div>
            
            {actionItems.map((item, index) => (
              <button
                key={index}
                onClick={(e) => {
                  e.stopPropagation();
                  handleAction(item.action);
                }}
                className={`w-full text-left px-4 py-2 text-sm flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700 ${
                  item.variant === 'danger' 
                    ? 'text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20' 
                    : item.variant === 'success'
                    ? 'text-green-700 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20'
                    : item.variant === 'warning'
                    ? 'text-yellow-700 dark:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/20'
                    : 'text-gray-700 dark:text-gray-300'
                }`}
                role="menuitem"
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ChurchActionsDropdown;
