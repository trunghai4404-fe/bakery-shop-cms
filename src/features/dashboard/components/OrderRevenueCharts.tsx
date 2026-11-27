import React, { useMemo, useState } from 'react';
import { Card, Empty, Spin } from 'antd';
import { ORDER_STATUS_CONFIG } from '@/features/orders/constant';
import type { AdminOrderStatisticsDto, OrderStatus } from '@/features/orders/type';

export interface OrderRevenueChartsProps {
  stats?: AdminOrderStatisticsDto;
  isLoading?: boolean;
}

interface StatusSlice {
  status: OrderStatus;
  label: string;
  count: number;
  hex: string;
  percentage: number;
}

export const OrderRevenueCharts: React.FC<OrderRevenueChartsProps> = ({
  stats,
  isLoading = false,
}) => {
  const [hoveredStatus, setHoveredStatus] = useState<OrderStatus | null>(null);

  const slices = useMemo<StatusSlice[]>(() => {
    if (!stats) return [];
    const total = stats.totalOrders || 0;
    const raw: Array<{ status: OrderStatus; count: number }> = [
      { status: 'Pending', count: stats.pendingCount },
      { status: 'Confirmed', count: stats.confirmedCount },
      { status: 'Preparing', count: stats.preparingCount },
      { status: 'ReadyForPickup', count: stats.readyForPickupCount },
      { status: 'Shipping', count: stats.shippingCount },
      { status: 'Completed', count: stats.completedCount },
      { status: 'Cancelled', count: stats.cancelledCount },
    ];

    return raw.map((item) => ({
      status: item.status,
      label: ORDER_STATUS_CONFIG[item.status].label,
      count: item.count,
      hex: ORDER_STATUS_CONFIG[item.status].hex,
      percentage: total > 0 ? Math.round((item.count / total) * 100) : 0,
    }));
  }, [stats]);

  const totalOrders = stats?.totalOrders ?? 0;

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const nonZeroSlices = slices.filter((s) => s.count > 0);
  const donutSegments = nonZeroSlices.reduce<
    Array<StatusSlice & { dashLength: number; dashOffset: number }>
  >((acc, slice) => {
    const previousTotal = acc.reduce((sum, item) => sum + item.dashLength, 0);
    const dashLength = totalOrders > 0 ? (slice.count / totalOrders) * circumference : 0;
    acc.push({
      ...slice,
      dashLength,
      dashOffset: -previousTotal,
    });
    return acc;
  }, []);

  const activeSlice = hoveredStatus
    ? slices.find((s) => s.status === hoveredStatus)
    : null;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      <Card
        className="rounded-xl border border-stone-200 shadow-xs"
        classNames={{
          header: 'px-4! py-3! border-b border-stone-200 bg-surface-container-low',
          body: 'p-4!',
        }}
        title={
          <div>
            <div className="text-sm font-bold text-on-surface">
              Phân bổ trạng thái đơn hàng
            </div>
          </div>
        }
      >
        {isLoading ? (
          <div className="py-16 text-center">
            <Spin />
          </div>
        ) : totalOrders === 0 ? (
          <Empty description="Chưa có dữ liệu đơn hàng" className="py-8" />
        ) : (
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="relative w-40 h-40 shrink-0">
              <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="#F3E7E2"
                  strokeWidth="20"
                />
                {donutSegments.map((seg) => {
                  const isHovered = hoveredStatus === seg.status;
                  return (
                    <circle
                      key={seg.status}
                      cx="80"
                      cy="80"
                      r={radius}
                      fill="none"
                      stroke={seg.hex}
                      strokeWidth={isHovered ? 24 : 20}
                      strokeDasharray={`${seg.dashLength} ${circumference}`}
                      strokeDashoffset={seg.dashOffset}
                      className="transition-all duration-200 cursor-pointer"
                      onMouseEnter={() => setHoveredStatus(seg.status)}
                      onMouseLeave={() => setHoveredStatus(null)}
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-3">
                <span className="text-xl font-extrabold text-on-surface leading-tight">
                  {activeSlice ? activeSlice.count : totalOrders}
                </span>
                <span className="text-[11px] font-semibold text-on-surface-variant line-clamp-1">
                  {activeSlice ? activeSlice.label : 'Tổng đơn'}
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2">
              {slices.map((slice) => (
                <div
                  key={slice.status}
                  onMouseEnter={() => setHoveredStatus(slice.status)}
                  onMouseLeave={() => setHoveredStatus(null)}
                  className={`flex items-center justify-between text-xs px-2 py-1 rounded-md transition-colors cursor-pointer ${hoveredStatus === slice.status ? 'bg-surface-container-high' : ''
                    }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: slice.hex }}
                    />
                    <span className="text-on-surface font-medium truncate">
                      {slice.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-bold text-on-surface">{slice.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

export default OrderRevenueCharts;

