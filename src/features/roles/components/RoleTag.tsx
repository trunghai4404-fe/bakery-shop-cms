import { Tag, type TagProps } from 'antd';

export interface RoleSystemTagProps extends Omit<TagProps, 'color'> {
  isSystemRole?: boolean;
}

export const RoleSystemTag = ({
  isSystemRole,
  className = 'm-0',
  ...rest
}: RoleSystemTagProps) => {
  if (isSystemRole) {
    return (
      <Tag
        color="volcano"
        // icon={<LockOutlined />}
        className={`font-semibold rounded-md border-red-200 ${className}`}
        {...rest}
      >
        Hệ thống
      </Tag>
    );
  }
};

export interface RoleCodeTagProps extends Omit<TagProps, 'color'> {
  code: string;
}

export const RoleCodeTag = ({ code, className = 'm-0', ...rest }: RoleCodeTagProps) => {
  return (
    <Tag
      color="blue"
      className={`font-mono font-bold tracking-wide uppercase px-2 py-0.5 rounded-md ${className}`}
      {...rest}
    >
      {code}
    </Tag>
  );
};

export interface PermissionBadgeProps extends Omit<TagProps, 'color'> {
  code: string;
}

export const PermissionBadge = ({ code, className = 'm-0 text-xs', ...rest }: PermissionBadgeProps) => {
  return (
    <Tag
      color="stone"
      className={`font-mono bg-stone-100 text-stone-700 border-stone-200 rounded-md ${className}`}
      {...rest}
    >
      {code}
    </Tag>
  );
};

export const RenderTag = RoleSystemTag;
