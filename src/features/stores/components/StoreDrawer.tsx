import React, { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Descriptions,
  Drawer,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Spin,
  Switch,
  Tag,
} from 'antd';
import {
  DeleteOutlined,
  EditOutlined,
  EnvironmentOutlined,
  HistoryOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CanAccess } from '@/components/common/CanAccess';
import { PERMISSIONS } from '@/constants/permissions';
import { DATE_TIME_FORMATS, formatTime } from '@/lib/helper';
import { useProvinces, useWardsByProvince } from '../hooks/useLocations';
import {
  useCreateStore,
  useDeleteStore,
  useStoreDetail,
  useUpdateStore,
} from '../hooks/useStores';
import { defaultStoreValues, storeSchema, type StoreFormData } from '../schema';
import type { StoreDto } from '../type';

const normalizeText = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();

export interface StoreDrawerProps {
  open: boolean;
  onClose: () => void;
  mode: 'create' | 'detail';
  storeId?: number | null;
}

const mapDetailToForm = (detail: StoreDto): StoreFormData => ({
  name: detail.name || '',
  address: detail.address || '',
  provinceId: detail.provinceId,
  wardId: detail.wardId,
  latitude: detail.latitude ?? null,
  longitude: detail.longitude ?? null,
  phone: detail.phone || '',
  email: detail.email || '',
  openingHours: detail.openingHours || '',
  isActive: Boolean(detail.isActive),
  sortOrder: detail.sortOrder ?? 0,
});

export const StoreDrawer: React.FC<StoreDrawerProps> = ({
  open,
  onClose,
  mode,
  storeId,
}) => {
  const [editOverride, setEditOverride] = useState(false);

  const { data: detailData, isLoading: isDetailLoading } = useStoreDetail(
    mode === 'detail' && open ? storeId : null
  );

  const createMutation = useCreateStore();
  const updateMutation = useUpdateStore();
  const deleteMutation = useDeleteStore();

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<StoreFormData>({
    resolver: zodResolver(storeSchema),
    defaultValues: defaultStoreValues,
  });

  const watchedProvinceId = useWatch({ control, name: 'provinceId' });
  const activeProvinceId = watchedProvinceId ?? detailData?.provinceId ?? null;

  const { data: provinces = [], isLoading: isProvincesLoading } = useProvinces();
  const { data: wards = [], isLoading: isWardsLoading } = useWardsByProvince(activeProvinceId);

  const provinceOptions = useMemo(
    () =>
      provinces.map((p) => ({
        value: p.id,
        label: p.fullName || p.name,
        searchText: normalizeText(`${p.fullName} ${p.name} ${p.codename}`),
      })),
    [provinces]
  );

  const wardOptions = useMemo(
    () =>
      wards.map((w) => ({
        value: w.id,
        label: w.fullName || w.name,
        searchText: normalizeText(`${w.fullName} ${w.name} ${w.codename}`),
      })),
    [wards]
  );

  const provinceName = useMemo(() => {
    if (!detailData?.provinceId) return '—';
    return (
      provinces.find((p) => p.id === detailData.provinceId)?.fullName ||
      `#${detailData.provinceId}`
    );
  }, [provinces, detailData]);

  const wardName = useMemo(() => {
    if (!detailData?.wardId) return '—';
    return wards.find((w) => w.id === detailData.wardId)?.fullName || `#${detailData.wardId}`;
  }, [wards, detailData]);

  useEffect(() => {
    if (!open) {
      reset(defaultStoreValues);
      return;
    }

    if (mode === 'create') {
      reset(defaultStoreValues);
    } else if (mode === 'detail' && detailData) {
      reset(mapDetailToForm(detailData));
    }
  }, [open, mode, detailData, reset]);

  const isEditing = mode === 'create' || editOverride;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const handleClose = () => {
    setEditOverride(false);
    onClose();
  };

  const handleCancelEdit = () => {
    if (detailData) {
      reset(mapDetailToForm(detailData));
    }
    setEditOverride(false);
  };

  const handleFormSubmit = async (values: StoreFormData) => {
    const payload = {
      name: values.name.trim(),
      address: values.address.trim(),
      provinceId: Number(values.provinceId),
      wardId: Number(values.wardId),
      latitude: values.latitude ?? null,
      longitude: values.longitude ?? null,
      phone: values.phone?.trim() || null,
      email: values.email?.trim() || null,
      openingHours: values.openingHours?.trim() || null,
      isActive: values.isActive,
      sortOrder: Number(values.sortOrder),
    };

    if (mode === 'create') {
      const res = await createMutation.mutateAsync(payload);
      if (res?.success !== false) {
        handleClose();
      }
      return;
    }

    if (storeId) {
      const res = await updateMutation.mutateAsync({ id: storeId, data: payload });
      if (res?.success !== false) {
        setEditOverride(false);
      }
    }
  };

  const handleDelete = () => {
    if (!storeId) return;
    Modal.confirm({
      title: 'Xác nhận xóa cửa hàng',
      content: `Bạn có chắc muốn xóa cửa hàng "${detailData?.name}"? Cửa hàng sẽ ngừng hiển thị trên CMS và Web.`,
      okText: 'Xóa',
      okType: 'danger',
      cancelText: 'Hủy',
      onOk: async () => {
        const res = await deleteMutation.mutateAsync(storeId);
        if (res?.success !== false) {
          handleClose();
        }
      },
    });
  };

  return (
    <Drawer
      open={open}
      onClose={handleClose}
      size={640}
      destroyOnHidden
      closable={{ placement: 'end' }}
      title={
        <div className="flex items-center gap-2">
          <span className="font-bold text-stone-900">
            {mode === 'create'
              ? 'Thêm cửa hàng mới'
              : isEditing
                ? 'Chỉnh sửa cửa hàng'
                : detailData?.name || 'Chi tiết cửa hàng'}
          </span>
        </div>
      }
      extra={
        mode === 'detail' && detailData && !isEditing ? (
          <CanAccess permission={PERMISSIONS.STORE_UPDATE}>
            <Button icon={<EditOutlined />} onClick={() => setEditOverride(true)}>
              Chỉnh sửa
            </Button>
          </CanAccess>
        ) : null
      }
      footer={
        isEditing ? (
          <div className="flex items-center justify-end gap-2">
            <Button onClick={mode === 'create' ? handleClose : handleCancelEdit}>Hủy</Button>
            <Button
              type="primary"
              loading={isSubmitting}
              onClick={handleSubmit(handleFormSubmit)}
              className="bg-amber-600 hover:bg-amber-700"
            >
              {mode === 'create' ? 'Tạo cửa hàng' : 'Lưu thay đổi'}
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <div>
              {mode === 'detail' && detailData && (
                <CanAccess permission={PERMISSIONS.STORE_DELETE}>
                  <Button
                    danger
                    icon={<DeleteOutlined />}
                    loading={deleteMutation.isPending}
                    onClick={handleDelete}
                  >
                    Xóa
                  </Button>
                </CanAccess>
              )}
            </div>
            <Button onClick={handleClose}>Đóng</Button>
          </div>
        )
      }
    >
      {mode === 'detail' && isDetailLoading ? (
        <div className="py-20 text-center">
          <Spin size="large" description="Đang tải thông tin cửa hàng..." />
        </div>
      ) : isEditing ? (
        <Form layout="vertical" className="space-y-2">
          <Form.Item
            label="Tên cửa hàng"
            required
            validateStatus={errors.name ? 'error' : ''}
            help={errors.name?.message}
          >
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <Input {...field} placeholder="VD: Bakery Quận 1" maxLength={200} />
              )}
            />
          </Form.Item>

          <Form.Item
            label="Địa chỉ"
            required
            validateStatus={errors.address ? 'error' : ''}
            help={errors.address?.message}
          >
            <Controller
              name="address"
              control={control}
              render={({ field }) => (
                <Input.TextArea
                  {...field}
                  rows={2}
                  maxLength={500}
                  placeholder="VD: 12 Nguyễn Huệ, Phường Bến Nghé"
                />
              )}
            />
          </Form.Item>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item
              label="Tỉnh / Thành phố"
              required
              validateStatus={errors.provinceId ? 'error' : ''}
              help={errors.provinceId?.message}
            >
              <Controller
                name="provinceId"
                control={control}
                render={({ field }) => (
                  <Select
                    showSearch
                    allowClear
                    loading={isProvincesLoading}
                    placeholder="Tìm và chọn Tỉnh/Thành phố"
                    value={field.value}
                    options={provinceOptions}
                    filterOption={(input, option) =>
                      (option?.searchText ?? '').includes(normalizeText(input))
                    }
                    onChange={(val) => {
                      field.onChange(val);
                      setValue('wardId', undefined as unknown as number, {
                        shouldValidate: false,
                      });
                    }}
                  />
                )}
              />
            </Form.Item>

            <Form.Item
              label="Phường / Xã"
              required
              validateStatus={errors.wardId ? 'error' : ''}
              help={errors.wardId?.message}
            >
              <Controller
                name="wardId"
                control={control}
                render={({ field }) => (
                  <Select
                    showSearch
                    allowClear
                    disabled={!watchedProvinceId}
                    loading={isWardsLoading}
                    placeholder={
                      watchedProvinceId
                        ? 'Tìm và chọn Phường/Xã'
                        : 'Chọn Tỉnh/TP trước'
                    }
                    value={field.value}
                    options={wardOptions}
                    filterOption={(input, option) =>
                      (option?.searchText ?? '').includes(normalizeText(input))
                    }
                    onChange={(val) => field.onChange(val)}
                  />
                )}
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item
              label="Vĩ độ (Latitude)"
              validateStatus={errors.latitude ? 'error' : ''}
              help={errors.latitude?.message}
            >
              <Controller
                name="latitude"
                control={control}
                render={({ field }) => (
                  <InputNumber
                    {...field}
                    value={field.value ?? null}
                    min={-90}
                    max={90}
                    step={0.0001}
                    className="w-full!"
                    placeholder="VD: 10.7758 (không bắt buộc)"
                    onChange={(val) => field.onChange(val ?? null)}
                  />
                )}
              />
            </Form.Item>

            <Form.Item
              label="Kinh độ (Longitude)"
              validateStatus={errors.longitude ? 'error' : ''}
              help={errors.longitude?.message}
            >
              <Controller
                name="longitude"
                control={control}
                render={({ field }) => (
                  <InputNumber
                    {...field}
                    value={field.value ?? null}
                    min={-180}
                    max={180}
                    step={0.0001}
                    className="w-full!"
                    placeholder="VD: 106.7019 (không bắt buộc)"
                    onChange={(val) => field.onChange(val ?? null)}
                  />
                )}
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item
              label="Số điện thoại"
              validateStatus={errors.phone ? 'error' : ''}
              help={errors.phone?.message}
            >
              <Controller
                name="phone"
                control={control}
                render={({ field }) => <Input {...field} placeholder="VD: 02812345678" />}
              />
            </Form.Item>

            <Form.Item
              label="Email"
              validateStatus={errors.email ? 'error' : ''}
              help={errors.email?.message}
            >
              <Controller
                name="email"
                control={control}
                render={({ field }) => <Input {...field} placeholder="VD: q1@example.com" />}
              />
            </Form.Item>
          </div>

          <Form.Item
            label="Giờ mở cửa"
            validateStatus={errors.openingHours ? 'error' : ''}
            help={errors.openingHours?.message}
          >
            <Controller
              name="openingHours"
              control={control}
              render={({ field }) => (
                <Input {...field} placeholder="VD: 08:00-21:00 hàng ngày" />
              )}
            />
          </Form.Item>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <Form.Item
              label="Thứ tự hiển thị"
              required
              validateStatus={errors.sortOrder ? 'error' : ''}
              help={errors.sortOrder?.message}
            >
              <Controller
                name="sortOrder"
                control={control}
                render={({ field }) => (
                  <InputNumber
                    {...field}
                    min={0}
                    precision={0}
                    className="w-full!"
                    onChange={(val) => field.onChange(val ?? 0)}
                  />
                )}
              />
            </Form.Item>

            <Form.Item label="Trạng thái hoạt động">
              <Controller
                name="isActive"
                control={control}
                render={({ field }) => (
                  <div className="flex items-center gap-2">
                    <Switch checked={field.value} onChange={field.onChange} />
                    <span className="text-xs text-stone-600">
                      {field.value ? 'Đang hoạt động' : 'Ngừng hoạt động'}
                    </span>
                  </div>
                )}
              />
            </Form.Item>
          </div>
        </Form>
      ) : detailData ? (
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-stone-200">
              <InfoCircleOutlined className="text-amber-700" />
              <span className="font-bold text-stone-800 text-sm">Thông tin chung</span>
            </div>
            <Descriptions column={{ xs: 1, sm: 2 }} size="small">
              <Descriptions.Item label="Tên cửa hàng" span={2}>
                <span className="font-bold text-stone-900">{detailData.name}</span>
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <Tag color={detailData.isActive ? 'green' : 'default'}>
                  {detailData.isActive ? 'Đang hoạt động' : 'Ngừng hoạt động'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Thứ tự hiển thị">{detailData.sortOrder}</Descriptions.Item>
              <Descriptions.Item label="Số điện thoại">
                <span className="font-mono">{detailData.phone || '—'}</span>
              </Descriptions.Item>
              <Descriptions.Item label="Email">{detailData.email || '—'}</Descriptions.Item>
              <Descriptions.Item label="Giờ mở cửa" span={2}>
                {detailData.openingHours || '—'}
              </Descriptions.Item>
            </Descriptions>
          </div>

          <div>
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-stone-200">
              <EnvironmentOutlined className="text-amber-700" />
              <span className="font-bold text-stone-800 text-sm">Địa chỉ</span>
            </div>
            <Descriptions column={{ xs: 1, sm: 2 }} size="small">
              <Descriptions.Item label="Địa chỉ" span={2}>
                {detailData.address}
              </Descriptions.Item>
              <Descriptions.Item label="Tỉnh / Thành phố">{provinceName}</Descriptions.Item>
              <Descriptions.Item label="Phường / Xã">{wardName}</Descriptions.Item>
            </Descriptions>
          </div>

          <div>
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-stone-200">
              <HistoryOutlined className="text-amber-700" />
              <span className="font-bold text-stone-800 text-sm">Thời gian</span>
            </div>
            <Descriptions column={{ xs: 1, sm: 2 }} size="small">
              <Descriptions.Item label="Ngày tạo">
                {formatTime(detailData.createdAt, DATE_TIME_FORMATS.DATETIME)}
              </Descriptions.Item>
              <Descriptions.Item label="Cập nhật lần cuối">
                {detailData.lastModifiedAt
                  ? formatTime(detailData.lastModifiedAt, DATE_TIME_FORMATS.DATETIME)
                  : '—'}
              </Descriptions.Item>
            </Descriptions>
          </div>
        </div>
      ) : null}
    </Drawer>
  );
};

export default StoreDrawer;
