import { useState, FormEvent } from 'react';
import type { FormConfig, FormSubmission } from '@/lib/schema';
import { buildSubmissionSchema } from '@/lib/validation';
import { getFieldComponent } from './fields';

interface FormRendererProps {
  config: FormConfig;
}

export default function FormRenderer({ config }: FormRendererProps) {
  const [formData, setFormData] = useState<FormSubmission>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  // Honeypot field
  const [honeypot, setHoneypot] = useState('');

  const handleFieldChange = (name: string, value: any) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});
    setSubmitStatus('idle');

    // Check honeypot
    if (honeypot) {
      // Bot detected - fake success
      setSubmitStatus('success');
      setSubmitMessage(config.success.message);
      setIsSubmitting(false);
      return;
    }

    try {
      // Clean up form data (remove empty strings for optional fields)
      const cleanedData = Object.entries(formData).reduce((acc, [key, value]) => {
        // Convert empty strings to null for database
        if (value === '' || value === undefined) {
          return acc;
        }
        // Keep arrays even if empty (for checkboxes)
        if (Array.isArray(value) && value.length === 0) {
          return acc;
        }
        acc[key] = value;
        return acc;
      }, {} as FormSubmission);

      // Validate form data
      const validationSchema = buildSubmissionSchema(config.fields);
      const validatedData = validationSchema.parse(cleanedData);

      // Submit to API
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          formId: config.id,
          table: config.table,
          data: validatedData,
          notifications: config.notifications,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Submission failed');
      }

      // Success
      setSubmitStatus('success');
      setSubmitMessage(config.success.message);
      setFormData({});

      // Redirect if configured
      if (config.success.redirect) {
        setTimeout(() => {
          window.location.href = config.success.redirect!;
        }, 2000);
      }
    } catch (error: any) {
      if (error.errors) {
        // Zod validation errors
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach((err: any) => {
          const field = err.path[0];
          fieldErrors[field] = err.message;
        });
        setErrors(fieldErrors);
      } else {
        // API or network error
        setSubmitStatus('error');
        setSubmitMessage(error.message || 'Something went wrong. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitStatus === 'success') {
    return (
      <div className="form-builder">
        <div className="success-message">{submitMessage}</div>
      </div>
    );
  }

  return (
    <div className="form-builder">
      <h1>{config.title}</h1>
      {config.description && <p style={{ marginBottom: '1.5rem' }}>{config.description}</p>}

      <form onSubmit={handleSubmit}>
        {/* Honeypot field - hidden from users */}
        <div className="honeypot" aria-hidden="true">
          <input
            type="text"
            name="website"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        {/* Render all form fields */}
        {config.fields.map((field) => {
          const FieldComponent = getFieldComponent(field.type) as any;
          return (
            <FieldComponent
              key={field.name}
              field={field}
              value={formData[field.name]}
              onChange={handleFieldChange}
              error={errors[field.name]}
            />
          );
        })}

        {submitStatus === 'error' && (
          <div className="error-message">{submitMessage}</div>
        )}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Submitting...' : 'Submit'}
        </button>
      </form>
    </div>
  );
}
