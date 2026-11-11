import { useState } from 'react';
import {
  Modal,
  Select,
  Button,
  Avatar,
  Spin,
} from 'antd';
import { UserOutlined } from '@ant-design/icons';
import type { UserItem } from '../type';
import { useAssignUserRoles } from '../hooks/useUsers';
import { useRoles } from '@/features/roles/hooks/useRoles';

export interface AssignRoleModalProps {
  open: boolean;
  onClose: () => void;
  user: UserItem | null;
}

interface AssignRoleContentProps {
  user: UserItem;
  onClose: () => void;
}

const AssignRoleContent = ({ user, onClose }: AssignRoleContentProps) => {
  const [selectedCodes, setSelectedCodes] = useState<string[]>(() => user.roleCode || []);
  const { data: rolesData, isLoading: isRolesLoading } = useRoles({ pageSize: 100 });
  const assignMutation = useAssignUserRoles();

  const availableRoles = rolesData?.items || [];

  const handleSave = async () => {
    const selectedRoleIds = availableRoles
      .filter((r) => selectedCodes.includes(r.code))
      .map((r) => r.id);

    await assignMutation.mutateAsync({
      userId: user.id,
      data: {
        roleCodes: selectedCodes,
        roleIds: selectedRoleIds,
      },
    });

    onClose();
  };

  return (
    <div className="space-y-4 pt-2">
      <div className="flex items-center gap-3 p-3 bg-stone-50 rounded-lg border border-stone-200">
        <Avatar
          src={user.avatar}
          icon={!user.avatar && <UserOutlined />}
          size={44}
          className="bg-amber-100 text-amber-700 font-bold"
        />
        <div className="min-w-0 flex-1">
          <p className="font-bold text-sm text-stone-900 m-0 truncate">
            {user.fullName}
          </p>
          <p className="text-xs text-stone-500 m-0 truncate">
            {user.email}
          </p>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-stone-700 mb-1.5">
          Chọn vai trò phân bổ <span className="text-rose-500">*</span>
        </label>
        {isRolesLoading ? (
          <div className="py-6 text-center">
            <Spin description="Đang tải danh sách vai trò..." size="small" />
          </div>
        ) : (
          <Select
            mode="multiple"
            allowClear
            placeholder="Chọn một hoặc nhiều vai trò..."
            value={selectedCodes}
            onChange={setSelectedCodes}
            className="w-full"
            options={availableRoles.map((role) => ({
              label: `${role.name} (${role.code})`,
              value: role.code,
            }))}
          />
        )}
        <p className="text-xs text-stone-400 mt-1 m-0">
          Cơ chế phân quyền sẽ ghi đè toàn bộ vai trò hiện tại của tài khoản bằng danh sách mới được chọn.
        </p>
      </div>

      <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
        <Button onClick={onClose} disabled={assignMutation.isPending}>
          Hủy bỏ
        </Button>
        <Button
          type="primary"
          onClick={handleSave}
          loading={assignMutation.isPending}
          className="bg-amber-600 hover:bg-amber-700 font-semibold"
        >
          Lưu vai trò
        </Button>
      </div>
    </div>
  );
};

export const AssignRoleModal = ({
  open,
  onClose,
  user,
}: AssignRoleModalProps) => {
  return (
    <Modal
      open={open}
      onCancel={onClose}
      centered
      title={
        <div className="flex items-center gap-2">
          <span className="font-bold text-stone-900 text-base">Cập nhật trò người dùng</span>
        </div>
      }
      footer={null}
      destroyOnHidden
      className="[&_.ant-modal-content]:rounded-xl"
    >
      {user && open && (
        <AssignRoleContent key={`${user.id}-${open}`} user={user} onClose={onClose} />
      )}
    </Modal>
  );
};
