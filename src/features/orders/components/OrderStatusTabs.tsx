import React from 'react';
import { Tabs } from 'antd';
import { ORDER_STATUS_TABS } from '../constant';
import type { OrderStatusFilter, OrderSummaryDto } from '../type';

export interface OrderStatusTabsProps {
  activeStatus: OrderStatusFilter;
  summary?: OrderSummaryDto;
  onChange: (status: OrderStatusFilter) => void;
}

export const OrderStatusTabs: React.FC<OrderStatusTabsProps> = ({
  activeStatus,
  summary,
  onChange,
}) => {
  const items = ORDER_STATUS_TABS.map((tab) => {
    const count = summary ? summary[tab.summaryKey] : 0;
    const isActive = activeStatus === tab.key;
    return {
      key: tab.key,
      label: (
        <span className="inline-flex items-center gap-1 py-0.5">
          <span className={isActive ? 'font-bold text-on-primary-container' : 'font-medium text-stone-600'}>
            {tab.label}
          </span>
          <span className={isActive ? 'font-bold text-on-primary-container/80 text-xs' : 'font-medium text-stone-400 text-xs'}>
            ({count})
          </span>
        </span>
      ),
    };
  });

  return (
    <Tabs
      activeKey={activeStatus}
      onChange={(key) => onChange(key as OrderStatusFilter)}
      type="line"
      items={items}
      tabBarStyle={{ margin: 0 }}
      className="[&_.ant-tabs-tab]:ml-4! [&_.ant-tabs-tab:hover_.ant-tabs-tab-btn]:text-on-primary-container [&_.ant-tabs-tab-active_.ant-tabs-tab-btn]:text-on-primary-container!` [&_.ant-tabs-ink-bar]:bg-[#9E546B]! [&_.ant-tabs-ink-bar]:h-0.5!"
    />
  );
};

export default OrderStatusTabs;

