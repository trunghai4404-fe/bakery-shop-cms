import React, { useState } from 'react';
import { Button, Drawer, Empty, Space, Spin, Tabs } from 'antd';
import {
  CheckOutlined,
  CloseCircleOutlined,
  EditOutlined,
  InfoCircleOutlined,
  ShoppingOutlined,
} from '@ant-design/icons';
import { CanAccess } from '@/components/common/CanAccess';
import { PERMISSIONS } from '@/constants/permissions';
import { getNextOrderAction } from '../constant';
import {
  useOrderDetail,
  useUpdateOrderPaymentStatus,
  useUpdateOrderStatus,
} from '../hooks/useOrders';
import type { OrderStatus, PaymentStatus } from '../type';
import { CancelOrderModal } from './CancelOrderModal';
import { OrderItemsTab } from './OrderItemsTab';
import { OrderOverviewTab } from './OrderOverviewTab';
import { OrderStatusTag } from './OrderStatusTag';
import { PaymentStatusTag } from './PaymentStatusTag';

export interface OrderDrawerProps {
  open: boolean;
  orderId?: number | null;
  onClose: () => void;
}

export const OrderDrawer: React.FC<OrderDrawerProps> = ({ open, orderId, onClose }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [draftPaymentStatusOverride, setDraftPaymentStatusOverride] =
    useState<PaymentStatus | null>(null);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);

  const { data: order, isLoading } = useOrderDetail(orderId);
  const updateStatusMutation = useUpdateOrderStatus();
  const updatePaymentMutation = useUpdateOrderPaymentStatus();

  const draftPaymentStatus: PaymentStatus =
    draftPaymentStatusOverride ?? order?.paymentStatus ?? 'Unpaid';

  const resetLocalState = () => {
    setIsEditing(false);
    setActiveTab('overview');
    setDraftPaymentStatusOverride(null);
    setCancelModalOpen(false);
  };

  const handleClose = () => {
    resetLocalState();
    onClose();
  };

  const handleQuickStatusTransition = async (targetStatus: OrderStatus) => {
    if (!order) return;
    await updateStatusMutation.mutateAsync({
      id: order.id,
      data: { status: targetStatus, cancelReason: null },
    });
  };

  const handleConfirmCancel = async (cancelReason: string) => {
    if (!order) return;
    await updateStatusMutation.mutateAsync({
      id: order.id,
      data: { status: 'Cancelled', cancelReason },
    });
    setCancelModalOpen(false);
  };

  const handleSavePaymentStatus = async () => {
    if (!order) return;

    if (draftPaymentStatus !== order.paymentStatus) {
      await updatePaymentMutation.mutateAsync({
        id: order.id,
        data: { paymentStatus: draftPaymentStatus },
      });
    }

    setIsEditing(false);
    setDraftPaymentStatusOverride(null);
  };

  const isMutating = updateStatusMutation.isPending || updatePaymentMutation.isPending;
  const isTerminal = order?.status === 'Completed' || order?.status === 'Cancelled';
  const nextAction = order ? getNextOrderAction(order.status, order.fulfillmentType) : null;

  return (
    <>
      <Drawer
        open={open}
        onClose={handleClose}
        destroyOnHidden
        size={860}
        closable={{ placement: 'end' }}
        title={
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-bold text-lg text-stone-900">
              {order ? `Đơn hàng #${order.orderCode}` : 'Chi tiết đơn hàng'}
            </span>
            {order && (
              <>
                <OrderStatusTag status={order.status} />
                <PaymentStatusTag status={order.paymentStatus} />
              </>
            )}
          </div>
        }
        extra={
          order && (
            <CanAccess permission={PERMISSIONS.ORDER_UPDATE}>
              {!isEditing ? (
                <Button
                  type="primary"
                  icon={<EditOutlined />}
                  onClick={() => {
                    setActiveTab('overview');
                    setDraftPaymentStatusOverride(order.paymentStatus);
                    setIsEditing(true);
                  }}
                  className="font-semibold rounded-md!"
                >
                  Chỉnh sửa
                </Button>
              ) : (
                <Button
                  onClick={() => {
                    setDraftPaymentStatusOverride(null);
                    setIsEditing(false);
                  }}
                >
                  Hủy sửa
                </Button>
              )}
            </CanAccess>
          )
        }
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              {!isEditing && order && !isTerminal && (
                <CanAccess permission={PERMISSIONS.ORDER_UPDATE}>
                  <Button
                    danger
                    icon={<CloseCircleOutlined />}
                    disabled={isMutating}
                    onClick={() => setCancelModalOpen(true)}
                    className="rounded-md!"
                  >
                    Hủy đơn hàng
                  </Button>
                </CanAccess>
              )}
            </div>

            <Space wrap>
              {isEditing && order ? (
                <Button
                  type="primary"
                  icon={<CheckOutlined />}
                  loading={updatePaymentMutation.isPending}
                  onClick={handleSavePaymentStatus}
                  className="font-semibold rounded-md!"
                >
                  Lưu thay đổi
                </Button>
              ) : (
                order &&
                nextAction && (
                  <CanAccess permission={PERMISSIONS.ORDER_UPDATE}>
                    <Button
                      type="primary"
                      loading={updateStatusMutation.isPending}
                      onClick={() => handleQuickStatusTransition(nextAction.targetStatus)}
                      className="font-semibold rounded-md!"
                    >
                      {nextAction.buttonLabel}
                    </Button>
                  </CanAccess>
                )
              )}
              <Button onClick={handleClose}>Đóng</Button>
            </Space>
          </div>
        }
        classNames={{
          body: 'p-4!',
          header: 'px-4! py-3! border-b border-stone-200',
          footer: 'px-4! py-3! border-t border-stone-200 bg-stone-50/50',
        }}
      >
        {isLoading ? (
          <div className="py-20 text-center">
            <Spin size="large" description="Đang tải chi tiết đơn hàng..." />
          </div>
        ) : !order ? (
          <div className="py-20 text-center">
            <Empty description="Không tìm thấy thông tin đơn hàng" />
          </div>
        ) : (
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            className="[&_.ant-tabs-tab-btn]:text-stone-600! [&_.ant-tabs-tab:hover_.ant-tabs-tab-btn]:text-on-primary-container! [&_.ant-tabs-tab-active_.ant-tabs-tab-btn]:text-[#5E3642]! [&_.ant-tabs-tab-active_.ant-tabs-tab-btn]:font-bold! [&_.ant-tabs-ink-bar]:bg-[#9E546B]! [&_.ant-tabs-ink-bar]:h-0.5!"
            items={[
              {
                key: 'overview',
                label: (
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <InfoCircleOutlined />
                    Tổng quan
                  </span>
                ),
                children: (
                  <OrderOverviewTab
                    order={order}
                    isEditing={isEditing}
                    draftPaymentStatus={draftPaymentStatus}
                    onDraftPaymentStatusChange={setDraftPaymentStatusOverride}
                  />
                ),
              },
              {
                key: 'items',
                label: (
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <ShoppingOutlined />
                    Sản phẩm ({order.items?.length || 0})
                  </span>
                ),
                children: <OrderItemsTab order={order} />,
              },
            ]}
          />
        )}
      </Drawer>

      <CancelOrderModal
        open={cancelModalOpen}
        orderCode={order?.orderCode}
        isPaid={order?.paymentStatus === 'Paid'}
        loading={updateStatusMutation.isPending}
        onCancel={() => setCancelModalOpen(false)}
        onConfirm={handleConfirmCancel}
      />
    </>
  );
};

export default OrderDrawer;
