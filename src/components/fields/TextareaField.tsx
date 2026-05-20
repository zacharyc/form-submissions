import type { TextareaField as TextareaFieldType } from '@/lib/schema';
import { BaseFieldProps } from './FieldProps';

interface TextareaFieldProps extends BaseFieldProps {
  field: TextareaFieldType;
}

export default function TextareaField({ field, value, onChange, error }: TextareaFieldProps) {
  return (
    <div className="field-group">
      {field.label && (
        <label htmlFor={field.name}>
          {field.label}
          {field.required && <span className="required">*</span>}
        </label>
      )}
      <textarea
        id={field.name}
        name={field.name}
        value={value || ''}
        onChange={(e) => onChange(field.name, e.target.value)}
        placeholder={field.placeholder}
        required={field.required}
        minLength={field.minLength}
        maxLength={field.maxLength}
        rows={field.rows || 4}
      />
      {error && <span className="error">{error}</span>}
    </div>
  );
}
