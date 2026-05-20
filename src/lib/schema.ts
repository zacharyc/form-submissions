// TypeScript types for form schema

export type FieldType =
  | 'text'
  | 'email'
  | 'textarea'
  | 'select'
  | 'checkbox'
  | 'radio'
  | 'date'
  | 'number'
  | 'hidden';

export interface FieldOption {
  value: string;
  label: string;
}

export interface BaseField {
  name: string;
  type: FieldType;
  label?: string;
  required?: boolean;
  placeholder?: string;
}

export interface TextField extends BaseField {
  type: 'text';
  minLength?: number;
  maxLength?: number;
  pattern?: string;
}

export interface EmailField extends BaseField {
  type: 'email';
}

export interface TextareaField extends BaseField {
  type: 'textarea';
  minLength?: number;
  maxLength?: number;
  rows?: number;
}

export interface SelectField extends BaseField {
  type: 'select';
  options: FieldOption[];
}

export interface CheckboxField extends BaseField {
  type: 'checkbox';
  options: FieldOption[];
  minSelected?: number;
  maxSelected?: number;
}

export interface RadioField extends BaseField {
  type: 'radio';
  options: FieldOption[];
}

export interface DateField extends BaseField {
  type: 'date';
  min?: string | 'today';
  max?: string;
}

export interface NumberField extends BaseField {
  type: 'number';
  min?: number;
  max?: number;
  step?: number;
}

export interface HiddenField extends BaseField {
  type: 'hidden';
  value: string;
}

export type Field =
  | TextField
  | EmailField
  | TextareaField
  | SelectField
  | CheckboxField
  | RadioField
  | DateField
  | NumberField
  | HiddenField;

export interface FormStyles {
  theme?: 'light' | 'dark';
  primaryColor?: string;
  fontFamily?: string;
  borderRadius?: string;
  stylesheet?: string;
}

export interface SuccessConfig {
  message: string;
  redirect?: string | null;
}

export interface NotificationConfig {
  enabled: boolean;
  to: string;
  subject: string;
  template?: string;
}

export interface FormConfig {
  id: string;
  title: string;
  table: string;
  description?: string;
  styles?: FormStyles;
  fields: Field[];
  success: SuccessConfig;
  notifications?: NotificationConfig;
}

export interface FormSubmission {
  [key: string]: string | string[] | number | boolean | null;
}
