import React from 'react';
import { Tag, type TagProps } from 'antd';
import { StopOutlined } from '@ant-design/icons';

export interface UserStatusTagProps extends Omit<TagProps, 'color'> {
  isActive?: boolean;
}

export const UserStatusTag: React.FC<UserStatusTagProps> = ({
  isActive = true,
  className = 'm-0',
  ...rest
}) => {
  if (isActive) {
    return (
      <Tag
        color="success"
        // icon={<CheckCircleOutlined />}
        className={`font-semibold rounded-md ${className}`}
        {...rest}
      >
        Đang hoạt động
      </Tag>
    );
  }

  return (
    <Tag
      color="error"
      icon={<StopOutlined />}
      className={`font-semibold rounded-md ${className}`}
      {...rest}
    >
      Tạm khóa
    </Tag>
  );
};

export interface UserRoleTagProps extends Omit<TagProps, 'color'> {
  code: string;
}

export const UserRoleTag: React.FC<UserRoleTagProps> = ({
  code,
  className = 'm-0',
  ...rest
}) => {
  const isSystemAdmin = code.toUpperCase() === 'ADMIN';

  return (
    <Tag
      color={isSystemAdmin ? 'volcano' : 'blue'}
      className={`font-mono font-bold tracking-wide uppercase px-2 py-0.5 rounded-md ${className}`}
      {...rest}
    >
      {code}
    </Tag>
  );
};

export const RenderTag = UserStatusTag;
