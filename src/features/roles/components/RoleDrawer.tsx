import React, { useEffect, useState } from 'react';
import {
  Drawer,
  Form,
  Input,
  Button,
  Space,
  Descriptions,
  Spin,
  Modal,
} from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  InfoCircleOutlined,
  HistoryOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  useRoleDetail,
  usePermissions,
  useCreateRole,
  useUpdateRole,
  useDeleteRole,
} from '../hooks/useRoles';
import { roleSchema, type RoleFormData, defaultRoleValues } from '../schema';
import { PermissionMatrix } from './PermissionMatrix';
import { RoleCodeTag, RoleSystemTag } from './RoleTag';
import { formatTime, DATE_TIME_FORMATS } from '@/lib/helper';
import { CanAccess } from '@/components/common/CanAccess';

export interface RoleDrawerProps {
  open: boolean;
  onClose: () => void;
  mode: 'create' | 'detail';
  roleId?: number | null;
}

export const RoleDrawer: React.FC<RoleDrawerProps> = ({
  open,
  onClose,
  mode,
  roleId,
}) => {
  const [isEditingOverride, setIsEditingOverride] = useState<boolean | null>(null);
  const isEditing = isEditingOverride !== null ? isEditingOverride : mode === 'create';

  const { data: detailData, isLoading: isDetailLoading } = useRoleDetail(roleId);
  const { data: permissionsData, isLoading: isPermissionsLoading } = usePermissions({ pageSize: 100 });

  const createMutation = useCreateRole();
  const updateMutation = useUpdateRole();
  const deleteMutation = useDeleteRole();

  const allPermissions = permissionsData?.items || [];

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RoleFormData>({
    resolver: zodResolver(roleSchema),
    defaultValues: defaultRoleValues,
  });

  useEffect(() => {
    if (!open) {
      reset(defaultRoleValues);
      return;
    }

    if (mode === 'create') {
      reset(defaultRoleValues);
    } else if (mode === 'detail' && detailData) {
      reset({
        code: detailData.code || '',
        name: detailData.name || '',
        description: detailData.description || '',
        permissionIds: detailData.permissions?.map((p) => p.id) || [],
      });
    }
  }, [open, mode, detailData, reset]);

  const handleClose = () => {
    setIsEditingOverride(null);
    onClose();
  };

  const handleFormSubmit = async (values: RoleFormData) => {
    if (mode === 'create') {
      await createMutation.mutateAsync({
        code: values.code.trim().toUpperCase(),
        name: values.name.trim(),
        description: values.description?.trim() || null,
        permissionIds: values.permissionIds,
      });
      handleClose();
    } else if (roleId) {
      await updateMutation.mutateAsync({
        id: roleId,
        data: {
          name: values.name.trim(),
          description: values.description?.trim() || '',
          permissionIds: values.permissionIds,
        },
      });
      setIsEditingOverride(false);
    }
  };

  const handleDelete = () => {
    if (!roleId || detailData?.isSystemRole) return;

    Modal.confirm({
      title: 'Xác nhận xóa vai trò',
      content: `Bạn có chắc chắn muốn xóa vai trò "${detailData?.name}" (${detailData?.code})? Mọi phân quyền của vai trò này sẽ bị hủy.`,
      okText: 'Xóa ngay',
      cancelText: 'Hủy bỏ',
      okButtonProps: { danger: true },
      onOk: async () => {
        await deleteMutation.mutateAsync(roleId);
        handleClose();
      },
    });
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <Drawer
      open={open}
      onClose={handleClose}
      destroyOnHidden
      size={1000}
      title={
        <div className="flex items-center gap-3">
          <span className="font-bold text-lg text-stone-900">
            {mode === 'create' ? 'Tạo mới' : isEditing ? 'Chỉnh sửa' : 'Chi tiết'}
          </span>
          {detailData && !isEditing && (
            <div className="flex items-center gap-2">
              <RoleCodeTag code={detailData.code} />
              <RoleSystemTag isSystemRole={detailData.isSystemRole} />
            </div>
          )}
        </div>
      }
      extra={
        mode === 'detail' &&
        detailData && (
          <Space>
            {!isEditing ? (
              <CanAccess permission="Role.Update">
                <Button
                  type="primary"
                  icon={<EditOutlined />}
                  onClick={() => setIsEditingOverride(true)}
                  className="bg-amber-600 hover:bg-amber-700 font-semibold"
                >
                  Chỉnh sửa
                </Button>
              </CanAccess>
            ) : (
              <Button onClick={() => setIsEditingOverride(false)}>Hủy sửa</Button>
            )}
          </Space>
        )
      }
      footer={
        <div className="flex items-center justify-between">
          <div>
            {!isEditing && mode === 'detail' && !detailData?.isSystemRole && (
              <CanAccess permission="Role.Delete">
                <Button
                  danger
                  icon={<DeleteOutlined />}
                  onClick={handleDelete}
                  loading={deleteMutation.isPending}
                >
                  Xóa vai trò
                </Button>
              </CanAccess>
            )}
          </div>
          <Space>
            {isEditing && mode === 'detail' && (
              <Button onClick={() => setIsEditingOverride(false)}>Hủy</Button>
            )}
            <Button onClick={handleClose}>Đóng</Button>
            {isEditing && (
              <Button
                type="primary"
                onClick={handleSubmit(handleFormSubmit)}
                loading={isSaving}
                className="bg-amber-600 hover:bg-amber-700 font-semibold"
              >
                {mode === 'create' ? 'Tạo vai trò' : 'Lưu thay đổi'}
              </Button>
            )}
          </Space>
        </div>
      }
      classNames={{
        body: 'p-4!',
        header: 'px-4! py-2! border-b border-stone-200',
        footer: 'px-4! py-2! border-t border-stone-200 bg-stone-50/50',
      }}
    >
      {isDetailLoading && mode === 'detail' ? (
        <div className="py-10 text-center">
          <Spin description="Đang tải..." />
        </div>
      ) : isEditing ? (
        <Form
          layout="vertical"
          className="space-y-0"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item
              label={<span className="font-semibold text-stone-800">Mã vai trò</span>}
              required
              validateStatus={errors.code ? 'error' : ''}
              help={errors.code?.message}
              className="mb-2!"
            >
              <Controller
                name="code"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    placeholder="VD: MARKETING"
                    disabled={mode === 'detail'}
                    className="font-mono uppercase"
                    onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                  />
                )}
              />
            </Form.Item>

            <Form.Item
              label={<span className="font-semibold text-stone-800">Tên vai trò (Name)</span>}
              required
              validateStatus={errors.name ? 'error' : ''}
              help={errors.name?.message}
              className="mb-2!"
            >
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <Input {...field} placeholder="VD: Chuyên viên Tiếp thị" />
                )}
              />
            </Form.Item>
          </div>

          <Form.Item
            label={<span className="font-semibold text-stone-800">Mô tả</span>}
            validateStatus={errors.description ? 'error' : ''}
            help={errors.description?.message}
            className="mb-2!"
          >
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <Input.TextArea
                  {...field}
                  rows={2}
                  placeholder="Mô tả phạm vi quyền hạn và trách nhiệm của vai trò này"
                  maxLength={100}
                  showCount
                />
              )}
            />
          </Form.Item>

          <div className="pt-2">
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-stone-200">
              <span className="font-bold text-stone-800 text-sm">
                Thiết lập phân quyền
              </span>
            </div>

            <Controller
              name="permissionIds"
              control={control}
              render={({ field }) => (
                <PermissionMatrix
                  value={field.value}
                  onChange={field.onChange}
                  permissions={allPermissions}
                  isLoading={isPermissionsLoading}
                />
              )}
            />
          </div>
        </Form>
      ) : detailData ? (
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-stone-200">
              <InfoCircleOutlined className="text-amber-600" />
              <span className="font-bold text-stone-800 text-sm">Thông tin vai trò</span>
            </div>
            <Descriptions
              column={{ xs: 1, sm: 2 }}
              size="small"
              className="[&_.ant-descriptions-item]:pb-4 [&_.ant-descriptions-item-container]:items-center [&_.ant-descriptions-item-label]:text-stone-500 [&_.ant-descriptions-item-label]:font-medium [&_.ant-descriptions-item-label]:text-xs [&_.ant-descriptions-item-label]:w-32 [&_.ant-descriptions-item-content]:text-stone-900 [&_.ant-descriptions-item-content]:font-medium [&_.ant-descriptions-item-content]:text-xs"
            >
              <Descriptions.Item label="Mã vai trò">
                <RoleCodeTag code={detailData.code} />
              </Descriptions.Item>
              <Descriptions.Item label="Tên vai trò">
                <span className="font-bold text-stone-900 text-sm">{detailData.name}</span>
              </Descriptions.Item>
              {
                detailData.isSystemRole ? (
                  <Descriptions.Item label="Loại vai trò">
                    <RoleSystemTag isSystemRole={detailData.isSystemRole} />
                  </Descriptions.Item>
                ) : null
              }
              <Descriptions.Item label="Mô tả" span={2}>
                <span className="text-stone-700">
                  {detailData.description || <span className="text-stone-400 italic">Không có mô tả</span>}
                </span>
              </Descriptions.Item>
            </Descriptions>
          </div>

          <div>
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-stone-200">
              <HistoryOutlined className="text-amber-600" />
              <span className="font-bold text-stone-800 text-sm">Lịch sử hệ thống</span>
            </div>
            <Descriptions
              column={{ xs: 1, sm: 2 }}
              size="small"
              className="[&_.ant-descriptions-item]:pb-2 [&_.ant-descriptions-item-container]:items-center [&_.ant-descriptions-item-label]:text-stone-500 [&_.ant-descriptions-item-label]:font-medium [&_.ant-descriptions-item-label]:text-xs [&_.ant-descriptions-item-label]:w-32 [&_.ant-descriptions-item-content]:text-stone-900 [&_.ant-descriptions-item-content]:font-semibold [&_.ant-descriptions-item-content]:text-xs"
            >
              <Descriptions.Item label="Ngày tạo">
                <span className="text-xs text-stone-900 font-semibold">
                  {formatTime(detailData.createdAt, DATE_TIME_FORMATS.DATETIME)}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="Người tạo">
                <span className="text-xs text-stone-700 font-normal">
                  {detailData.createdBy || '—'}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="Cập nhật cuối">
                <span className="text-xs text-stone-900 font-semibold">
                  {formatTime(detailData.updatedAt, DATE_TIME_FORMATS.DATETIME)}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="Người cập nhật">
                <span className="text-xs text-stone-700 font-normal">
                  {detailData.updatedBy || '—'}
                </span>
              </Descriptions.Item>
            </Descriptions>
          </div>

          <div>
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-stone-200">
              <SafetyCertificateOutlined className="text-amber-600" />
              <span className="font-bold text-stone-800 text-sm">
                Danh sách quyền hạn được gán ({detailData.permissions?.length || 0} quyền)
              </span>
            </div>
            <PermissionMatrix
              value={detailData.permissions?.map((p) => p.id) || []}
              permissions={allPermissions}
              disabled={true}
              isLoading={isPermissionsLoading}
            />
          </div>
        </div>
      ) : null}
    </Drawer>
  );
};

export default RoleDrawer;
