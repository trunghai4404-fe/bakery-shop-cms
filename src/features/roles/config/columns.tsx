import type { ColumnsType } from 'antd/es/table';
import type { RoleItem } from '../type';
import { RoleCodeTag, RoleSystemTag } from '../components/RoleTag';
import { formatTime, DATE_TIME_FORMATS } from '@/lib/helper';

export const getRoleColumns = (): ColumnsType<RoleItem> => [
  {
    title: 'Mã vai trò',
    dataIndex: 'code',
    key: 'code',
    width: 150,
    render: (code: string) => <RoleCodeTag code={code} />,
  },
  {
    title: 'Tên vai trò',
    dataIndex: 'name',
    key: 'name',
    width: 220,
    render: (name: string) => (
      <span className="font-bold text-stone-900 block group-hover:text-amber-700 transition-colors">
        {name}
      </span>
    ),
  },
  {
    title: 'Mô tả',
    dataIndex: 'description',
    key: 'description',
    ellipsis: true,
    render: (desc?: string | null) => (
      <span className="text-xs text-stone-600 block line-clamp-2">
        {desc || '—'}
      </span>
    ),
  },
  {
    title: 'Loại vai trò',
    dataIndex: 'isSystemRole',
    key: 'isSystemRole',
    width: 140,
    align: 'center',
    render: (isSystemRole?: boolean) => <RoleSystemTag isSystemRole={isSystemRole} />,
  },
  {
    title: 'Thời điểm tạo',
    dataIndex: 'createdAt',
    key: 'createdAt',
    width: 180,
    render: (val?: string | null) => (
      <span className="text-xs text-stone-600">
        {val ? formatTime(val, DATE_TIME_FORMATS.DATETIME) : '—'}
      </span>
    ),
  },
];
