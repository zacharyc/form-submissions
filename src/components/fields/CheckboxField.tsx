import type { CheckboxField as CheckboxFieldType } from '@/lib/schema';
import { BaseFieldProps } from './FieldProps';

interface CheckboxFieldProps extends BaseFieldProps {
  field: CheckboxFieldType;
}

export default function CheckboxField({ field, value, onChange, error }: CheckboxFieldProps) {
  const checkedValues = Array.isArray(value) ? value : [];

  const handleChange = (optionValue: string, checked: boolean) => {
    const newValues = checked
      ? [...checkedValues, optionValue]
      : checkedValues.filter((v) => v !== optionValue);
    onChange(field.name, newValues);
  };

  return (
    <div className="field-group">
      {field.label && (
        <label>
          {field.label}
          {field.required && <span className="required">*</span>}
        </label>
      )}
      <div className="checkbox-group">
        {field.options.map((option) => (
          <div key={option.value} className="checkbox-option">
            <input
              type="checkbox"
              id={`${field.name}-${option.value}`}
              name={field.name}
              value={option.value}
              checked={checkedValues.includes(option.value)}
              onChange={(e) => handleChange(option.value, e.target.checked)}
            />
            <label htmlFor={`${field.name}-${option.value}`}>{option.label}</label>
          </div>
        ))}
      </div>
      {error && <span className="error">{error}</span>}
    </div>
  );
}
