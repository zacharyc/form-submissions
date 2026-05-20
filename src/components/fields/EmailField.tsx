import type { EmailField as EmailFieldType } from '@/lib/schema';
import { BaseFieldProps } from './FieldProps';

interface EmailFieldProps extends BaseFieldProps {
  field: EmailFieldType;
}

export default function EmailField({ field, value, onChange, error }: EmailFieldProps) {
  return (
    <div className="field-group">
      {field.label && (
        <label htmlFor={field.name}>
          {field.label}
          {field.required && <span className="required">*</span>}
        </label>
      )}
      <input
        type="email"
        id={field.name}
        name={field.name}
        value={value || ''}
        onChange={(e) => onChange(field.name, e.target.value)}
        placeholder={field.placeholder}
        required={field.required}
      />
      {error && <span className="error">{error}</span>}
    </div>
  );
}
