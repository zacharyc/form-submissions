import type { SelectField as SelectFieldType } from '@/lib/schema';
import { BaseFieldProps } from './FieldProps';

interface SelectFieldProps extends BaseFieldProps {
  field: SelectFieldType;
}

export default function SelectField({ field, value, onChange, error }: SelectFieldProps) {
  return (
    <div className="field-group">
      {field.label && (
        <label htmlFor={field.name}>
          {field.label}
          {field.required && <span className="required">*</span>}
        </label>
      )}
      <select
        id={field.name}
        name={field.name}
        value={value || ''}
        onChange={(e) => onChange(field.name, e.target.value)}
        required={field.required}
      >
        <option value="">Select an option...</option>
        {field.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <span className="error">{error}</span>}
    </div>
  );
}
