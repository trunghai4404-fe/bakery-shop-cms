import React from 'react';
import { Tag, type TagProps } from 'antd';
import { ShopOutlined, TruckOutlined } from '@ant-design/icons';
import { FULFILLMENT_TYPE_CONFIG } from '../constant';
import type { FulfillmentType } from '../type';

export interface FulfillmentTypeTagProps extends Omit<TagProps, 'color'> {
  fulfillmentType?: FulfillmentType | string | null;
  fallbackText?: string;
}

export const FulfillmentTypeTag: React.FC<FulfillmentTypeTagProps> = ({
  fulfillmentType,
  fallbackText = '—',
  className = '',
  ...rest
}) => {
  const config = fulfillmentType
    ? FULFILLMENT_TYPE_CONFIG[fulfillmentType as FulfillmentType]
    : undefined;

  const icon =
    fulfillmentType === 'Pickup' ? (
      <ShopOutlined />
    ) : fulfillmentType === 'Delivery' ? (
      <TruckOutlined />
    ) : undefined;

  return (
    <Tag
      color={config?.color ?? 'default'}
      icon={icon}
      className={`m-0 font-medium rounded-md ${className}`.trim()}
      {...rest}
    >
      {config?.label ?? fulfillmentType ?? fallbackText}
    </Tag>
  );
};

export default FulfillmentTypeTag;

