import React, { useState } from 'react';
import { Card, Empty, Spin, Switch, Tag } from 'antd';
import { CreditCardOutlined, DollarOutlined } from '@ant-design/icons';
import { CanAccess } from '@/components/common/CanAccess';
import { PERMISSIONS } from '@/constants/permissions';
import {
  usePaymentMethods,
  useTogglePaymentMethod,
} from '@/features/orders/hooks/useDeliveryPayment';
import type { PaymentMethodItem } from '@/features/orders/type';

export const PaymentMethodCard: React.FC = () => {
  const [togglingCode, setTogglingCode] = useState<string | null>(null);

  const { data: methods, isLoading } = usePaymentMethods(false);
  const toggleMutation = useTogglePaymentMethod();

  const handleToggle = async (item: PaymentMethodItem, checked: boolean) => {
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
      className="rounded-lg! border border-stone-200 shadow-xs"
      classNames={{
        header: 'px-4! py-3! border-b border-stone-200 bg-surface-container-low',
        body: 'p-3!',
      }}
      title={
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-md! bg-primary-container text-on-primary-container flex items-center justify-center">
              <CreditCardOutlined />
            </span>
            <div>
              <div className="text-sm font-bold text-on-surface leading-tight">
                Phương thức thanh toán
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
        <Empty description="Chưa có phương thức thanh toán" className="py-6" />
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => (
            <div
              key={item.code}
              className=" flex items-start justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {item.iconUrl ? (
                  <img
                    src={item.iconUrl}
                    alt={item.name}
                    className="w-6 h-6 object-contain bg-white shrink-0"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-md bg-surface-container-high text-on-surface-variant flex items-center justify-center shrink-0">
                    <DollarOutlined />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-xs text-on-surface">
                      {item.name}
                    </span>
                  </div>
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

export default PaymentMethodCard;

