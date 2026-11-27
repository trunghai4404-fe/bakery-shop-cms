import { Spin } from 'antd';
import {
  FiDollarSign,
  FiTrendingUp,
} from 'react-icons/fi';
import { formatCurrency } from '@/lib/helper';
import type { AdminOrderStatisticsDto } from '@/features/orders/type';

export interface OrderStatsOverviewProps {
  stats?: AdminOrderStatisticsDto;
  isLoading?: boolean;
}

export const OrderStatsOverview = ({
  stats,
  isLoading = false,
}: OrderStatsOverviewProps) => {

  const cards = [
    {
      key: 'todayRevenue',
      label: 'Doanh thu hôm nay',
      value: formatCurrency(stats?.todayRevenue ?? 0),
      subtext: 'Tổng giá trị đơn ghi nhận trong ngày',
      icon: <FiDollarSign className="w-5 h-5" />,
      iconClass: 'bg-primary-container text-on-primary-container',
    },
    {
      key: 'monthRevenue',
      label: 'Doanh thu tháng này',
      value: formatCurrency(stats?.monthRevenue ?? 0),
      subtext: 'Lũy kế doanh thu trong tháng hiện tại',
      icon: <FiTrendingUp className="w-5 h-5" />,
      iconClass: 'bg-success-container text-on-success-container',
    },
  ];

  return (
    <Spin spinning={isLoading}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {cards.map((card) => (
          <div
            key={card.key}
            className="p-4 bg-surface-container-lowest rounded-xl border border-outline-variant/50 shadow-xs flex items-start justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-on-surface-variant m-0">
                {card.label}
              </p>
              <p className="text-xl font-extrabold text-on-surface mt-1 mb-0 truncate">
                {card.value}
              </p>
              <span className="text-xs text-on-surface-variant mt-1 block">
                {card.subtext}
              </span>
            </div>
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${card.iconClass}`}
            >
              {card.icon}
            </div>
          </div>
        ))}
      </div>
    </Spin>
  );
};

export default OrderStatsOverview;

