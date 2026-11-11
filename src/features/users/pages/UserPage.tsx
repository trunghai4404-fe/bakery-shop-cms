import React, { useMemo, useState } from 'react';
import {
  Card,
  Input,
  Select,
  Badge,
  Spin,
  Empty,
  Table,
  Button,
  Avatar,
} from 'antd';
import { UserOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { useUsers } from '../hooks/useUsers';
import { getUserColumns } from '../config/columns';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '../constant';
import type { UserItem, UsersParams } from '../type';
import { AssignRoleModal } from '../components/AssignRoleModal';
import { UserRoleTag, UserStatusTag } from '../components/UserTag';
import { formatTime, DATE_TIME_FORMATS } from '@/lib/helper';
import { useIsMobile } from '@/hooks/useIsMobile';
import { CardCustom } from '@/components/ui/CardCustom';
import { PaginationCustom } from '@/components/ui/PaginationCustom';
import { CanAccess } from '@/components/common/CanAccess';
import { useRoles } from '@/features/roles/hooks/useRoles';

export const UserPage: React.FC = () => {
  const isMobile = useIsMobile(768);

  const [params, setParams] = useState<UsersParams>({
    page: DEFAULT_PAGE,
    pageSize: DEFAULT_PAGE_SIZE,
    search: '',
  });

  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const { data, isLoading } = useUsers(params);
  const { data: rolesData } = useRoles({ pageSize: 100 });

  const handleSearch = (value: string) => {
    setParams((prev) => ({
      ...prev,
      page: 1,
      search: value.trim() || undefined,
    }));
  };

  const handleRoleFilter = (value?: string) => {
    setParams((prev) => ({
      ...prev,
      page: 1,
      roleCode: value || undefined,
    }));
  };

  const handlePageChange = (page: number, pageSize: number) => {
    setParams((prev) => ({
      ...prev,
      page,
      pageSize,
    }));
  };

  const handleOpenAssignModal = (user: UserItem) => {
    setSelectedUser(user);
    setModalOpen(true);
  };

  const columns = useMemo(
    () => getUserColumns({ onAssignRole: handleOpenAssignModal }),
    []
  );

  const items = data?.items || [];
  const totalCount = data?.totalCount || 0;
  const availableRoles = rolesData?.items || [];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-stone-800 m-0">
              Quản lý người dùng
            </h1>
            <Badge
              count={totalCount}
              showZero
              overflowCount={999}
              className="[&_.ant-badge-count]:bg-stone-200 [&_.ant-badge-count]:text-stone-700 [&_.ant-badge-count]:font-bold"
            />
          </div>
          <p className="text-xs text-stone-500 mt-0.5">
            Danh sách nhân sự, phân bổ quyền hạn và theo dõi trạng thái tài khoản
          </p>
        </div>
      </div>

      <Card
        className="rounded-xl border border-stone-200 shadow-xs"
        classNames={{
          header: 'p-4! border-b border-stone-200 bg-stone-50/50',
          body: 'p-4!',
        }}
        title={
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="flex-1 max-w-md">
              <Input.Search
                placeholder="Tìm theo email hoặc họ tên..."
                allowClear
                enterButton="Tìm kiếm"
                onSearch={handleSearch}
                className="rounded-md [&_.ant-btn]:bg-stone-800 [&_.ant-btn]:hover:bg-stone-900"
              />
            </div>

            <div className="w-full sm:w-48">
              <Select
                placeholder="Lọc theo vai trò"
                allowClear
                onChange={handleRoleFilter}
                className="w-full"
                options={availableRoles.map((r) => ({
                  label: `${r.name} (${r.code})`,
                  value: r.code,
                }))}
              />
            </div>
          </div>
        }
      >
        {isLoading ? (
          <div className="py-24 text-center">
            <Spin description="Đang tải..." />
          </div>
        ) : items.length === 0 ? (
          <div className="py-20 text-center">
            <Empty description="Không có dữ liệu" />
          </div>
        ) : !isMobile ? (
          <>
            <Table
              rowKey="id"
              columns={columns}
              dataSource={items}
              pagination={false}
              scroll={{ x: 'max-content' }}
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
            {items.map((user) => (
              <CardCustom
                key={user.id}
                title={
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2 min-w-0">
                      <Avatar
                        src={user.avatar}
                        icon={!user.avatar && <UserOutlined />}
                        size={28}
                        className="bg-amber-100 text-amber-700 font-bold shrink-0"
                      />
                      <span className="font-bold text-stone-900 text-sm truncate">
                        {user.fullName}
                      </span>
                    </div>
                    <UserStatusTag isActive={user.isActive} />
                  </div>
                }
              >
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-stone-400">Email:</span>
                    <span className="font-medium text-stone-800 truncate max-w-50">
                      {user.email}
                    </span>
                  </div>

                  {user.phoneNumber && (
                    <div className="flex items-center justify-between">
                      <span className="text-stone-400">Số điện thoại:</span>
                      <span className="text-stone-700">{user.phoneNumber}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-stone-400">Vai trò:</span>
                    <div className="flex flex-wrap gap-1 justify-end">
                      {user.roleCode && user.roleCode.length > 0 ? (
                        user.roleCode.map((code) => (
                          <UserRoleTag key={code} code={code} />
                        ))
                      ) : (
                        <span className="text-stone-400 italic">Chưa gán</span>
                      )}
                    </div>
                  </div>

                  {user.createdAt && (
                    <div className="flex items-center justify-between">
                      <span className="text-stone-400">Ngày tạo:</span>
                      <span className="text-stone-600">
                        {formatTime(user.createdAt, DATE_TIME_FORMATS.DATETIME)}
                      </span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-stone-100 flex justify-end">
                    <CanAccess permission="User.Update">
                      <Button
                        size="small"
                        icon={<SafetyCertificateOutlined />}
                        onClick={() => handleOpenAssignModal(user)}
                        className="text-xs text-amber-700 border-amber-300"
                      >
                        Gán vai trò
                      </Button>
                    </CanAccess>
                  </div>
                </div>
              </CardCustom>
            ))}

            <div className="pt-2 flex justify-center">
              <PaginationCustom
                current={params.page || 1}
                pageSize={params.pageSize || 10}
                total={totalCount}
                onChange={handlePageChange}
              />
            </div>
          </div>
        )}
      </Card>

      <AssignRoleModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        user={selectedUser}
      />
    </div>
  );
};

export default UserPage;
