export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 10;

export const SYSTEM_ROLE_CODES = {
  ADMIN: 'ADMIN',
  USER: 'USER',
} as const;

export interface ModuleConfig {
  code: string;
  name: string;
  description: string;
  actions: {
    key: 'View' | 'Create' | 'Update' | 'Delete';
    label: string;
    codeSuffix: string;
  }[];
}

export const PERMISSION_MODULES: ModuleConfig[] = [
  {
    code: 'User',
    name: 'Người dùng',
    description: 'Quản lý danh sách tài khoản nhân viên & khách hàng',
    actions: [
      { key: 'View', label: 'Xem', codeSuffix: 'View' },
      { key: 'Create', label: 'Thêm', codeSuffix: 'Create' },
      { key: 'Update', label: 'Sửa', codeSuffix: 'Update' },
      { key: 'Delete', label: 'Xóa', codeSuffix: 'Delete' },
    ],
  },
  {
    code: 'Role',
    name: 'Vai trò',
    description: 'Cấu hình vai trò nhân sự và phân nhóm quyền',
    actions: [
      { key: 'View', label: 'Xem', codeSuffix: 'View' },
      { key: 'Create', label: 'Thêm', codeSuffix: 'Create' },
      { key: 'Update', label: 'Sửa', codeSuffix: 'Update' },
      { key: 'Delete', label: 'Xóa', codeSuffix: 'Delete' },
    ],
  },
  {
    code: 'Permission',
    name: 'Quyền hạn',
    description: 'Danh mục quyền hạn chi tiết trong hệ thống',
    actions: [
      { key: 'View', label: 'Xem', codeSuffix: 'View' },
      { key: 'Update', label: 'Sửa', codeSuffix: 'Update' },
    ],
  },
  {
    code: 'Product',
    name: 'Sản phẩm',
    description: 'Quản lý thông tin bánh, danh sách món và giá',
    actions: [
      { key: 'View', label: 'Xem', codeSuffix: 'View' },
      { key: 'Create', label: 'Thêm', codeSuffix: 'Create' },
      { key: 'Update', label: 'Sửa', codeSuffix: 'Update' },
      { key: 'Delete', label: 'Xóa', codeSuffix: 'Delete' },
    ],
  },
  {
    code: 'Category',
    name: 'Danh mục',
    description: 'Quản lý cấu trúc cây danh mục bánh',
    actions: [
      { key: 'View', label: 'Xem', codeSuffix: 'View' },
      { key: 'Create', label: 'Thêm', codeSuffix: 'Create' },
      { key: 'Update', label: 'Sửa', codeSuffix: 'Update' },
      { key: 'Delete', label: 'Xóa', codeSuffix: 'Delete' },
    ],
  },
  {
    code: 'Banner',
    name: 'Banner',
    description: 'Quản lý banner hiển thị trang chủ và chiến dịch tiếp thị',
    actions: [
      { key: 'View', label: 'Xem', codeSuffix: 'View' },
      { key: 'Create', label: 'Thêm', codeSuffix: 'Create' },
      { key: 'Update', label: 'Sửa', codeSuffix: 'Update' },
      { key: 'Delete', label: 'Xóa', codeSuffix: 'Delete' },
    ],
  },
];
