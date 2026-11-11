import { Tag, type TagProps } from 'antd';
import { BANNER_STATUS_TAG_MAP, BANNER_ACTION_TYPE_TAG_MAP } from '../constant';

export interface BannerStatusTagProps extends Omit<TagProps, 'color'> {
  statusValue?: number | null;
  fallbackText?: string | null;
}

export const BannerStatusTag = ({
  statusValue,
  fallbackText,
  className = 'm-0',
  ...rest
}: BannerStatusTagProps) => {
  const config =
    statusValue !== undefined && statusValue !== null
      ? BANNER_STATUS_TAG_MAP[statusValue]
      : undefined;

  const color = config?.color || 'default';
  const label = config?.label || fallbackText || 'Không xác định';

  return (
    <Tag color={color} className={className} {...rest}>
      {label}
    </Tag>
  );
};

export interface BannerActionTagProps extends Omit<TagProps, 'color'> {
  actionTypeValue?: number | null;
  fallbackText?: string | null;
}

export const BannerActionTag = ({
  actionTypeValue,
  fallbackText,
  className = 'm-0',
  ...rest
}: BannerActionTagProps) => {
  const config =
    actionTypeValue !== undefined && actionTypeValue !== null
      ? BANNER_ACTION_TYPE_TAG_MAP[actionTypeValue]
      : undefined;

  const color = config?.color || 'default';
  const label = config?.label || fallbackText || 'Không xác định';

  return (
    <Tag color={color} className={className} {...rest}>
      {label}
    </Tag>
  );
};

export const RenderTag = BannerStatusTag;
