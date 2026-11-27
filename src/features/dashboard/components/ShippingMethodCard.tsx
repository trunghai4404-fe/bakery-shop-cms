import React, { useState } from 'react';
import { Card, Empty, Spin, Switch, Tag } from 'antd';
import { TruckOutlined } from '@ant-design/icons';
import { CanAccess } from '@/components/common/CanAccess';
import { PERMISSIONS } from '@/constants/permissions';
import {
  useShippingMethods,
  useToggleShippingMethod,
} from '@/features/orders/hooks/useDeliveryPayment';
import type { ShippingMethodItem } from '@/features/orders/type';

export const ShippingMethodCard: React.FC = () => {
  const [togglingCode, setTogglingCode] = useState<string | null>(null);

  const { data: methods, isLoading } = useShippingMethods(false);
  const toggleMutation = useToggleShippingMethod();

  const handleToggle = async (item: ShippingMethodItem, checked: boolean) => {
    try {
      setTogglingCode(item.code);
      await toggleMutation.mutateAsync({
        code: item.code,
        data: { isEnabled: checked },
      });
    } finally {
      setTogglingCode(null);
    }
  };

  const items = methods || [];

  return (
    <Card
      className="rounded-xl border border-stone-200 shadow-xs"
      classNames={{
        header: 'px-4! py-3! border-b border-stone-200 bg-surface-container-low',
        body: 'p-3!',
      }}
      title={
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-secondary-container text-on-secondary-container flex items-center justify-center">
              <TruckOutlined />
            </span>
            <div>
              <div className="text-sm font-bold text-on-surface leading-tight">
                Phương thức vận chuyển
              </div>
            </div>
          </div>
          <Tag className="m-0 rounded-md text-xs font-semibold">
            {items.filter((m) => m.isEnabled).length}/{items.length}
          </Tag>
        </div>
      }
    >
      {isLoading ? (
        <div className="py-10 text-center">
          <Spin />
        </div>
      ) : items.length === 0 ? (
        <Empty description="Chưa có phương thức vận chuyển" className="py-6" />
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => (
            <div
              key={item.code}
              className=" flex items-start justify-between gap-3"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-bold text-xs text-on-surface">
                    {item.name}
                  </span>
                </div>
              </div>

              <CanAccess
                permission={PERMISSIONS.ORDER_UPDATE}
                fallback={
                  <Tag color={item.isEnabled ? 'green' : 'default'} className="m-0">
                    {item.isEnabled ? 'Bật' : 'Tắt'}
                  </Tag>
                }
              >
                <Switch
                  size="small"
                  checked={item.isEnabled}
                  loading={togglingCode === item.code}
                  onChange={(checked) => handleToggle(item, checked)}
                  className="shrink-0 mt-0.5"
                />
              </CanAccess>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default ShippingMethodCard;

