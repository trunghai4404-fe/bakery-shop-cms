import { Avatar, Button } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { UserOutlined } from '@ant-design/icons';
import type { UserItem } from '../type';
import { UserRoleTag, UserStatusTag } from '../components/UserTag';
import { formatTime, DATE_TIME_FORMATS } from '@/lib/helper';
import { CanAccess } from '@/components/common/CanAccess';

export interface UserColumnsProps {
  onAssignRole: (user: UserItem) => void;
}

export const getUserColumns = ({ onAssignRole }: UserColumnsProps): ColumnsType<UserItem> => [
  {
    title: 'Người dùng',
    key: 'user',
    width: 250,
    render: (_, record) => (
      <div className="flex items-center gap-3">
        <Avatar
          src={record.avatar}
          icon={!record.avatar && <UserOutlined />}
          size={36}
          className="bg-amber-100 text-amber-700 font-bold shrink-0"
        />
        <div className="min-w-0">
          <span className="font-bold text-stone-900 block text-xs truncate">
            {record.fullName}
          </span>
          <span className="text-xs text-stone-500 block truncate">
            {record.email}
          </span>
        </div>
      </div>
    ),
  },
  {
    title: 'Số điện thoại',
    dataIndex: 'phoneNumber',
    key: 'phoneNumber',
    width: 140,
    render: (phone?: string | null) => (
      <span className="text-xs text-stone-600">
        {phone || '—'}
      </span>
    ),
  },
  {
    title: 'Vai trò',
    dataIndex: 'roleCode',
    key: 'roleCode',
    render: (roles?: string[]) => {
      if (!roles || roles.length === 0) {
        return <span className="text-xs text-stone-400 italic">Chưa gán</span>;
      }
      return (
        <div className="flex items-center flex-wrap gap-1">
          {roles.map((code) => (
            <UserRoleTag key={code} code={code} />
          ))}
        </div>
      );
    },
  },
  {
    title: 'Trạng thái',
    dataIndex: 'isActive',
    key: 'isActive',
    width: 150,
    align: 'center',
    render: (isActive: boolean) => <UserStatusTag isActive={isActive} />,
  },
  {
    title: 'Ngày tạo',
    dataIndex: 'createdAt',
    key: 'createdAt',
    width: 160,
    render: (val?: string | null) => (
      <span className="text-xs text-stone-600">
        {val ? formatTime(val, DATE_TIME_FORMATS.DATETIME) : '—'}
      </span>
    ),
  },
  {
    title: 'Hành động',
    key: 'actions',
    width: 130,
    align: 'center',
    render: (_, record) => (
      <CanAccess permission="User.Update">
        <Button
          size="small"
          // icon={<SafetyCertificateOutlined />}
          onClick={(e) => {
            e.stopPropagation();
            onAssignRole(record);
          }}
          className="text-xs text-amber-700 border-amber-300 hover:border-amber-500 hover:text-amber-800"
        >
          Cập nhật
        </Button>
      </CanAccess>
    ),
  },
];
