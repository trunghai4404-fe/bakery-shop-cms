import React, { useCallback, useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  Empty,
  Input,
  Select,
  Spin,
  Switch,
  Table,
} from 'antd';
import type { TableProps } from 'antd/es/table';
import {
  ClockCircleOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { CanAccess } from '@/components/common/CanAccess';
import { CardCustom } from '@/components/ui/CardCustom';
import { PaginationCustom } from '@/components/ui/PaginationCustom';
import { PERMISSIONS } from '@/constants/permissions';
import { useIsMobile } from '@/hooks/useIsMobile';
import { usePermission } from '@/hooks/usePermission';
import { StoreDrawer } from '../components/StoreDrawer';
import { getStoreColumns } from '../config/columns';
import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  STORE_IS_ACTIVE_OPTIONS,
} from '../constant';
import { useStores, useToggleStoreActive } from '../hooks/useStores';
import type { StoreDto, StoresParams } from '../type';

export const StorePage: React.FC = () => {
  const isMobile = useIsMobile(768);
  const { can } = usePermission();
  const canUpdate = can(PERMISSIONS.STORE_UPDATE);

  const [params, setParams] = useState<StoresParams>({
    page: DEFAULT_PAGE,
    pageSize: DEFAULT_PAGE_SIZE,
    search: undefined,
    isActive: undefined,
  });

  const [drawerState, setDrawerState] = useState<{
    open: boolean;
    mode: 'create' | 'detail';
    storeId: number | null;
  }>({
    open: false,
    mode: 'create',
    storeId: null,
  });

  const [togglingId, setTogglingId] = useState<number | null>(null);

  const { data: storesData, isLoading, isFetching } = useStores(params);
  const toggleMutation = useToggleStoreActive();

  const handleSearch = (value: string) => {
    setParams((prev) => ({
      ...prev,
      search: value.trim() || undefined,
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
      sortBy: undefined,
      isDescending: undefined,
    });
  };

  const handleTableChange: TableProps<StoreDto>['onChange'] = (pagination, _, sorter) => {
    const singleSorter = Array.isArray(sorter) ? sorter[0] : sorter;
    setParams((prev) => ({
      ...prev,
      page: pagination.current || 1,
      pageSize: pagination.pageSize || DEFAULT_PAGE_SIZE,
      sortBy: singleSorter?.order && singleSorter?.field ? String(singleSorter.field) : undefined,
      isDescending: singleSorter?.order === 'descend',
    }));
  };

  const handleToggleActive = useCallback(
    async (record: StoreDto, checked: boolean, e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (!canUpdate) return;
      try {
        setTogglingId(record.id);
        await toggleMutation.mutateAsync({ id: record.id, data: { isActive: checked } });
      } finally {
        setTogglingId(null);
      }
    },
    [canUpdate, toggleMutation]
  );

  const hasActiveFilters =
    params.search !== undefined ||
    params.isActive !== undefined ||
    params.sortBy !== undefined;

  const columns = useMemo(
    () =>
      getStoreColumns({
        togglingId,
        onToggleActive: handleToggleActive,
        canUpdate,
        params,
      }),
    [togglingId, handleToggleActive, canUpdate, params]
  );

  const items = storesData?.items || [];

  return (
    <div className="space-y-4 min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-stone-900 tracking-tight">
              Quản lý cửa hàng
            </h1>
            <Badge
              count={storesData?.totalCount || 0}
              showZero
              color="#d97706"
              overflowCount={999}
            />
          </div>
          <p className="text-xs text-stone-500 mt-0.5">
            Quản lý danh sách chi nhánh cửa hàng, địa giới, tọa độ và trạng thái hoạt động
          </p>
        </div>

        <CanAccess permission={PERMISSIONS.STORE_CREATE}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={() => setDrawerState({ open: true, mode: 'create', storeId: null })}
            className="bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-md! shadow-xs"
          >
            Thêm cửa hàng
          </Button>
        </CanAccess>
      </div>

      <Card
        size="small"
        className="border-stone-200 shadow-xs rounded-xl overflow-hidden"
        classNames={{
          header: 'p-4!',
        }}
        title={
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-5">
              <Input.Search
                placeholder="Tìm kiếm theo tên hoặc địa chỉ..."
                allowClear
                enterButton
                onSearch={handleSearch}
                className="w-full"
              />
            </div>

            <div className="md:col-span-4">
              <Select
                placeholder="Trạng thái..."
                className="w-full"
                value={params.isActive === undefined ? 'all' : String(params.isActive)}
                onChange={handleActiveChange}
                options={STORE_IS_ACTIVE_OPTIONS}
              />
            </div>

            {!isMobile && (
              <div className="flex justify-end md:col-span-3">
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
            <Spin size="large" description="Đang tải danh sách cửa hàng..." />
          </div>
        ) : items.length === 0 ? (
          <Empty description="Không có cửa hàng nào" className="py-12" />
        ) : isMobile ? (
          <div className="space-y-3 p-2">
            {items.map((item) => (
              <CardCustom
                key={item.id}
                clickable
                onViewDetail={() =>
                  setDrawerState({ open: true, mode: 'detail', storeId: item.id })
                }
                title={<span className="font-bold text-stone-900 text-sm">{item.name}</span>}
                extra={
                  <div onClick={(e) => e.stopPropagation()}>
                    <Switch
                      size="small"
                      checked={item.isActive}
                      disabled={!canUpdate}
                      loading={togglingId === item.id}
                      onChange={(checked, e) =>
                        handleToggleActive(item, checked, e as unknown as React.MouseEvent)
                      }
                    />
                  </div>
                }
              >
                <div className="space-y-2 text-xs text-stone-600">
                  <div className="flex items-start gap-1.5">
                    <EnvironmentOutlined className="text-amber-700 mt-0.5 shrink-0" />
                    <span className="line-clamp-2 text-stone-800">{item.address}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 font-mono">
                      <PhoneOutlined className="text-stone-400" />
                      {item.phone || '—'}
                    </span>
                    <span className="flex items-center gap-1 text-stone-500">
                      <ClockCircleOutlined />
                      {item.openingHours || '—'}
                    </span>
                  </div>
                </div>
              </CardCustom>
            ))}

            <div className="pt-3 flex justify-center">
              <PaginationCustom
                current={params.page || 1}
                pageSize={params.pageSize || DEFAULT_PAGE_SIZE}
                total={storesData?.totalCount || 0}
                onChange={(page, pageSize) =>
                  setParams((prev) => ({ ...prev, page, pageSize }))
                }
                showSizeChanger
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <Table
              rowKey="id"
              columns={columns}
              dataSource={items}
              pagination={false}
              onChange={handleTableChange}
              scroll={{ x: 'max-content' }}
              onRow={(record) => ({
                onClick: () =>
                  setDrawerState({ open: true, mode: 'detail', storeId: record.id }),
                className: 'cursor-pointer hover:bg-amber-50/40 transition-colors',
              })}
            />

            <div className="flex justify-end pt-2">
              <PaginationCustom
                current={params.page || 1}
                pageSize={params.pageSize || DEFAULT_PAGE_SIZE}
                total={storesData?.totalCount || 0}
                onChange={(page, pageSize) =>
                  setParams((prev) => ({ ...prev, page, pageSize }))
                }
                showSizeChanger
              />
            </div>
          </div>
        )}
      </Card>

      <StoreDrawer
        open={drawerState.open}
        onClose={() => setDrawerState((prev) => ({ ...prev, open: false }))}
        mode={drawerState.mode}
        storeId={drawerState.storeId}
      />
    </div>
  );
};

export default StorePage;
