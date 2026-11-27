import React, { useState } from 'react';
import { Badge, Button, DatePicker, Input, Select } from 'antd';
import { FilterOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs, { type Dayjs } from 'dayjs';
import {
  FULFILLMENT_TYPE_OPTIONS,
  PAYMENT_STATUS_FILTER_OPTIONS,
} from '../constant';
import type { FulfillmentType, OrdersParams, PaymentStatus } from '../type';

const { RangePicker } = DatePicker;

export interface OrderFilterHeaderProps {
  searchText: string;
  params: OrdersParams;
  isMobile: boolean;
  onSearchTextChange: (value: string) => void;
  onSearch: (value: string) => void;
  onFulfillmentChange: (value?: FulfillmentType) => void;
  onPaymentStatusChange: (value?: PaymentStatus) => void;
  onDateRangeChange: (fromDate?: string, toDate?: string) => void;
  onResetFilters: () => void;
}

export const OrderFilterHeader: React.FC<OrderFilterHeaderProps> = ({
  searchText,
  params,
  isMobile,
  onSearchTextChange,
  onSearch,
  onFulfillmentChange,
  onPaymentStatusChange,
  onDateRangeChange,
  onResetFilters,
}) => {
  const [showFilters, setShowFilters] = useState(false);

  const dateRangeValue: [Dayjs | null, Dayjs | null] | null =
    params.fromDate || params.toDate
      ? [
        params.fromDate ? dayjs(params.fromDate) : null,
        params.toDate ? dayjs(params.toDate) : null,
      ]
      : null;

  const activeFilterCount =
    Number(Boolean(params.fulfillmentType)) +
    Number(Boolean(params.paymentStatus)) +
    Number(Boolean(params.fromDate || params.toDate));

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="w-full sm:max-w-md">
          <Input.Search
            value={searchText}
            onChange={(e) => {
              const val = e.target.value;
              onSearchTextChange(val);
              if (!val) {
                onSearch('');
              }
            }}
            placeholder="Tìm theo mã đơn hàng (VD: ORD...)..."
            allowClear
            enterButton="Tìm kiếm"
            onSearch={onSearch}
            className="w-full"
          />
        </div>

        <div className="flex items-center justify-end gap-2">
          <Button
            icon={<FilterOutlined />}
            type={showFilters || activeFilterCount > 0 ? 'primary' : 'default'}
            ghost={showFilters || activeFilterCount > 0}
            onClick={() => setShowFilters((prev) => !prev)}
            block={isMobile}
            className="inline-flex items-center justify-center gap-1.5 font-medium rounded-md!"
          >
            <span>Bộ lọc</span>
            {activeFilterCount > 0 && (
              <Badge
                count={activeFilterCount}
                size="small"
                className="[&_.ant-badge-count]:bg-primary [&_.ant-badge-count]:text-on-primary [&_.ant-badge-count]:font-bold [&_.ant-badge-count]:shadow-none"
              />
            )}
          </Button>
        </div>
      </div>

      {showFilters && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3 items-center pt-3 border-t border-stone-200/80">
          <div className="md:col-span-3">
            <Select
              className="w-full"
              placeholder="Hình thức nhận"
              value={params.fulfillmentType === undefined ? 'all' : params.fulfillmentType}
              onChange={(value) =>
                onFulfillmentChange(value === 'all' ? undefined : (value as FulfillmentType))
              }
              options={FULFILLMENT_TYPE_OPTIONS}
            />
          </div>

          <div className="md:col-span-3">
            <Select
              className="w-full"
              placeholder="Thanh toán"
              value={params.paymentStatus === undefined ? 'all' : params.paymentStatus}
              onChange={(value) =>
                onPaymentStatusChange(value === 'all' ? undefined : (value as PaymentStatus))
              }
              options={PAYMENT_STATUS_FILTER_OPTIONS}
            />
          </div>

          <div className="md:col-span-4">
            <RangePicker
              className="w-full"
              placeholder={['Từ ngày', 'Đến ngày']}
              format="DD/MM/YYYY"
              allowClear
              value={dateRangeValue}
              onChange={(dates) => {
                const fromDate = dates?.[0] ? dates[0].startOf('day').toISOString() : undefined;
                const toDate = dates?.[1] ? dates[1].endOf('day').toISOString() : undefined;
                onDateRangeChange(fromDate, toDate);
              }}
            />
          </div>

          <div className="flex justify-end md:col-span-2">
            <Button
              onClick={onResetFilters}
              icon={<ReloadOutlined />}
              block={isMobile}
            >
              Đặt lại
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderFilterHeader;
