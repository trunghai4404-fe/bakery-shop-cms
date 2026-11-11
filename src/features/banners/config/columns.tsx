import React from 'react';
import { Tooltip, Switch } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PictureOutlined } from '@ant-design/icons';

import type { BannerItem, BannersParams } from '../type';
import { BannerStatusTag } from '../components/BannerStatusTag';
import { formatTime, DATE_TIME_FORMATS } from '@/lib/helper';

export interface BannerColumnsProps {
  togglingId: string | null;
  onToggleActive: (record: BannerItem, checked: boolean, e?: React.MouseEvent) => void;
  params?: BannersParams;
}

export const getBannerColumns = ({
  togglingId,
  onToggleActive,
  params,
}: BannerColumnsProps): ColumnsType<BannerItem> => [
    {
      title: 'Hình ảnh',
      dataIndex: 'imageUrl',
      key: 'imageUrl',
      width: 120,
      render: (url: string, record) => (
        <div className="w-24 h-12 rounded-lg border border-stone-200 overflow-hidden bg-stone-100 shrink-0 shadow-2xs">
          {url ? (
            <img src={url} alt={record.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-stone-400">
              <PictureOutlined />
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Tiêu đề banner',
      dataIndex: 'title',
      key: 'title',
      sorter: true,
      sortOrder: params?.sortBy === 'title' ? (params.isDescending ? 'descend' : 'ascend') : null,
      render: (title: string) => (
        <Tooltip
          title={title}
          placement="topLeft"
          styles={{ root: { maxWidth: 300 } }}
        >
          <span className="font-bold text-stone-900 group-hover:text-amber-700 transition-colors truncate block max-w-72">
            {title}
          </span>
        </Tooltip>
      ),
    },
    {
      title: 'Thứ tự',
      dataIndex: 'sortOrder',
      key: 'sortOrder',
      width: 100,
      align: 'center',
      sorter: true,
      sortOrder: params?.sortBy === 'sortOrder' ? (params.isDescending ? 'descend' : 'ascend') : null,
      render: (order: number) => (
        <span className="text-xs text-stone-700 font-semibold">
          {order}
        </span>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'statusValue',
      key: 'statusValue',
      width: 140,
      render: (val: number, record) => (
        <BannerStatusTag
          statusValue={val}
          fallbackText={record.status}
          className="m-0 font-medium"
        />
      ),
    },
    {
      title: 'Thời gian bắt đầu',
      dataIndex: 'startDate',
      key: 'startDate',
      width: 160,
      render: (val?: string | null) => (
        <span className="text-xs text-stone-600">
          {val ? formatTime(val, DATE_TIME_FORMATS.DATETIME) : <span className="text-stone-400">—</span>}
        </span>
      ),
    },
    {
      title: 'Thời gian kết thúc',
      dataIndex: 'endDate',
      key: 'endDate',
      width: 160,
      render: (val?: string | null) => (
        <span className="text-xs text-stone-600">
          {val ? formatTime(val, DATE_TIME_FORMATS.DATETIME) : <span className="text-stone-400">—</span>}
        </span>
      ),
    },
    {
      title: 'Kích hoạt',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      fixed: 'right',
      align: 'center',
      render: (isActive: boolean, record) => (
        <div onClick={(e) => e.stopPropagation()}>
          <Switch
            size="small"
            checked={isActive}
            loading={togglingId === record.id}
            onChange={(checked, e) => onToggleActive(record, checked, e as unknown as React.MouseEvent)}
            className="bg-stone-300"
          />
        </div>
      ),
    },
  ];
