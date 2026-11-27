import React from 'react';
import { useOrderStatistics } from '@/features/orders/hooks/useOrders';
import { OrderRevenueCharts } from './components/OrderRevenueCharts';
import { OrderStatsOverview } from './components/OrderStatsOverview';
import { PaymentMethodCard } from './components/PaymentMethodCard';
import { ShippingMethodCard } from './components/ShippingMethodCard';

export const DashboardPage: React.FC = () => {
  const { data: statistics, isLoading } = useOrderStatistics();

  return (
    <div className="space-y-5">
      {/* <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-800 m-0">
          Tổng quan hệ thống
        </h1>
      </div> */}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-5!">
          <OrderStatsOverview stats={statistics} isLoading={isLoading} />
          <OrderRevenueCharts stats={statistics} isLoading={isLoading} />
        </div>

        <div className="lg:col-span-4 space-y-4!">
          <PaymentMethodCard />
          <ShippingMethodCard />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
