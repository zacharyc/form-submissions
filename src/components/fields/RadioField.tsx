import type { RadioField as RadioFieldType } from '@/lib/schema';
import { BaseFieldProps } from './FieldProps';

interface RadioFieldProps extends BaseFieldProps {
  field: RadioFieldType;
}

export default function RadioField({ field, value, onChange, error }: RadioFieldProps) {
  return (
    <div className="field-group">
      {field.label && (
        <label>
          {field.label}
          {field.required && <span className="required">*</span>}
        </label>
      )}
      <div className="radio-group">
        {field.options.map((option) => (
          <div key={option.value} className="radio-option">
            <input
              type="radio"
              id={`${field.name}-${option.value}`}
              name={field.name}
              value={option.value}
              checked={value === option.value}
              onChange={(e) => onChange(field.name, e.target.value)}
              required={field.required}
            />
            <label htmlFor={`${field.name}-${option.value}`}>{option.label}</label>
          </div>
        ))}
      </div>
      {error && <span className="error">{error}</span>}
    </div>
  );
}
