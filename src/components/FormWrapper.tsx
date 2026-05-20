import { ReactNode } from 'react';
import type { FormStyles } from '@/lib/schema';
import Head from 'next/head';

interface FormWrapperProps {
  styles?: FormStyles;
  children: ReactNode;
}

export default function FormWrapper({ styles, children }: FormWrapperProps) {
  const cssVariables: Record<string, string> = {};

  if (styles?.primaryColor) {
    cssVariables['--fb-primary'] = styles.primaryColor;
  }
  if (styles?.fontFamily) {
    cssVariables['--fb-font'] = styles.fontFamily;
  }
  if (styles?.borderRadius) {
    cssVariables['--fb-radius'] = styles.borderRadius;
  }

  return (
    <>
      {styles?.stylesheet && (
        <Head>
          <link rel="stylesheet" href={styles.stylesheet} />
        </Head>
      )}
      <div style={cssVariables}>{children}</div>
    </>
  );
}
