import React from 'react';
import { Switch, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { DATE_TIME_FORMATS, formatTime } from '@/lib/helper';
import type { StoreDto, StoresParams } from '../type';

export interface StoreColumnsProps {
  togglingId: number | null;
  onToggleActive: (record: StoreDto, checked: boolean, e?: React.MouseEvent) => void;
  canUpdate: boolean;
  params?: StoresParams;
}

export const getStoreColumns = ({
  togglingId,
  onToggleActive,
  canUpdate,
  params,
}: StoreColumnsProps): ColumnsType<StoreDto> => [
    {
      title: 'Tên cửa hàng',
      dataIndex: 'name',
      key: 'name',
      width: 210,
      sorter: true,
      sortOrder: params?.sortBy === 'name' ? (params.isDescending ? 'descend' : 'ascend') : null,
      render: (name: string, record) => (
        <div>
          <div className="font-bold text-stone-900 text-sm">{name}</div>
          {record.email && <div className="text-xs text-stone-500 truncate">{record.email}</div>}
        </div>
      ),
    },
    {
      title: 'Địa chỉ',
      dataIndex: 'address',
      key: 'address',
      width: 260,
      render: (address: string) => (
        <Tooltip title={address}>
          <div className="min-w-0">
            <div className="line-clamp-2 font-medium text-stone-800">{address}</div>
          </div>
        </Tooltip>
      ),
    },
    {
      title: 'Thứ tự',
      dataIndex: 'sortOrder',
      key: 'sortOrder',
      width: 95,
      align: 'center',
      sorter: true,
      sortOrder: params?.sortBy === 'sortOrder' ? (params.isDescending ? 'descend' : 'ascend') : null,
      render: (sortOrder: number) => (
        <span className="font-semibold text-stone-700">{sortOrder}</span>
      ),
    },
    {
      title: 'Hoạt động',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 110,
      align: 'center',
      render: (isActive: boolean, record) => (
        <div onClick={(e) => e.stopPropagation()}>
          <Switch
            size="small"
            checked={isActive}
            disabled={!canUpdate}
            loading={togglingId === record.id}
            onChange={(checked, e) => onToggleActive(record, checked, e as unknown as React.MouseEvent)}
          />
        </div>
      ),
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 150,
      sorter: true,
      sortOrder: params?.sortBy === 'createdAt' ? (params.isDescending ? 'descend' : 'ascend') : null,
      render: (createdAt: string) => (
        <span className="text-xs text-stone-600">
          {formatTime(createdAt, DATE_TIME_FORMATS.DATETIME)}
        </span>
      ),
    },
  ];
