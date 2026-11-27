import React, { useMemo, useState } from 'react';
import {
  Badge,
  Card,
  Empty,
  Spin,
  Table,
} from 'antd';
import { PaginationCustom } from '@/components/ui/PaginationCustom';
import { useIsMobile } from '@/hooks/useIsMobile';
import { OrderDrawer } from '../components/OrderDrawer';
import { OrderFilterHeader } from '../components/OrderFilterHeader';
import { OrderMobileCard } from '../components/OrderMobileCard';
import { OrderStatusTabs } from '../components/OrderStatusTabs';
import { getOrderColumns } from '../config/columns';
import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
} from '../constant';
import { useOrders, useOrderSummary } from '../hooks/useOrders';
import type {
  FulfillmentType,
  OrderDto,
  OrderStatusFilter,
  OrdersParams,
  PaymentStatus,
} from '../type';

export const OrderPage: React.FC = () => {
  const isMobile = useIsMobile(768);

  const [params, setParams] = useState<OrdersParams>({
    page: DEFAULT_PAGE,
    pageSize: DEFAULT_PAGE_SIZE,
    keyword: undefined,
    status: undefined,
    paymentStatus: undefined,
    fulfillmentType: undefined,
    fromDate: undefined,
    toDate: undefined,
  });

  const [searchText, setSearchText] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const { data: ordersData, isLoading } = useOrders(params);
  const { data: summaryData } = useOrderSummary({ keyword: params.keyword });

  const handleSearch = (value: string) => {
    setParams((prev) => ({
      ...prev,
      page: 1,
      keyword: value.trim() || undefined,
    }));
  };

  const handleFulfillmentChange = (fulfillmentType?: FulfillmentType) => {
    setParams((prev) => ({
      ...prev,
      page: 1,
      fulfillmentType,
    }));
  };

  const handlePaymentStatusChange = (paymentStatus?: PaymentStatus) => {
    setParams((prev) => ({
      ...prev,
      page: 1,
      paymentStatus,
    }));
  };

  const handleDateRangeChange = (fromDate?: string, toDate?: string) => {
    setParams((prev) => ({
      ...prev,
      page: 1,
      fromDate,
      toDate,
    }));
  };

  const handleStatusTabChange = (status: OrderStatusFilter) => {
    setParams((prev) => ({
      ...prev,
      page: 1,
      status: status === 'all' ? undefined : status,
    }));
  };

  const handleResetFilters = () => {
    setSearchText('');
    setParams({
      page: DEFAULT_PAGE,
      pageSize: DEFAULT_PAGE_SIZE,
      keyword: undefined,
      status: undefined,
      paymentStatus: undefined,
      fulfillmentType: undefined,
      fromDate: undefined,
      toDate: undefined,
    });
  };

  const handlePageChange = (page: number, pageSize: number) => {
    setParams((prev) => ({
      ...prev,
      page,
      pageSize,
    }));
  };

  const handleOpenDetail = (order: OrderDto) => {
    setSelectedOrderId(order.id);
    setDrawerOpen(true);
  };

  const columns = useMemo(() => getOrderColumns(), []);

  const items = ordersData?.items || [];
  const totalCount = ordersData?.totalCount || 0;
  const activeTab: OrderStatusFilter = params.status ?? 'all';

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-stone-800 m-0">
              Quản lý đơn hàng
            </h1>
            <Badge
              count={summaryData?.all ?? totalCount}
              showZero
              overflowCount={999}
              className="[&_.ant-badge-count]:bg-stone-200 [&_.ant-badge-count]:text-stone-700 [&_.ant-badge-count]:font-bold"
            />
          </div>
          <p className="text-xs text-stone-500 mt-0.5">
            Theo dõi, xác nhận và cập nhật trạng thái đơn hàng theo thời gian thực
          </p>
        </div>
      </div>

      <Card
        className="rounded-xl border border-stone-200 shadow-xs overflow-hidden"
        classNames={{
          header: 'p-4! border-b border-stone-200 bg-stone-50/50',
          body: 'p-4! pt-0!',
        }}
        title={
          <OrderFilterHeader
            searchText={searchText}
            params={params}
            isMobile={Boolean(isMobile)}
            onSearchTextChange={setSearchText}
            onSearch={handleSearch}
            onFulfillmentChange={handleFulfillmentChange}
            onPaymentStatusChange={handlePaymentStatusChange}
            onDateRangeChange={handleDateRangeChange}
            onResetFilters={handleResetFilters}
          />
        }
      >
        <OrderStatusTabs
          activeStatus={activeTab}
          summary={summaryData}
          onChange={handleStatusTabChange}
        />

        {isLoading ? (
          <div className="py-24 text-center">
            <Spin description="Đang tải danh sách đơn hàng..." />
          </div>
        ) : items.length === 0 ? (
          <div className="py-20 text-center">
            <Empty description="Không có đơn hàng" />
          </div>
        ) : !isMobile ? (
          <>
            <Table
              rowKey="id"
              columns={columns}
              dataSource={items}
              pagination={false}
              scroll={{ x: 'max-content' }}
              onRow={(record) => ({
                onClick: () => handleOpenDetail(record),
                className: 'cursor-pointer hover:bg-stone-50/80 transition-colors',
              })}
              className="mt-2! [&_.ant-table-thead_th]:bg-stone-50/80 [&_.ant-table-thead_th]:text-stone-700 [&_.ant-table-thead_th]:font-bold [&_.ant-table-thead_th]:text-xs [&_.ant-table-tbody_td]:py-3.5"
            />
            <PaginationCustom
              current={params.page || DEFAULT_PAGE}
              pageSize={params.pageSize || DEFAULT_PAGE_SIZE}
              total={totalCount}
              currentItemsCount={items.length}
              itemLabel="đơn hàng"
              onChange={handlePageChange}
            />
          </>
        ) : (
          <div className="mt-4 space-y-3!">
            {items.map((item) => (
              <OrderMobileCard
                key={item.id}
                order={item}
                onViewDetail={handleOpenDetail}
              />
            ))}

            <PaginationCustom
              current={params.page || DEFAULT_PAGE}
              pageSize={params.pageSize || DEFAULT_PAGE_SIZE}
              total={totalCount}
              currentItemsCount={items.length}
              itemLabel="đơn hàng"
              onChange={handlePageChange}
            />
          </div>
        )}
      </Card>

      <OrderDrawer
        open={drawerOpen}
        orderId={selectedOrderId}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
};

export default OrderPage;
