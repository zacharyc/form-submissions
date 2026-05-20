import TextField from './TextField';
import EmailField from './EmailField';
import TextareaField from './TextareaField';
import SelectField from './SelectField';
import CheckboxField from './CheckboxField';
import RadioField from './RadioField';
import DateField from './DateField';
import NumberField from './NumberField';
import HiddenField from './HiddenField';
import type { Field, FieldType } from '@/lib/schema';

// Field registry: maps field type to component
export const fieldRegistry = {
  text: TextField,
  email: EmailField,
  textarea: TextareaField,
  select: SelectField,
  checkbox: CheckboxField,
  radio: RadioField,
  date: DateField,
  number: NumberField,
  hidden: HiddenField,
} as const;

// Get the component for a field type
export function getFieldComponent(type: FieldType) {
  return fieldRegistry[type];
}

// Export all field components
export {
  TextField,
  EmailField,
  TextareaField,
  SelectField,
  CheckboxField,
  RadioField,
  DateField,
  NumberField,
  HiddenField,
};
