import type { TextField as TextFieldType } from '@/lib/schema';
import { BaseFieldProps } from './FieldProps';

interface TextFieldProps extends BaseFieldProps {
  field: TextFieldType;
}

export default function TextField({ field, value, onChange, error }: TextFieldProps) {
  return (
    <div className="field-group">
      {field.label && (
        <label htmlFor={field.name}>
          {field.label}
          {field.required && <span className="required">*</span>}
        </label>
      )}
      <input
        type="text"
        id={field.name}
        name={field.name}
        value={value || ''}
        onChange={(e) => onChange(field.name, e.target.value)}
        placeholder={field.placeholder}
        required={field.required}
        minLength={field.minLength}
        maxLength={field.maxLength}
        pattern={field.pattern}
      />
      {error && <span className="error">{error}</span>}
    </div>
  );
}
