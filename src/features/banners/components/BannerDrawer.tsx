import React, { useEffect, useState } from 'react';
import {
  Drawer,
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  Button,
  Space,
  Tag,
  Descriptions,
  Spin,
  Modal,
  DatePicker,
} from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  PictureOutlined,
  InfoCircleOutlined,
  LinkOutlined,
  HistoryOutlined,
  CodeOutlined,
} from '@ant-design/icons';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import dayjs, { type Dayjs } from 'dayjs';

import {
  useBannerDetail,
  useCreateBanner,
  useUpdateBanner,
  useDeleteBanner,
} from '../hooks/useBanners';
import { BANNER_ACTION_TYPE_OPTIONS } from '../constant';
import { BannerStatusTag, BannerActionTag } from './BannerStatusTag';
import { BannerActionType } from '../type';
import { bannerSchema, type BannerFormData, defaultBannerValues } from '../schema';
import { formatTime, DATE_TIME_FORMATS } from '@/lib/helper';
import { ImageUpload } from '@/components/common/ImageUpload';
import { useCategories } from '@/features/categories/hooks/useCategories';

export interface BannerDrawerProps {
  open: boolean;
  onClose: () => void;
  mode: 'create' | 'detail';
  bannerId?: string | null;
}

export const BannerDrawer: React.FC<BannerDrawerProps> = ({
  open,
  onClose,
  mode,
  bannerId,
}) => {
  const [isEditing, setIsEditing] = useState(false);

  const { data: detailData, isLoading: isDetailLoading } = useBannerDetail(bannerId);
  const { data: categoriesData } = useCategories({ page: 1, pageSize: 100 });

  const createMutation = useCreateBanner();
  const updateMutation = useUpdateBanner();
  const deleteMutation = useDeleteBanner();

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BannerFormData>({
    resolver: zodResolver(bannerSchema),
    defaultValues: defaultBannerValues,
  });

  const selectedActionType = watch('actionType');
  const currentStartDate = watch('startDate');
  const currentEndDate = watch('endDate');

  useEffect(() => {
    if (!open) {
      setIsEditing(false);
      reset(defaultBannerValues);
      return;
    }

    if (mode === 'create') {
      setIsEditing(true);
      reset(defaultBannerValues);
    } else if (mode === 'detail' && detailData) {
      setIsEditing(false);
      reset({
        title: detailData.title || '',
        imageUrl: detailData.imageUrl || '',
        mobileImageUrl: detailData.mobileImageUrl || '',
        actionType: detailData.actionTypeValue ?? BannerActionType.None,
        targetValue: detailData.targetValue || '',
        sortOrder: detailData.sortOrder ?? 0,
        openInNewTab: Boolean(detailData.openInNewTab),
        isActive: Boolean(detailData.isActive),
        startDate: detailData.startDate || null,
        endDate: detailData.endDate || null,
        metadata: detailData.metadata || '',
      });
    }
  }, [open, mode, detailData, reset]);

  const handleFormSubmit = async (values: BannerFormData) => {
    const payload = {
      title: values.title.trim(),
      imageUrl: values.imageUrl.trim(),
      mobileImageUrl: values.mobileImageUrl?.trim() || null,
      actionType: Number(values.actionType),
      targetValue: values.actionType === BannerActionType.None ? null : values.targetValue?.trim() || null,
      sortOrder: Number(values.sortOrder ?? 0),
      openInNewTab: values.openInNewTab,
      isActive: values.isActive,
      startDate: values.startDate || null,
      endDate: values.endDate || null,
      metadata: values.metadata?.trim() || null,
    };

    if (mode === 'create') {
      await createMutation.mutateAsync(payload);
      onClose();
    } else if (bannerId) {
      await updateMutation.mutateAsync({ id: bannerId, data: payload });
      setIsEditing(false);
    }
  };

  const handleDelete = () => {
    if (!bannerId) return;

    Modal.confirm({
      title: 'Xác nhận xóa banner',
      content: `Bạn có chắc chắn muốn xóa banner "${detailData?.title}"? Thao tác này không thể hoàn tác.`,
      okText: 'Xóa ngay',
      cancelText: 'Hủy bỏ',
      okButtonProps: { danger: true },
      onOk: async () => {
        await deleteMutation.mutateAsync(bannerId);
        onClose();
      },
    });
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  const dateRangeValue: [Dayjs | null, Dayjs | null] = [
    currentStartDate ? dayjs(currentStartDate) : null,
    currentEndDate ? dayjs(currentEndDate) : null,
  ];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      destroyOnHidden
      size={1000}
      title={
        <div className="flex items-center gap-3">
          <span className="font-bold text-lg text-stone-900">
            {mode === 'create' ? 'Tạo mới banner' : isEditing ? 'Chỉnh sửa banner' : 'Chi tiết banner'}
          </span>
          {detailData && !isEditing && (
            <BannerStatusTag
              statusValue={detailData.statusValue}
              fallbackText={detailData.status}
            />
          )}
        </div>
      }
      extra={
        mode === 'detail' &&
        detailData && (
          <Space>
            {!isEditing ? (
              <Button
                type="primary"
                icon={<EditOutlined />}
                onClick={() => setIsEditing(true)}
                className="bg-amber-600 hover:bg-amber-700 font-semibold"
              >
                Chỉnh sửa
              </Button>
            ) : (
              <Button onClick={() => setIsEditing(false)}>Hủy</Button>
            )}
          </Space>
        )
      }
      footer={
        <div className="flex items-center justify-between">
          <div>
            {!isEditing && mode === 'detail' && (
              <Button
                danger
                icon={<DeleteOutlined />}
                onClick={handleDelete}
                loading={deleteMutation.isPending}
              >
                Xóa banner
              </Button>
            )}
          </div>
          <Space>
            {isEditing && mode === 'detail' && (
              <Button onClick={() => setIsEditing(false)}>Hủy</Button>
            )}
            <Button onClick={onClose}>Đóng</Button>
            {isEditing && (
              <Button
                type="primary"
                onClick={handleSubmit(handleFormSubmit)}
                loading={isSaving}
                className="bg-amber-600 hover:bg-amber-700 font-semibold"
              >
                {mode === 'create' ? 'Tạo banner' : 'Lưu thay đổi'}
              </Button>
            )}
          </Space>
        </div>
      }
      classNames={{
        body: 'p-4!',
        header: 'px-4! py-2! border-b border-stone-200',
        footer: 'px-4! py-2! border-t border-stone-200 bg-stone-50/50',
      }}
    >
      {isDetailLoading && mode === 'detail' ? (
        <div className="py-20 text-center">
          <Spin description="Đang tải thông tin banner..." />
        </div>
      ) : isEditing ? (
        <Form layout="vertical" className="space-y-4">
          <Form.Item
            label={<span className="font-semibold text-stone-800">Hình ảnh Desktop (Bắt buộc)</span>}
            required
            validateStatus={errors.imageUrl ? 'error' : ''}
            help={errors.imageUrl?.message}
          >
            <Controller
              name="imageUrl"
              control={control}
              render={({ field }) => (
                <ImageUpload
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Kéo thả hoặc chọn ảnh banner cho desktop (khuyến nghị 1920x600px)"
                />
              )}
            />
          </Form.Item>

          <Form.Item
            label={<span className="font-semibold text-stone-800">Hình ảnh Mobile (Tùy chọn)</span>}
            validateStatus={errors.mobileImageUrl ? 'error' : ''}
            help={errors.mobileImageUrl?.message}
          >
            <Controller
              name="mobileImageUrl"
              control={control}
              render={({ field }) => (
                <ImageUpload
                  value={field.value || ''}
                  onChange={field.onChange}
                  placeholder="Kéo thả hoặc chọn ảnh banner cho mobile (khuyến nghị 800x600px)"
                />
              )}
            />
          </Form.Item>

          <Form.Item
            label={<span className="font-semibold text-stone-800">Tiêu đề Banner</span>}
            required
            validateStatus={errors.title ? 'error' : ''}
            help={errors.title?.message}
          >
            <Controller
              name="title"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  placeholder="Nhập tiêu đề hoặc chiến dịch của banner..."
                  maxLength={250}
                  showCount
                  size="large"
                />
              )}
            />
          </Form.Item>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Form.Item
              label={<span className="font-semibold text-stone-800">Hành động khi click (Action Type)</span>}
            >
              <Controller
                name="actionType"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    size="large"
                    options={BANNER_ACTION_TYPE_OPTIONS}
                    onChange={(val) => {
                      field.onChange(val);
                      if (val === BannerActionType.None) {
                        setValue('targetValue', '');
                      }
                    }}
                  />
                )}
              />
            </Form.Item>

            {selectedActionType !== BannerActionType.None && (
              <Form.Item
                label={<span className="font-semibold text-stone-800">Giá trị đích (Target Value)</span>}
                required
                validateStatus={errors.targetValue ? 'error' : ''}
                help={errors.targetValue?.message}
              >
                <Controller
                  name="targetValue"
                  control={control}
                  render={({ field }) => {
                    if (selectedActionType === BannerActionType.Category) {
                      return (
                        <Select
                          showSearch
                          size="large"
                          placeholder="Chọn danh mục bánh đích..."
                          value={field.value || undefined}
                          onChange={(val) => field.onChange(val)}
                          filterOption={(input, opt) =>
                            String(opt?.label || '').toLowerCase().includes(input.toLowerCase())
                          }
                          options={categoriesData?.items?.map((c) => ({
                            label: c.name,
                            value: c.slug || String(c.id),
                          }))}
                        />
                      );
                    }

                    const placeholderMap: Record<number, string> = {
                      [BannerActionType.ExternalLink]: 'Nhập URL đầy đủ (VD: https://facebook.com/...)',
                      [BannerActionType.InternalRoute]: 'Nhập đường dẫn nội bộ (VD: /promotions/summer)',
                      [BannerActionType.Product]: 'Nhập Product ID hoặc slug sản phẩm...',
                      [BannerActionType.Promotion]: 'Nhập mã chương trình khuyến mãi...',
                      [BannerActionType.ApplyVoucher]: 'Nhập mã voucher (VD: SUMMER2026)...',
                    };

                    return (
                      <Input
                        {...field}
                        size="large"
                        placeholder={placeholderMap[selectedActionType] || 'Nhập giá trị đích...'}
                      />
                    );
                  }}
                />
              </Form.Item>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Form.Item label={<span className="font-semibold text-stone-800">Khoảng thời gian hiển thị</span>}>
              <DatePicker.RangePicker
                showTime={{ format: 'HH:mm' }}
                format="YYYY-MM-DD HH:mm"
                value={dateRangeValue}
                onChange={(dates) => {
                  if (dates && dates[0] && dates[1]) {
                    setValue('startDate', dates[0].toISOString());
                    setValue('endDate', dates[1].toISOString());
                  } else {
                    setValue('startDate', null);
                    setValue('endDate', null);
                  }
                }}
                size="large"
                className="w-full"
                placeholder={['Từ ngày', 'Đến ngày']}
              />
            </Form.Item>

            <div className="flex items-center gap-6 pt-7">
              <Form.Item label="Mở tab mới" layout="horizontal" className="mb-0">
                <Controller
                  name="openInNewTab"
                  control={control}
                  render={({ field }) => (
                    <Switch checked={field.value} onChange={field.onChange} />
                  )}
                />
              </Form.Item>

              <Form.Item label="Kích hoạt" layout="horizontal" className="mb-0">
                <Controller
                  name="isActive"
                  control={control}
                  render={({ field }) => (
                    <Switch checked={field.value} onChange={field.onChange} />
                  )}
                />
              </Form.Item>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Controller
              name="sortOrder"
              control={control}
              render={({ field, fieldState: { error } }) => (
                <Form.Item
                  label={<span className="font-semibold text-stone-800">Thứ tự hiển thị</span>}
                  validateStatus={error ? 'error' : ''}
                  help={error?.message}
                >
                  <InputNumber
                    {...field}
                    min={0}
                    className="w-full"
                    size="large"
                    placeholder="0 (số càng nhỏ hiển thị trước)"
                    onChange={(val) => field.onChange(val ?? 0)}
                  />
                </Form.Item>
              )}
            />
          </div>

          <Form.Item
            label={<span className="font-semibold text-stone-800">Metadata (Ghi chú / JSON mở rộng)</span>}
          >
            <Controller
              name="metadata"
              control={control}
              render={({ field }) => (
                <Input.TextArea
                  {...field}
                  rows={2}
                  placeholder='VD: {"campaign":"Summer2026","badge":"HOT"}'
                />
              )}
            />
          </Form.Item>
        </Form>
      ) : detailData ? (
        <div className="space-y-6">
          <div className={`grid gap-4 ${detailData.mobileImageUrl ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                Ảnh Banner Desktop
              </span>
              <div className="mt-1.5 rounded-xl border border-stone-200 overflow-hidden bg-stone-100 shadow-xs">
                {detailData.imageUrl ? (
                  <img
                    src={detailData.imageUrl}
                    alt={detailData.title}
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <div className="h-48 flex items-center justify-center text-stone-400">
                    <PictureOutlined className="text-2xl mr-2" /> Chưa có ảnh desktop
                  </div>
                )}
              </div>
            </div>

            {detailData.mobileImageUrl && (
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  Ảnh Banner Mobile
                </span>
                <div className="mt-1.5 rounded-xl border border-stone-200 overflow-hidden bg-stone-100 shadow-xs">
                  <img
                    src={detailData.mobileImageUrl}
                    alt={`${detailData.title} Mobile`}
                    className="w-full h-48 object-cover"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-8 pt-2">
            <div>
              <div className="flex items-center gap-2 pb-2 mb-3 border-b border-stone-200">
                <InfoCircleOutlined className="text-amber-600" />
                <span className="font-bold text-stone-800 text-sm">Thông tin cơ bản</span>
              </div>
              <Descriptions
                column={{ xs: 1, sm: 2 }}
                size="small"
                className="[&_.ant-descriptions-item]:pb-5.5 [&_.ant-descriptions-item-container]:items-center [&_.ant-descriptions-item-label]:text-stone-500 [&_.ant-descriptions-item-label]:font-medium [&_.ant-descriptions-item-label]:text-xs [&_.ant-descriptions-item-label]:w-32 [&_.ant-descriptions-item-content]:text-stone-900 [&_.ant-descriptions-item-content]:font-medium [&_.ant-descriptions-item-content]:text-xs [&_.ant-descriptions-item-content]:items-center"
              >
                <Descriptions.Item label="Tiêu đề" span={2}>
                  <span className="font-bold text-stone-900 text-base">{detailData.title}</span>
                </Descriptions.Item>
                <Descriptions.Item label="Thứ tự hiển thị">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-stone-100 text-stone-900 font-semibold text-xs border border-stone-200">
                    #{detailData.sortOrder}
                  </span>
                </Descriptions.Item>
                <Descriptions.Item label="Trạng thái">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Tag color={detailData.isActive ? 'success' : 'default'} className="m-0 font-medium">
                      {detailData.isActive ? 'Đang bật' : 'Đang tắt'}
                    </Tag>
                  </div>
                </Descriptions.Item>
                <Descriptions.Item label="Thời gian bắt đầu">
                  <span className="text-xs text-stone-900 font-semibold inline-flex items-center gap-1.5">
                    {detailData.startDate ? (
                      formatTime(detailData.startDate, DATE_TIME_FORMATS.DATETIME)
                    ) : (
                      <span className="text-stone-400 font-normal italic">--</span>
                    )}
                  </span>
                </Descriptions.Item>
                <Descriptions.Item label="Thời gian kết thúc">
                  <span className="text-xs text-stone-900 font-semibold inline-flex items-center gap-1.5">
                    {detailData.endDate ? (
                      formatTime(detailData.endDate, DATE_TIME_FORMATS.DATETIME)
                    ) : (
                      <Tag color="cyan" className="m-0 font-medium text-xs">Vô thời hạn</Tag>
                    )}
                  </span>
                </Descriptions.Item>
              </Descriptions>
            </div>

            <div>
              <div className="flex items-center gap-2 pb-2 mb-3 border-b border-stone-200">
                <LinkOutlined className="text-amber-600" />
                <span className="font-bold text-stone-800 text-sm">Cấu hình điều hướng</span>
              </div>
              <Descriptions
                column={{ xs: 1, sm: 2 }}
                size="small"
                className="[&_.ant-descriptions-item]:pb-5.5 [&_.ant-descriptions-item-container]:items-center [&_.ant-descriptions-item-label]:text-stone-500 [&_.ant-descriptions-item-label]:font-medium [&_.ant-descriptions-item-label]:text-xs [&_.ant-descriptions-item-label]:w-32 [&_.ant-descriptions-item-content]:text-stone-900 [&_.ant-descriptions-item-content]:font-medium [&_.ant-descriptions-item-content]:text-xs [&_.ant-descriptions-item-content]:items-center"
              >
                <Descriptions.Item label="Loại hành động">
                  <BannerActionTag
                    actionTypeValue={detailData.actionTypeValue}
                    fallbackText={detailData.actionType}
                    className="m-0 font-medium"
                  />
                </Descriptions.Item>
                <Descriptions.Item label="Mở tab mới">
                  {detailData.openInNewTab ? (
                    <Tag color="blue" className="m-0 font-medium">Mở tab mới</Tag>
                  ) : (
                    <span className="text-stone-700 text-xs font-medium">Cùng tab</span>
                  )}
                </Descriptions.Item>
                <Descriptions.Item label="Giá trị đích" span={2}>
                  {detailData.targetValue ? (
                    <span className="font-mono text-xs bg-stone-100 px-2.5 py-1 rounded-md border border-stone-200 text-stone-900 font-medium break-all inline-block">
                      {detailData.targetValue}
                    </span>
                  ) : (
                    <span className="text-stone-400 text-xs italic">Không có liên kết</span>
                  )}
                </Descriptions.Item>
              </Descriptions>
            </div>

            <div>
              <div className="flex items-center gap-2 pb-2 mb-3 border-b border-stone-200">
                <HistoryOutlined className="text-amber-600" />
                <span className="font-bold text-stone-800 text-sm">Lịch sử hệ thống</span>
              </div>
              <Descriptions
                column={{ xs: 1, sm: 2 }}
                size="small"
                className="[&_.ant-descriptions-item]:pb-4 [&_.ant-descriptions-item-container]:items-center [&_.ant-descriptions-item-label]:text-stone-500 [&_.ant-descriptions-item-label]:font-medium [&_.ant-descriptions-item-label]:text-xs [&_.ant-descriptions-item-label]:w-32 [&_.ant-descriptions-item-content]:text-stone-900 [&_.ant-descriptions-item-content]:font-semibold [&_.ant-descriptions-item-content]:text-xs [&_.ant-descriptions-item-content]:items-center"
              >
                <Descriptions.Item label="Ngày tạo">
                  <span className="text-xs text-stone-900 font-semibold">
                    {formatTime(detailData.createdAt, DATE_TIME_FORMATS.DATETIME)}
                  </span>
                </Descriptions.Item>
                <Descriptions.Item label="Cập nhật cuối">
                  <span className="text-xs text-stone-900 font-semibold">
                    {formatTime(detailData.lastModifiedAt, DATE_TIME_FORMATS.DATETIME)}
                  </span>
                </Descriptions.Item>
              </Descriptions>
            </div>

            {detailData.metadata && (
              <div>
                <div className="flex items-center gap-2 pb-2 mb-3 border-b border-stone-200">
                  <CodeOutlined className="text-amber-600" />
                  <span className="font-bold text-stone-800 text-sm">Metadata mở rộng</span>
                </div>
                <pre className="text-xs font-mono bg-stone-50 p-3 rounded-lg border border-stone-200 overflow-x-auto m-0 text-stone-700">
                  {detailData.metadata}
                </pre>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </Drawer>
  );
};

export default BannerDrawer;
