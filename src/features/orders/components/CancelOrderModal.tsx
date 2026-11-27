import React, { useEffect } from 'react';
import { Modal, Form, Input, Button, Tag, Alert } from 'antd';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { CANCEL_REASON_PRESETS } from '../constant';
import { cancelOrderSchema, type CancelOrderFormData } from '../schema';

export interface CancelOrderModalProps {
  open: boolean;
  orderCode?: string;
  isPaid?: boolean;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: (cancelReason: string) => Promise<void> | void;
}

export const CancelOrderModal: React.FC<CancelOrderModalProps> = ({
  open,
  orderCode,
  isPaid = false,
  loading = false,
  onCancel,
  onConfirm,
}) => {
  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CancelOrderFormData>({
    resolver: zodResolver(cancelOrderSchema),
    defaultValues: { cancelReason: '' },
  });

  const currentReason = useWatch({ control, name: 'cancelReason' }) ?? '';

  useEffect(() => {
    if (!open) {
      reset({ cancelReason: '' });
    }
  }, [open, reset]);

  const handleFormSubmit = async (values: CancelOrderFormData) => {
    await onConfirm(values.cancelReason.trim());
  };

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      destroyOnHidden
      title={
        <div className="flex items-center gap-2 text-rose-700">
          <ExclamationCircleOutlined />
          <span>Hủy đơn hàng {orderCode ? `#${orderCode}` : ''}</span>
        </div>
      }
      footer={[
        <Button key="close" onClick={onCancel} disabled={loading}>
          Đóng
        </Button>,
        <Button
          key="submit"
          danger
          type="primary"
          loading={loading}
          onClick={handleSubmit(handleFormSubmit)}
        >
          Xác nhận hủy đơn
        </Button>,
      ]}
    >
      <div className="space-y-4 pt-2">
        {isPaid && (
          <Alert
            type="warning"
            showIcon
            title="Đơn hàng này đã ghi nhận thanh toán"
            description="Sau khi hủy đơn, bạn nhớ kiểm tra và cập nhật trạng thái thanh toán sang Đã hoàn tiền nếu cần hoàn trả cho khách."
          />
        )}

        <div>
          <span className="text-xs font-semibold text-stone-500 block mb-2">
            Chọn nhanh lý do phổ biến:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {CANCEL_REASON_PRESETS.map((preset) => {
              const isSelected = currentReason.trim() === preset;
              return (
                <Tag
                  key={preset}
                  color={isSelected ? 'volcano' : 'default'}
                  onClick={() => setValue('cancelReason', preset, { shouldValidate: true })}
                  className="cursor-pointer rounded-md m-0 py-0.5 px-2 text-xs select-none"
                >
                  {preset}
                </Tag>
              );
            })}
          </div>
        </div>

        <Form layout="vertical">
          <Form.Item
            label={<span className="font-semibold text-stone-800">Lý do hủy đơn</span>}
            required
            validateStatus={errors.cancelReason ? 'error' : ''}
            help={errors.cancelReason?.message}
            className="mb-0!"
          >
            <Controller
              name="cancelReason"
              control={control}
              render={({ field }) => (
                <Input.TextArea
                  {...field}
                  rows={3}
                  maxLength={500}
                  showCount
                  placeholder="Nhập lý do hủy đơn hàng (bắt buộc)..."
                />
              )}
            />
          </Form.Item>
        </Form>
      </div>
    </Modal>
  );
};

export default CancelOrderModal;

