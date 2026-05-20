import type { DateField as DateFieldType } from '@/lib/schema';
import { BaseFieldProps } from './FieldProps';

interface DateFieldProps extends BaseFieldProps {
  field: DateFieldType;
}

export default function DateField({ field, value, onChange, error }: DateFieldProps) {
  const getMinDate = () => {
    if (field.min === 'today') {
      return new Date().toISOString().split('T')[0];
    }
    return field.min;
  };

  return (
    <div className="field-group">
      {field.label && (
        <label htmlFor={field.name}>
          {field.label}
          {field.required && <span className="required">*</span>}
        </label>
      )}
      <input
        type="date"
        id={field.name}
        name={field.name}
        value={value || ''}
        onChange={(e) => onChange(field.name, e.target.value)}
        required={field.required}
        min={getMinDate()}
        max={field.max}
      />
      {error && <span className="error">{error}</span>}
    </div>
  );
}
