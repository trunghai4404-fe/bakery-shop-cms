import React, { useMemo } from 'react';
import { Checkbox, Table, Button, Space, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { InfoCircleOutlined } from '@ant-design/icons';
import type { PermissionItem } from '../type';
import { PERMISSION_MODULES, type ModuleConfig } from '../constant';

export interface PermissionMatrixProps {
  value?: number[];
  onChange?: (selectedIds: number[]) => void;
  permissions: PermissionItem[];
  disabled?: boolean;
  isLoading?: boolean;
}

interface MatrixRow {
  key: string;
  moduleCode: string;
  moduleName: string;
  description: string;
  moduleConfig: ModuleConfig;
}

export const PermissionMatrix: React.FC<PermissionMatrixProps> = ({
  value = [],
  onChange,
  permissions,
  disabled = false,
  isLoading = false,
}) => {
  const selectedSet = useMemo(() => new Set(value), [value]);

  const codeToPermissionMap = useMemo(() => {
    const map = new Map<string, PermissionItem>();
    permissions.forEach((p) => {
      map.set(p.code, p);
    });
    return map;
  }, [permissions]);

  const allPermissionIds = useMemo(() => {
    return permissions.map((p) => p.id);
  }, [permissions]);

  const modulePermissionsMap = useMemo(() => {
    const map = new Map<string, PermissionItem[]>();
    PERMISSION_MODULES.forEach((mod) => {
      const items: PermissionItem[] = [];
      mod.actions.forEach((act) => {
        const p = codeToPermissionMap.get(`${mod.code}.${act.codeSuffix}`);
        if (p) items.push(p);
      });
      map.set(mod.code, items);
    });
    return map;
  }, [codeToPermissionMap]);

  const handleToggleAction = (moduleCode: string, actionKey: string, checked: boolean) => {
    if (disabled || !onChange) return;

    const targetCode = `${moduleCode}.${actionKey}`;
    const targetPerm = codeToPermissionMap.get(targetCode);
    if (!targetPerm) return;

    const newSet = new Set(selectedSet);

    if (checked) {
      newSet.add(targetPerm.id);
      if (actionKey !== 'View') {
        const viewPerm = codeToPermissionMap.get(`${moduleCode}.View`);
        if (viewPerm) {
          newSet.add(viewPerm.id);
        }
      }
    } else {
      newSet.delete(targetPerm.id);
      if (actionKey === 'View') {
        const modPerms = modulePermissionsMap.get(moduleCode) || [];
        modPerms.forEach((p) => newSet.delete(p.id));
      }
    }

    onChange(Array.from(newSet));
  };

  const handleToggleRow = (moduleCode: string, checked: boolean) => {
    if (disabled || !onChange) return;

    const modPerms = modulePermissionsMap.get(moduleCode) || [];
    const newSet = new Set(selectedSet);

    if (checked) {
      modPerms.forEach((p) => newSet.add(p.id));
    } else {
      modPerms.forEach((p) => newSet.delete(p.id));
    }

    onChange(Array.from(newSet));
  };

  const handleToggleAll = (checked: boolean) => {
    if (disabled || !onChange) return;
    if (checked) {
      onChange(allPermissionIds);
    } else {
      onChange([]);
    }
  };

  const isAllSelected = allPermissionIds.length > 0 && allPermissionIds.every((id) => selectedSet.has(id));
  const isIndeterminate =
    allPermissionIds.some((id) => selectedSet.has(id)) && !isAllSelected;

  const dataSource: MatrixRow[] = useMemo(() => {
    return PERMISSION_MODULES.map((mod) => ({
      key: mod.code,
      moduleCode: mod.code,
      moduleName: mod.name,
      description: mod.description,
      moduleConfig: mod,
    }));
  }, []);

  const renderActionCell = (record: MatrixRow, actionKey: 'View' | 'Create' | 'Update' | 'Delete') => {
    const perm = codeToPermissionMap.get(`${record.moduleCode}.${actionKey}`);
    if (!perm) {
      return <span className="text-stone-300 font-mono text-xs select-none">—</span>;
    }

    const isChecked = selectedSet.has(perm.id);

    return (
      <Tooltip title={perm.name || perm.code} placement="top">
        <Checkbox
          checked={isChecked}
          disabled={disabled}
          onChange={(e) => handleToggleAction(record.moduleCode, actionKey, e.target.checked)}
          className="hover:scale-105 transition-transform"
        />
      </Tooltip>
    );
  };

  const columns: ColumnsType<MatrixRow> = [
    {
      title: 'Module / Nhóm tính năng',
      dataIndex: 'moduleName',
      key: 'moduleName',
      width: 240,
      render: (_, record) => (
        <div>
          <span className="font-bold text-stone-900 block text-sm">
            {record.moduleName}
          </span>
          <span className="text-xs text-stone-500 block">
            {record.description}
          </span>
        </div>
      ),
    },
    {
      title: 'Xem (View)',
      key: 'view',
      width: 100,
      align: 'center',
      render: (_, record) => renderActionCell(record, 'View'),
    },
    {
      title: 'Thêm (Create)',
      key: 'create',
      width: 110,
      align: 'center',
      render: (_, record) => renderActionCell(record, 'Create'),
    },
    {
      title: 'Sửa (Update)',
      key: 'update',
      width: 110,
      align: 'center',
      render: (_, record) => renderActionCell(record, 'Update'),
    },
    {
      title: 'Xóa (Delete)',
      key: 'delete',
      width: 100,
      align: 'center',
      render: (_, record) => renderActionCell(record, 'Delete'),
    },
    {
      title: 'Tất cả',
      key: 'rowSelectAll',
      width: 90,
      align: 'center',
      render: (_, record) => {
        const modPerms = modulePermissionsMap.get(record.moduleCode) || [];
        if (modPerms.length === 0) return null;

        const allChecked = modPerms.every((p) => selectedSet.has(p.id));
        const someChecked = modPerms.some((p) => selectedSet.has(p.id)) && !allChecked;

        return (
          <Checkbox
            checked={allChecked}
            indeterminate={someChecked}
            disabled={disabled}
            onChange={(e) => handleToggleRow(record.moduleCode, e.target.checked)}
          />
        );
      },
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2 px-1">
        <div className="flex items-center gap-2">
          <Checkbox
            checked={isAllSelected}
            indeterminate={isIndeterminate}
            disabled={disabled}
            onChange={(e) => handleToggleAll(e.target.checked)}
          >
            <span className="font-semibold text-stone-800 text-xs">
              Chọn tất cả quyền hệ thống
            </span>
          </Checkbox>
          <span className="text-xs text-stone-500 font-medium">
            (Đã chọn {selectedSet.size}/{allPermissionIds.length} quyền)
          </span>
        </div>

        {!disabled && (
          <Space size="small">
            <Button
              size="small"
              onClick={() => handleToggleAll(false)}
              className="text-xs"
            >
              Bỏ chọn tất cả
            </Button>
          </Space>
        )}
      </div>

      <div className="rounded-xl border border-stone-200 overflow-hidden bg-white shadow-xs">
        <Table
          columns={columns}
          dataSource={dataSource}
          pagination={false}
          size="small"
          loading={isLoading}
          scroll={{ x: 600 }}
          className="[&_.ant-table-thead_th]:bg-stone-50 [&_.ant-table-thead_th]:text-stone-700 [&_.ant-table-thead_th]:font-bold [&_.ant-table-thead_th]:text-xs [&_.ant-table-tbody_td]:py-2.5"
        />
      </div>

      <div className="flex items-center gap-1.5 text-xs text-stone-500 px-1">
        <InfoCircleOutlined className="text-amber-600" />
        <span>
          Ghi chú: Khi cấp quyền <strong>Thêm / Sửa / Xóa</strong>, hệ thống tự động gắn kèm quyền <strong>Xem</strong> tương ứng.
        </span>
      </div>
    </div>
  );
};
