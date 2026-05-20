// Shared props for all field components

export interface BaseFieldProps {
  name: string;
  label?: string;
  required?: boolean;
  error?: string;
  value: any;
  onChange: (name: string, value: any) => void;
}
