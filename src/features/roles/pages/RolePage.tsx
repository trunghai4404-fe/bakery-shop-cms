import React, { useMemo, useState } from 'react';
import {
  Card,
  Input,
  Button,
  Badge,
  Spin,
  Empty,
  Table,
} from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useRoles } from '../hooks/useRoles';
import { getRoleColumns } from '../config/columns';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '../constant';
import type { RoleItem, RolesParams } from '../type';
import { RoleDrawer } from '../components/RoleDrawer';
import { RoleCodeTag, RoleSystemTag } from '../components/RoleTag';
import { formatTime, DATE_TIME_FORMATS } from '@/lib/helper';
import { useIsMobile } from '@/hooks/useIsMobile';
import { CardCustom } from '@/components/ui/CardCustom';
import { PaginationCustom } from '@/components/ui/PaginationCustom';
import { CanAccess } from '@/components/common/CanAccess';

export const RolePage: React.FC = () => {
  const isMobile = useIsMobile(768);

  const [params, setParams] = useState<RolesParams>({
    page: DEFAULT_PAGE,
    pageSize: DEFAULT_PAGE_SIZE,
    search: '',
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'create' | 'detail'>('create');
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);

  const { data, isLoading } = useRoles(params);

  const handleSearch = (value: string) => {
    setParams((prev) => ({
      ...prev,
      page: 1,
      search: value.trim() || undefined,
    }));
  };

  const handlePageChange = (page: number, pageSize: number) => {
    setParams((prev) => ({
      ...prev,
      page,
      pageSize,
    }));
  };

  const handleOpenCreate = () => {
    setSelectedRoleId(null);
    setDrawerMode('create');
    setDrawerOpen(true);
  };

  const handleOpenDetail = (role: RoleItem) => {
    setSelectedRoleId(role.id);
    setDrawerMode('detail');
    setDrawerOpen(true);
  };

  const columns = useMemo(() => getRoleColumns(), []);

  const items = data?.items || [];
  const totalCount = data?.totalCount || 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-stone-800 m-0">
              Phân quyền & Vai trò
            </h1>
            <Badge
              count={totalCount}
              showZero
              overflowCount={999}
              className="[&_.ant-badge-count]:bg-stone-200 [&_.ant-badge-count]:text-stone-700 [&_.ant-badge-count]:font-bold"
            />
          </div>
          <p className="text-xs text-stone-500 mt-0.5">
            Quản lý vai trò nhân sự và cấu hình ma trận phân quyền (RBAC) trên hệ thống
          </p>
        </div>

        <CanAccess permission="Role.Create">
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleOpenCreate}
            className="bg-amber-600 hover:bg-amber-700 font-semibold rounded-md! shadow-xs h-9"
          >
            Thêm vai trò mới
          </Button>
        </CanAccess>
      </div>

      <Card
        className="rounded-xl border border-stone-200 shadow-xs"
        classNames={{
          header: 'p-4! border-b border-stone-200 bg-stone-50/50',
          body: 'p-4!',
        }}
        title={
          <div className="max-w-md">
            <Input.Search
              placeholder="Tìm theo tên hoặc mã vai trò (nhấn Enter để tìm)..."
              allowClear
              enterButton="Tìm kiếm"
              onSearch={handleSearch}
              className="rounded-md [&_.ant-btn]:bg-stone-800 [&_.ant-btn]:hover:bg-stone-900"
            />
          </div>
        }
      >
        {isLoading ? (
          <div className="py-24 text-center">
            <Spin description="Đang tải..." />
          </div>
        ) : items.length === 0 ? (
          <div className="py-20 text-center">
            <Empty
              description="Không có dữ liệu"
            >
              <CanAccess permission="Role.Create">
                <Button
                  type="primary"
                  onClick={handleOpenCreate}
                  className="bg-amber-600 hover:bg-amber-700"
                >
                  Tạo vai trò
                </Button>
              </CanAccess>
            </Empty>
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
              className="[&_.ant-table-thead_th]:bg-stone-50/80 [&_.ant-table-thead_th]:text-stone-700 [&_.ant-table-thead_th]:font-bold [&_.ant-table-thead_th]:text-xs [&_.ant-table-tbody_td]:py-3.5"
            />
            <PaginationCustom
              current={params.page || 1}
              pageSize={params.pageSize || 10}
              total={totalCount}
              onChange={handlePageChange}
            />
          </>
        ) : (
          <div className="p-3 space-y-3">
            {items.map((item) => (
              <CardCustom
                key={item.id}
                title={
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2">
                      <RoleCodeTag code={item.code} />
                      <span className="font-bold text-stone-900 text-sm">{item.name}</span>
                    </div>
                    <RoleSystemTag isSystemRole={item.isSystemRole} />
                  </div>
                }
                clickable
                onViewDetail={() => handleOpenDetail(item)}
              >
                <div className="space-y-2 text-xs">
                  {item.description && (
                    <p className="text-stone-600 m-0 line-clamp-2">
                      {item.description}
                    </p>
                  )}

                  {item.createdAt && (
                    <div className="flex items-center justify-between pt-1 border-t border-stone-100">
                      <span className="text-stone-400">Thời điểm tạo:</span>
                      <span className="text-stone-600">
                        {formatTime(item.createdAt, DATE_TIME_FORMATS.DATETIME)}
                      </span>
                    </div>
                  )}
                </div>
              </CardCustom>
            ))}

            <PaginationCustom
              current={params.page || 1}
              pageSize={params.pageSize || 10}
              total={totalCount}
              onChange={handlePageChange}
            />
          </div>
        )}
      </Card>

      <RoleDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        mode={drawerMode}
        roleId={selectedRoleId}
      />
    </div>
  );
};

export default RolePage;
