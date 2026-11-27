import React from 'react';
import { CardCustom } from '@/components/ui/CardCustom';
import { DATE_TIME_FORMATS, formatCurrency, formatTime } from '@/lib/helper';
import type { OrderDto } from '../type';
import { FulfillmentTypeTag } from './FulfillmentTypeTag';
import { OrderStatusTag } from './OrderStatusTag';
import { PaymentStatusTag } from './PaymentStatusTag';

export interface OrderMobileCardProps {
  order: OrderDto;
  onViewDetail: (order: OrderDto) => void;
}

export const OrderMobileCard: React.FC<OrderMobileCardProps> = ({ order, onViewDetail }) => {
  return (
    <CardCustom
      clickable
      onViewDetail={() => onViewDetail(order)}
      title={
        <div className="flex items-center justify-between gap-2 w-full">
          <span className="font-mono font-bold text-stone-900 text-sm truncate">
            {order.orderCode}
          </span>
          <OrderStatusTag status={order.status} />
        </div>
      }
    >
      <div className="space-y-2.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-stone-500">Khách hàng:</span>
          <span className="font-semibold text-stone-800 text-right">
            {order.customerInfo?.name} · {order.customerInfo?.phone}
          </span>
        </div>

        {order.store?.name && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-stone-500">Cửa hàng:</span>
            <span className="font-semibold text-[#5E3642] text-right truncate">
              {order.store.name}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <span className="text-stone-500">Hình thức & Món:</span>
          <div className="flex items-center gap-1.5">
            <FulfillmentTypeTag fulfillmentType={order.fulfillmentType} />
            <span className="text-stone-600 font-medium">({order.items?.length || 0} món)</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-stone-500">Thanh toán:</span>
          <div className="flex items-center gap-1.5">
            <span className="font-mono font-semibold text-stone-700">
              {order.paymentMethodCode}
            </span>
            <PaymentStatusTag status={order.paymentStatus} />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-stone-100">
          <span className="text-stone-400">
            {formatTime(order.createdAt, DATE_TIME_FORMATS.DATETIME)}
          </span>
          <span className="text-sm font-extrabold text-amber-700">
            {formatCurrency(order.totalAmount)}
          </span>
        </div>
      </div>
    </CardCustom>
  );
};

export default OrderMobileCard;

