import React from 'react';
import { Tag, type TagProps } from 'antd';
import { ORDER_STATUS_CONFIG } from '../constant';
import type { OrderStatus } from '../type';

export interface OrderStatusTagProps extends Omit<TagProps, 'color'> {
  status?: OrderStatus | string | null;
  fallbackText?: string;
}

export const OrderStatusTag: React.FC<OrderStatusTagProps> = ({
  status,
  fallbackText = 'Không xác định',
  className = '',
  ...rest
}) => {
  const config = status ? ORDER_STATUS_CONFIG[status as OrderStatus] : undefined;

  return (
    <Tag
      color={config?.color ?? 'default'}
      className={`m-0 font-semibold rounded-md ${className}`.trim()}
      {...rest}
    >
      {config?.label ?? status ?? fallbackText}
    </Tag>
  );
};

export default OrderStatusTag;

