import React from 'react';
import { Empty } from 'antd';
import { PictureOutlined } from '@ant-design/icons';
import { formatCurrency } from '@/lib/helper';
import type { OrderDto } from '../type';
import { PaymentStatusTag } from './PaymentStatusTag';

export interface OrderItemsTabProps {
  order: OrderDto;
}

export const OrderItemsTab: React.FC<OrderItemsTabProps> = ({ order }) => {
  const items = order.items || [];

  return (
    <div className="space-y-4">
      {items.length === 0 ? (
        <div className="py-8 rounded-xl border border-outline-variant/40 bg-white">
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Đơn hàng chưa có sản phẩm"
          />
        </div>
      ) : (
        <div className="rounded-xl border border-outline-variant/50 bg-white divide-y divide-outline-variant/35 overflow-hidden">
          {items.map((item) => (
            <div key={item.id} className="flex items-start gap-3.5 p-3.5">
              <div className="w-16 h-16 rounded-lg border border-stone-200 overflow-hidden bg-surface-container-low shrink-0">
                {item.productImageUrl ? (
                  <img
                    src={item.productImageUrl}
                    alt={item.productName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-stone-400 text-lg">
                    <PictureOutlined />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-between min-h-16 gap-1.5">
                <div>
                  <div className="font-bold text-stone-900 text-sm leading-snug line-clamp-2">
                    {item.productName}
                  </div>
                  {item.variantName && (
                    <div className="text-xs text-stone-500 mt-0.5 truncate">
                      {item.variantName}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 text-sm">
                  <div className="flex items-center flex-wrap gap-x-1.5 text-xs sm:text-sm">
                    <span className="font-bold text-[#5E3642]">{item.quantity}</span>
                    <span className="text-stone-400">×</span>
                    <span className="font-semibold text-stone-800">
                      {formatCurrency(item.finalPrice)}
                    </span>
                    {item.discountPrice > 0 && item.price > item.finalPrice && (
                      <span className="text-xs text-stone-400 line-through">
                        {formatCurrency(item.price)}
                      </span>
                    )}
                  </div>

                  <span className="font-bold text-amber-700 shrink-0">
                    {formatCurrency(item.totalItemPrice)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/40 space-y-2.5 text-sm">
        <div className="flex items-center justify-between text-stone-600">
          <span>Tạm tính ({items.length} sản phẩm)</span>
          <span className="font-semibold text-stone-800">{formatCurrency(order.subtotal)}</span>
        </div>

        <div className="flex items-center justify-between text-stone-600">
          <span>
            Phí ship
            {order.shippingFeeNote ? (
              <span className="text-xs text-stone-400 ml-1">({order.shippingFeeNote})</span>
            ) : null}
          </span>
          <span className="font-semibold text-stone-800">{formatCurrency(order.shippingFee)}</span>
        </div>

        {order.discountAmount > 0 && (
          <div className="flex items-center justify-between text-emerald-700">
            <span>Giảm giá</span>
            <span className="font-semibold">-{formatCurrency(order.discountAmount)}</span>
          </div>
        )}

        <div className="pt-2.5 border-t border-outline-variant/50 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-stone-900">Tổng tiền</span>
            <PaymentStatusTag status={order.paymentStatus} />
          </div>
          <span className="text-lg font-extrabold text-amber-700 shrink-0">
            {formatCurrency(order.totalAmount)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default OrderItemsTab;

