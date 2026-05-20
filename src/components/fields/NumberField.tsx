import type { NumberField as NumberFieldType } from '@/lib/schema';
import { BaseFieldProps } from './FieldProps';

interface NumberFieldProps extends BaseFieldProps {
  field: NumberFieldType;
}

export default function NumberField({ field, value, onChange, error }: NumberFieldProps) {
  return (
    <div className="field-group">
      {field.label && (
        <label htmlFor={field.name}>
          {field.label}
          {field.required && <span className="required">*</span>}
        </label>
      )}
      <input
        type="number"
        id={field.name}
        name={field.name}
        value={value ?? ''}
        onChange={(e) => onChange(field.name, e.target.valueAsNumber)}
        placeholder={field.placeholder}
        required={field.required}
        min={field.min}
        max={field.max}
        step={field.step}
      />
      {error && <span className="error">{error}</span>}
    </div>
  );
}
