import { GetStaticProps, GetStaticPaths } from 'next';
import Head from 'next/head';
import { promises as fs } from 'fs';
import path from 'path';
import YAML from 'yaml';
import { validateFormConfig } from '@/lib/validation';
import type { FormConfig } from '@/lib/schema';
import FormRenderer from '@/components/FormRenderer';
import FormWrapper from '@/components/FormWrapper';

interface FormPageProps {
  config: FormConfig;
}

export default function FormPage({ config }: FormPageProps) {
  return (
    <>
      <Head>
        <title>{config.title}</title>
        <meta name="description" content={config.description || config.title} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <FormWrapper styles={config.styles}>
        <FormRenderer config={config} />
      </FormWrapper>
    </>
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  const formsDirectory = path.join(process.cwd(), 'forms');

  try {
    const filenames = await fs.readdir(formsDirectory);
    const paths = filenames
      .filter((filename) => filename.endsWith('.yaml') || filename.endsWith('.yml'))
      .map((filename) => ({
        params: {
          formId: filename.replace(/\.(yaml|yml)$/, ''),
        },
      }));

    return {
      paths,
      fallback: false,
    };
  } catch (error) {
    // forms directory doesn't exist yet
    return {
      paths: [],
      fallback: false,
    };
  }
};

export const getStaticProps: GetStaticProps<FormPageProps> = async ({ params }) => {
  const formId = params?.formId as string;
  const formsDirectory = path.join(process.cwd(), 'forms');

  try {
    // Try .yaml first, then .yml
    let filePath = path.join(formsDirectory, `${formId}.yaml`);
    let fileExists = true;

    try {
      await fs.access(filePath);
    } catch {
      filePath = path.join(formsDirectory, `${formId}.yml`);
      try {
        await fs.access(filePath);
      } catch {
        fileExists = false;
      }
    }

    if (!fileExists) {
      return {
        notFound: true,
      };
    }

    const fileContents = await fs.readFile(filePath, 'utf8');
    const yamlData = YAML.parse(fileContents);

    // Validate the form config
    const config = validateFormConfig(yamlData);

    return {
      props: {
        config,
      },
    };
  } catch (error) {
    console.error('Error loading form:', error);
    return {
      notFound: true,
    };
  }
};
