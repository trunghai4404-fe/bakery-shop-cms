import React from 'react';
import {
  Alert,
  Descriptions,
  Select,
  Steps,
} from 'antd';
import {
  CarryOutOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  CreditCardOutlined,
  EnvironmentOutlined,
  FireOutlined,
  ShopOutlined,
  TruckOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { DATE_TIME_FORMATS, formatTime } from '@/lib/helper';
import {
  ORDER_STATUS_CONFIG,
  PAYMENT_STATUS_OPTIONS,
  WORKFLOW_BY_FULFILLMENT,
} from '../constant';
import type { OrderDto, OrderStatus, PaymentStatus } from '../type';
import { FulfillmentTypeTag } from './FulfillmentTypeTag';
import { PaymentStatusTag } from './PaymentStatusTag';

export interface OrderOverviewTabProps {
  order: OrderDto;
  isEditing: boolean;
  draftPaymentStatus: PaymentStatus;
  onDraftPaymentStatusChange: (status: PaymentStatus) => void;
}

const STEP_ICON_MAP: Record<OrderStatus, React.ReactNode> = {
  Pending: <ClockCircleOutlined />,
  Confirmed: <CarryOutOutlined />,
  Preparing: <FireOutlined />,
  ReadyForPickup: <ShopOutlined />,
  Shipping: <TruckOutlined />,
  Completed: <CheckCircleOutlined />,
  Cancelled: <CloseCircleOutlined />,
};

export const OrderOverviewTab = ({
  order,
  isEditing,
  draftPaymentStatus,
  onDraftPaymentStatusChange,
}: OrderOverviewTabProps) => {
  const workflowSteps = WORKFLOW_BY_FULFILLMENT[order.fulfillmentType];
  const currentStepIndex = workflowSteps.indexOf(order.status);
  const activeIndex = currentStepIndex >= 0 ? currentStepIndex : 0;
  const isCompletedOrder = order.status === 'Completed';

  const showCodUnpaidReminder =
    order.paymentMethodCode === 'COD' &&
    order.paymentStatus === 'Unpaid' &&
    (order.status === 'Shipping' || order.status === 'ReadyForPickup');

  const showRefundReminder =
    order.status === 'Cancelled' && order.paymentStatus === 'Paid';

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/40 space-y-4">
        {order.status === 'Cancelled' ? (
          <Alert
            type="error"
            showIcon
            icon={<CloseCircleOutlined />}
            title="Đơn hàng đã bị hủy"
            description={
              <div className="text-xs space-y-1">
                <div>
                  <span className="font-semibold">Lý do: </span>
                  {order.cancelReason || 'Không có ghi chú'}
                </div>
                {order.cancelledAt && (
                  <div className="text-stone-500">
                    Thời điểm hủy: {formatTime(order.cancelledAt, DATE_TIME_FORMATS.DATETIME)}
                  </div>
                )}
              </div>
            }
          />
        ) : (
          <>
            <Steps
              size="small"
              orientation="horizontal"
              titlePlacement="vertical"
              current={activeIndex}
              className="[&.ant-steps-vertical>.ant-steps-item:not(:last-child)]:pb-8!"
              items={workflowSteps.map((stepStatus, index) => {
                const isDone = isCompletedOrder ? true : index < activeIndex;
                const isCurrent = !isCompletedOrder && index === activeIndex;

                const iconCircleClass = isDone
                  ? 'bg-white border-[#5E3642] text-[#5E3642]'
                  : isCurrent
                    ? 'bg-[#F7E4E9] border-[#5E3642] text-[#5E3642] ring-2 ring-[#E2B2C0]/70'
                    : 'bg-white border-stone-400 text-stone-400';

                const labelClass =
                  isDone || isCurrent
                    ? 'text-xs font-bold text-[#5E3642] block text-center leading-snug'
                    : 'text-xs font-medium text-stone-400 block text-center leading-snug';

                return {
                  icon: (
                    <span
                      className={`w-10 h-10 rounded-full border flex items-center justify-center text-lg transition-colors ${iconCircleClass}`}
                    >
                      {STEP_ICON_MAP[stepStatus]}
                    </span>
                  ),
                  title: (
                    <span className={labelClass}>
                      {ORDER_STATUS_CONFIG[stepStatus].label}
                    </span>
                  ),
                };
              })}
            />
          </>
        )}

        {showCodUnpaidReminder && !isEditing && (
          <Alert
            type="info"
            showIcon
            className='p-4! mt-2!'
            title="Đơn COD chưa ghi nhận thanh toán"
            description="Sau khi giao/nhận bánh thành công, bấm Chỉnh sửa để cập nhật trạng thái thanh toán sang Đã thanh toán."
          />
        )}

        {showRefundReminder && !isEditing && (
          <Alert
            type="warning"
            showIcon
            className='p-4! mt-2!'
            title="Đơn đã thanh toán nhưng bị hủy"
            description="Vui lòng kiểm tra hoàn tiền và bấm Chỉnh sửa để chuyển trạng thái thanh toán sang Đã hoàn tiền nếu cần."
          />
        )}
      </div>

      <div>
        <div className="flex items-center gap-2 pb-2 mb-3 border-b border-stone-200">
          <UserOutlined className="text-amber-700" />
          <span className="font-bold text-stone-800 text-sm">Thông tin khách hàng</span>
        </div>
        <Descriptions
          column={{ xs: 1, sm: 2 }}
          size="small"
          className="[&_.ant-descriptions-item]:pb-3 [&_.ant-descriptions-item-label]:text-stone-500 [&_.ant-descriptions-item-label]:font-medium [&_.ant-descriptions-item-label]:text-xs [&_.ant-descriptions-item-content]:text-stone-900 [&_.ant-descriptions-item-content]:font-semibold [&_.ant-descriptions-item-content]:text-xs"
        >
          <Descriptions.Item label="Khách hàng">{order.customerInfo?.name || '—'}</Descriptions.Item>
          <Descriptions.Item label="Số điện thoại">{order.customerInfo?.phone || '—'}</Descriptions.Item>
          <Descriptions.Item label="Email">{order.customerInfo?.email || '—'}</Descriptions.Item>
          <Descriptions.Item label="Thời gian đặt">
            {formatTime(order.createdAt, DATE_TIME_FORMATS.DATETIME)}
          </Descriptions.Item>
        </Descriptions>
      </div>

      <div>
        <div className="flex items-center gap-2 pb-2 mb-3 border-b border-stone-200">
          <EnvironmentOutlined className="text-amber-700" />
          <span className="font-bold text-stone-800 text-sm">Giao nhận & Ghi chú</span>
        </div>
        <Descriptions
          column={{ xs: 1, sm: 2 }}
          size="small"
          className="[&_.ant-descriptions-item]:pb-3 [&_.ant-descriptions-item-label]:text-stone-500 [&_.ant-descriptions-item-label]:font-medium [&_.ant-descriptions-item-label]:text-xs [&_.ant-descriptions-item-content]:text-stone-900 [&_.ant-descriptions-item-content]:font-medium [&_.ant-descriptions-item-content]:text-xs"
        >
          <Descriptions.Item label="Hình thức nhận">
            <FulfillmentTypeTag fulfillmentType={order.fulfillmentType} />
          </Descriptions.Item>
          <Descriptions.Item label="Đơn vị vận chuyển">
            {order.shippingMethodName || '--'}
          </Descriptions.Item>
          {order.shippingAddress && (
            <Descriptions.Item label="Địa chỉ giao" span={2}>
              {order.shippingAddress.address}
            </Descriptions.Item>
          )}
          <Descriptions.Item label="Ghi chú đơn" span={2}>
            {order.note ? (
              <span className="text-stone-800 inline-block">
                {order.note}
              </span>
            ) : (
              <span className="text-stone-400 italic">Không có ghi chú</span>
            )}
          </Descriptions.Item>
        </Descriptions>
      </div>

      <div>
        <div className="flex items-center gap-2 pb-2 mb-3 border-b border-stone-200">
          <ShopOutlined className="text-amber-700" />
          <span className="font-bold text-stone-800 text-sm">Thông tin cửa hàng</span>
        </div>
        {order.store ? (
          <Descriptions
            column={{ xs: 1, sm: 2 }}
            size="small"
            className="[&_.ant-descriptions-item]:pb-3 [&_.ant-descriptions-item-label]:text-stone-500 [&_.ant-descriptions-item-label]:font-medium [&_.ant-descriptions-item-label]:text-xs [&_.ant-descriptions-item-content]:text-stone-900 [&_.ant-descriptions-item-content]:font-medium [&_.ant-descriptions-item-content]:text-xs"
          >
            <Descriptions.Item label="Cửa hàng">
              <span className="font-bold text-[#5E3642]">{order.store.name}</span>
            </Descriptions.Item>
            <Descriptions.Item label="Số điện thoại">
              <span className="font-mono">{order.store.phone || '—'}</span>
            </Descriptions.Item>
            <Descriptions.Item label="Email">{order.store.email || '—'}</Descriptions.Item>
            <Descriptions.Item label="Giờ mở cửa">
              {order.store.openingHours || '—'}
            </Descriptions.Item>
            <Descriptions.Item label="Địa chỉ" span={2}>
              {order.store.address}
            </Descriptions.Item>
          </Descriptions>
        ) : (
          <span className="text-xs text-stone-400 italic">Chưa có thông tin cửa hàng</span>
        )}
      </div>

      <div>
        <div className="flex items-center gap-2 pb-2 mb-3 border-b border-stone-200">
          <CreditCardOutlined className="text-amber-700" />
          <span className="font-bold text-stone-800 text-sm">Thanh toán</span>
        </div>
        <Descriptions
          column={{ xs: 1, sm: 2 }}
          size="small"
          className="[&_.ant-descriptions-item]:pb-2 [&_.ant-descriptions-item-container]:items-center [&_.ant-descriptions-item-label]:text-stone-500 [&_.ant-descriptions-item-label]:font-medium [&_.ant-descriptions-item-label]:text-xs [&_.ant-descriptions-item-content]:text-stone-900 [&_.ant-descriptions-item-content]:font-medium [&_.ant-descriptions-item-content]:text-xs"
        >
          <Descriptions.Item label="Phương thức">
            <span className="font-bold text-stone-800">{order.paymentMethodName}</span>
          </Descriptions.Item>
          <Descriptions.Item label="Trạng thái">
            {isEditing ? (
              <Select
                size="small"
                className="w-44"
                value={draftPaymentStatus}
                onChange={(value) => onDraftPaymentStatusChange(value as PaymentStatus)}
                options={PAYMENT_STATUS_OPTIONS}
              />
            ) : (
              <div className="flex items-center gap-2">
                <PaymentStatusTag status={order.paymentStatus} />
                {order.status === 'Completed' && <CheckCircleOutlined className="text-success" />}
              </div>
            )}
          </Descriptions.Item>
        </Descriptions>
      </div>
    </div>
  );
};

export default OrderOverviewTab;
