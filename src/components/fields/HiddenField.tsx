import type { HiddenField as HiddenFieldType } from '@/lib/schema';
import { BaseFieldProps } from './FieldProps';

interface HiddenFieldProps extends BaseFieldProps {
  field: HiddenFieldType;
}

export default function HiddenField({ field }: HiddenFieldProps) {
  return <input type="hidden" name={field.name} value={field.value} />;
}
