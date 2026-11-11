import React, { useMemo, useState } from 'react';
import {
  Table,
  Button,
  Input,
  Select,
  Switch,
  Tag,
  Card,
  Spin,
  Empty,
  Badge,
} from 'antd';
import type { TableProps } from 'antd/es/table';
import {
  PlusOutlined,
  ReloadOutlined,
  PictureOutlined,
} from '@ant-design/icons';

import {
  useBanners,
  useToggleBannerActive,
} from '../hooks/useBanners';
import { getBannerColumns } from '../config/columns';
import {
  BANNER_IS_ACTIVE_OPTIONS,
  BANNER_STATUS_OPTIONS,
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
} from '../constant';
import type { BannerItem, BannersParams } from '../type';
import { BannerDrawer } from '../components/BannerDrawer';
import { BannerStatusTag, BannerActionTag } from '../components/BannerStatusTag';
import { formatTime, DATE_TIME_FORMATS } from '@/lib/helper';
import { useIsMobile } from '@/hooks/useIsMobile';
import { CardCustom } from '@/components/ui/CardCustom';
import { PaginationCustom } from '@/components/ui/PaginationCustom';

export const BannerPage: React.FC = () => {
  const isMobile = useIsMobile(768);

  const [params, setParams] = useState<BannersParams>({
    page: DEFAULT_PAGE,
    pageSize: DEFAULT_PAGE_SIZE,
    search: undefined,
    isActive: undefined,
    status: undefined,
  });

  const [drawerState, setDrawerState] = useState<{
    open: boolean;
    mode: 'create' | 'detail';
    bannerId?: string | null;
  }>({
    open: false,
    mode: 'create',
    bannerId: null,
  });

  const [togglingId, setTogglingId] = useState<string | null>(null);

  const { data: bannersData, isLoading, isFetching } = useBanners(params);
  const toggleMutation = useToggleBannerActive();

  const handleSearch = (value: string) => {
    setParams((prev) => ({
      ...prev,
      search: value ? value.trim() : undefined,
      page: 1,
    }));
  };

  const handleStatusChange = (value: string) => {
    setParams((prev) => ({
      ...prev,
      status: value === 'all' ? undefined : Number(value),
      page: 1,
    }));
  };

  const handleActiveChange = (value: string) => {
    setParams((prev) => ({
      ...prev,
      isActive: value === 'all' ? undefined : value === 'true',
      page: 1,
    }));
  };

  const handleResetFilters = () => {
    setParams({
      page: DEFAULT_PAGE,
      pageSize: DEFAULT_PAGE_SIZE,
      search: undefined,
      isActive: undefined,
      status: undefined,
      sortBy: undefined,
      isDescending: undefined,
    });
  };

  const handleTableChange: TableProps<BannerItem>['onChange'] = (pagination, _, sorter) => {
    const singleSorter = Array.isArray(sorter) ? sorter[0] : sorter;
    setParams((prev) => ({
      ...prev,
      page: pagination.current || 1,
      pageSize: pagination.pageSize || 10,
      sortBy: singleSorter?.order && singleSorter?.field ? String(singleSorter.field) : undefined,
      isDescending: singleSorter?.order === 'descend',
    }));
  };

  const handleToggleActive = async (record: BannerItem, checked: boolean, e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      setTogglingId(record.id);
      await toggleMutation.mutateAsync({ id: record.id, data: { isActive: checked } });
    } finally {
      setTogglingId(null);
    }
  };

  const hasActiveFilters =
    params.search !== undefined ||
    params.isActive !== undefined ||
    params.status !== undefined ||
    params.sortBy !== undefined;

  const columns = useMemo(
    () =>
      getBannerColumns({
        togglingId,
        onToggleActive: handleToggleActive,
        params,
      }),
    [togglingId, params]
  );

  return (
    <div className="space-y-4 min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-stone-900 tracking-tight">
              Quản lý Banner
            </h1>
            <Badge
              count={bannersData?.totalCount || 0}
              showZero
              color="#d97706"
              overflowCount={999}
            />
          </div>
          <p className="text-xs text-stone-500 mt-0.5">
            Cấu hình banner hiển thị trên trang chủ và ứng dụng di động của cửa hàng
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={() => setDrawerState({ open: true, mode: 'create', bannerId: null })}
            className="bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-md! shadow-xs"
          >
            Thêm mới Banner
          </Button>
        </div>
      </div>

      <Card
        size="small"
        className="border-stone-200 shadow-xs rounded-xl overflow-hidden"
        classNames={{
          header: 'p-4!',
        }}
        title={
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-4">
              <Input.Search
                placeholder="Tìm kiếm theo tiêu đề banner..."
                allowClear
                enterButton
                onSearch={handleSearch}
                className="w-full"
              />
            </div>

            <div className="md:col-span-3">
              <Select
                placeholder="Trạng thái..."
                className="w-full"
                value={params.status === undefined ? 'all' : String(params.status)}
                onChange={handleStatusChange}
                options={BANNER_STATUS_OPTIONS}
              />
            </div>

            <div className="md:col-span-3">
              <Select
                placeholder="Kích hoạt..."
                className="w-full"
                value={params.isActive === undefined ? 'all' : String(params.isActive)}
                onChange={handleActiveChange}
                options={BANNER_IS_ACTIVE_OPTIONS}
              />
            </div>

            {!isMobile && (
              <div className="flex justify-end md:col-span-2">
                <Button
                  disabled={!hasActiveFilters}
                  onClick={handleResetFilters}
                  icon={<ReloadOutlined />}
                >
                  Đặt lại
                </Button>
              </div>
            )}
          </div>
        }
      >
        {isLoading || isFetching ? (
          <div className="py-20 text-center">
            <Spin size="large" description="Đang tải danh sách banner..." />
          </div>
        ) : !bannersData?.items || bannersData.items.length === 0 ? (
          <Empty description="Không có banner nào" className="py-12" />
        ) : isMobile ? (
          <div className="space-y-3 p-2">
            {bannersData.items.map((item) => (
              <CardCustom
                key={item.id}
                title={<span className="font-bold text-stone-900 text-sm">{item.title}</span>}
                extra={
                  <div onClick={(e) => e.stopPropagation()}>
                    <Switch
                      size="small"
                      checked={item.isActive}
                      loading={togglingId === item.id}
                      onChange={(checked, e) => handleToggleActive(item, checked, e as unknown as React.MouseEvent)}
                      className="bg-stone-300"
                    />
                  </div>
                }
                clickable
                onViewDetail={() => setDrawerState({ open: true, mode: 'detail', bannerId: item.id })}
                classNames={{ body: 'p-3!' }}
              >
                <div className="flex gap-3">
                  <div className="w-24 h-16 rounded-lg border border-stone-200 overflow-hidden bg-stone-100 shrink-0">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-stone-400">
                        <PictureOutlined />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-1.5 min-w-0">
                    <div className="flex flex-wrap gap-1">
                      <BannerStatusTag
                        statusValue={item.statusValue}
                        fallbackText={item.status}
                        className="m-0 text-[11px]"
                      />
                      <BannerActionTag
                        actionTypeValue={item.actionTypeValue}
                        fallbackText={item.actionType}
                        className="m-0 text-[11px]"
                      />
                      <Tag color="cyan" className="m-0 text-[11px] font-mono">
                        Thứ tự: #{item.sortOrder}
                      </Tag>
                    </div>

                    <div className="text-xs text-stone-500">
                      {item.startDate || item.endDate ? (
                        <span>
                          {formatTime(item.startDate, DATE_TIME_FORMATS.DATE)} - {formatTime(item.endDate, DATE_TIME_FORMATS.DATE)}
                        </span>
                      ) : (
                        <span>Vô thời hạn</span>
                      )}
                    </div>
                  </div>
                </div>
              </CardCustom>
            ))}
          </div>
        ) : (
          <Table<BannerItem>
            columns={columns}
            dataSource={bannersData.items}
            rowKey="id"
            pagination={false}
            onChange={handleTableChange}
            size="middle"
            scroll={{ x: 'max-content' }}
            onRow={(record) => ({
              onClick: () => setDrawerState({ open: true, mode: 'detail', bannerId: record.id }),
              className: 'cursor-pointer hover:bg-stone-50 transition-colors',
            })}
          />
        )}

        {bannersData && bannersData.totalCount > 0 && (
          <PaginationCustom
            current={params.page}
            pageSize={params.pageSize}
            total={bannersData.totalCount}
            currentItemsCount={bannersData.items?.length || 0}
            itemLabel="banner"
            onChange={(page, pageSize) =>
              setParams((prev) => ({ ...prev, page, pageSize }))
            }
          />
        )}
      </Card>

      <BannerDrawer
        open={drawerState.open}
        mode={drawerState.mode}
        bannerId={drawerState.bannerId}
        onClose={() => setDrawerState({ open: false, mode: 'detail', bannerId: null })}
      />
    </div>
  );
};

export default BannerPage;
