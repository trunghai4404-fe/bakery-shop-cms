import { Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { DATE_TIME_FORMATS, formatCurrency, formatTime } from '@/lib/helper';
import { FulfillmentTypeTag } from '../components/FulfillmentTypeTag';
import { OrderStatusTag } from '../components/OrderStatusTag';
import { PaymentStatusTag } from '../components/PaymentStatusTag';
import type { OrderDto } from '../type';

export const getOrderColumns = (): ColumnsType<OrderDto> => [
  {
    title: 'Mã đơn hàng',
    dataIndex: 'orderCode',
    key: 'orderCode',
    width: 150,
    render: (orderCode: string) => (
      <span className="font-mono font-bold text-stone-900 text-xs sm:text-sm">
        {orderCode}
      </span>
    ),
  },
  {
    title: 'Sản phẩm',
    dataIndex: 'items',
    key: 'items',
    width: 170,
    render: (items: OrderDto['items']) => {
      const productNames = (items || []).map((item) => item.productName).filter(Boolean).join(', ');
      if (!productNames) {
        return <span className="text-stone-400 text-sm">—</span>;
      }
      return (
        <Tooltip title={productNames}>
          <span className="text-sm text-stone-800 font-medium line-clamp-2">
            {productNames}
          </span>
        </Tooltip>
      );
    },
  },
  {
    title: 'Tên khách hàng',
    dataIndex: ['customerInfo', 'name'],
    key: 'customerName',
    width: 150,
    render: (name: string) => (
      <span className="font-semibold text-stone-800 text-sm">
        {name || '—'}
      </span>
    ),
  },
  {
    title: 'Cửa hàng',
    dataIndex: ['store', 'name'],
    key: 'storeName',
    width: 160,
    render: (storeName?: string) => (
      <span className="text-xs font-medium text-stone-700">
        {storeName || '—'}
      </span>
    ),
  },
  {
    title: 'Thời gian đặt',
    dataIndex: 'createdAt',
    key: 'createdAt',
    width: 155,
    render: (createdAt: string) => (
      <span className="text-xs text-stone-600">
        {formatTime(createdAt, DATE_TIME_FORMATS.DATETIME)}
      </span>
    ),
  },
  {
    title: 'Hình thức',
    dataIndex: 'fulfillmentType',
    key: 'fulfillmentType',
    width: 130,
    render: (fulfillmentType: OrderDto['fulfillmentType']) => (
      <FulfillmentTypeTag fulfillmentType={fulfillmentType} />
    ),
  },
  {
    title: 'Tổng tiền',
    dataIndex: 'totalAmount',
    key: 'totalAmount',
    width: 140,
    align: 'right',
    render: (totalAmount: number) => (
      <span className="font-bold text-amber-700">{formatCurrency(totalAmount)}</span>
    ),
  },
  {
    title: 'Thanh toán',
    dataIndex: 'paymentStatus',
    key: 'paymentStatus',
    width: 150,
    align: 'center',
    render: (paymentStatus: OrderDto['paymentStatus']) => (
      <PaymentStatusTag status={paymentStatus} />
    ),
  },
  {
    title: 'Trạng thái',
    dataIndex: 'status',
    key: 'status',
    width: 145,
    fixed: 'right',
    align: 'center',
    render: (status: OrderDto['status']) => <OrderStatusTag status={status} />,
  },
];
