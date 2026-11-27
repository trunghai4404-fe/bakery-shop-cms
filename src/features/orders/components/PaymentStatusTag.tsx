import React from 'react';
import { Tag, type TagProps } from 'antd';
import { PAYMENT_STATUS_CONFIG } from '../constant';
import type { PaymentStatus } from '../type';

export interface PaymentStatusTagProps extends Omit<TagProps, 'color'> {
  status?: PaymentStatus | string | null;
  fallbackText?: string;
}

export const PaymentStatusTag: React.FC<PaymentStatusTagProps> = ({
  status,
  fallbackText = 'Không xác định',
  className = '',
  ...rest
}) => {
  const config = status ? PAYMENT_STATUS_CONFIG[status as PaymentStatus] : undefined;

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

export default PaymentStatusTag;

