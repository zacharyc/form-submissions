import { z } from 'zod';
import type { Field, FormConfig } from './schema';

// Zod schema for field options
const fieldOptionSchema = z.object({
  value: z.string(),
  label: z.string(),
});

// Base field schema
const baseFieldSchema = z.object({
  name: z.string(),
  label: z.string().optional(),
  required: z.boolean().optional(),
  placeholder: z.string().optional(),
});

// Specific field type schemas
const textFieldSchema = baseFieldSchema.extend({
  type: z.literal('text'),
  minLength: z.number().optional(),
  maxLength: z.number().optional(),
  pattern: z.string().optional(),
});

const emailFieldSchema = baseFieldSchema.extend({
  type: z.literal('email'),
});

const textareaFieldSchema = baseFieldSchema.extend({
  type: z.literal('textarea'),
  minLength: z.number().optional(),
  maxLength: z.number().optional(),
  rows: z.number().optional(),
});

const selectFieldSchema = baseFieldSchema.extend({
  type: z.literal('select'),
  options: z.array(fieldOptionSchema),
});

const checkboxFieldSchema = baseFieldSchema.extend({
  type: z.literal('checkbox'),
  options: z.array(fieldOptionSchema),
  minSelected: z.number().optional(),
  maxSelected: z.number().optional(),
});

const radioFieldSchema = baseFieldSchema.extend({
  type: z.literal('radio'),
  options: z.array(fieldOptionSchema),
});

const dateFieldSchema = baseFieldSchema.extend({
  type: z.literal('date'),
  min: z.union([z.string(), z.literal('today')]).optional(),
  max: z.string().optional(),
});

const numberFieldSchema = baseFieldSchema.extend({
  type: z.literal('number'),
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().optional(),
});

const hiddenFieldSchema = baseFieldSchema.extend({
  type: z.literal('hidden'),
  value: z.string(),
});

// Union of all field types
const fieldSchema = z.discriminatedUnion('type', [
  textFieldSchema,
  emailFieldSchema,
  textareaFieldSchema,
  selectFieldSchema,
  checkboxFieldSchema,
  radioFieldSchema,
  dateFieldSchema,
  numberFieldSchema,
  hiddenFieldSchema,
]);

// Form styles schema
const formStylesSchema = z.object({
  theme: z.enum(['light', 'dark']).optional(),
  primaryColor: z.string().optional(),
  fontFamily: z.string().optional(),
  borderRadius: z.string().optional(),
  stylesheet: z.string().url().optional(),
}).optional();

// Success config schema
const successConfigSchema = z.object({
  message: z.string(),
  redirect: z.string().url().nullable().optional(),
});

// Notification config schema
const notificationConfigSchema = z.object({
  enabled: z.boolean(),
  to: z.string().email(),
  subject: z.string(),
  template: z.string().optional(),
}).optional();

// Complete form config schema
export const formConfigSchema = z.object({
  id: z.string(),
  title: z.string(),
  table: z.string(),
  description: z.string().optional(),
  styles: formStylesSchema,
  fields: z.array(fieldSchema),
  success: successConfigSchema,
  notifications: notificationConfigSchema,
});

// Validate form config
export function validateFormConfig(config: unknown): FormConfig {
  return formConfigSchema.parse(config);
}

// Build Zod schema dynamically from field definitions for submission validation
export function buildSubmissionSchema(fields: Field[]) {
  const shape: Record<string, z.ZodTypeAny> = {};

  fields.forEach((field) => {
    let fieldSchema: z.ZodTypeAny;

    switch (field.type) {
      case 'text':
      case 'email':
      case 'textarea':
        if (field.required) {
          fieldSchema = z.string();

          if (field.type === 'email') {
            fieldSchema = (fieldSchema as z.ZodString).email('Invalid email address');
          }
          if ('minLength' in field && field.minLength) {
            fieldSchema = (fieldSchema as z.ZodString).min(
              field.minLength,
              `Must be at least ${field.minLength} characters`
            );
          }
          if ('maxLength' in field && field.maxLength) {
            fieldSchema = (fieldSchema as z.ZodString).max(
              field.maxLength,
              `Must be at most ${field.maxLength} characters`
            );
          }
          if ('pattern' in field && field.pattern) {
            fieldSchema = (fieldSchema as z.ZodString).regex(
              new RegExp(field.pattern),
              'Invalid format'
            );
          }
        } else {
          // Optional field - will be removed if empty during cleaning
          fieldSchema = z.string();

          if (field.type === 'email') {
            fieldSchema = (fieldSchema as z.ZodString).email('Invalid email address');
          }
          if ('maxLength' in field && field.maxLength) {
            fieldSchema = (fieldSchema as z.ZodString).max(
              field.maxLength,
              `Must be at most ${field.maxLength} characters`
            );
          }
          if ('pattern' in field && field.pattern) {
            fieldSchema = (fieldSchema as z.ZodString).regex(
              new RegExp(field.pattern),
              'Invalid format'
            );
          }

          fieldSchema = fieldSchema.optional();
        }
        break;

      case 'select':
      case 'radio':
        const validValues = field.options.map((opt) => opt.value);
        fieldSchema = z.enum(validValues as [string, ...string[]]);

        // For optional select/radio, empty values removed during cleaning
        if (!field.required) {
          fieldSchema = fieldSchema.optional();
        }
        break;

      case 'checkbox':
        fieldSchema = z.array(z.string()).default([]);
        if (field.minSelected) {
          fieldSchema = (fieldSchema as z.ZodArray<z.ZodString>).min(
            field.minSelected,
            `Select at least ${field.minSelected} option(s)`
          );
        }
        if (field.maxSelected) {
          fieldSchema = (fieldSchema as z.ZodArray<z.ZodString>).max(
            field.maxSelected,
            `Select at most ${field.maxSelected} option(s)`
          );
        }
        break;

      case 'date':
        fieldSchema = z.string();
        // Date validation happens client-side via HTML5 input
        if (!field.required) {
          fieldSchema = fieldSchema.optional();
        }
        break;

      case 'number':
        fieldSchema = z.number();
        if (field.min !== undefined) {
          fieldSchema = (fieldSchema as z.ZodNumber).min(field.min);
        }
        if (field.max !== undefined) {
          fieldSchema = (fieldSchema as z.ZodNumber).max(field.max);
        }
        // For optional numbers, allow undefined
        if (!field.required) {
          fieldSchema = fieldSchema.optional();
        }
        break;

      case 'hidden':
        fieldSchema = z.string();
        break;

      default:
        fieldSchema = z.any();
    }

    shape[field.name] = fieldSchema;
  });

  return z.object(shape);
}
