import { promises as fs } from 'fs';
import path from 'path';
import YAML from 'yaml';
import { validateFormConfig } from '../src/lib/validation';
import type { Field, FormConfig } from '../src/lib/schema';

async function migrateTables() {
  const formsDirectory = path.join(process.cwd(), 'forms');
  const migrationsDirectory = path.join(process.cwd(), 'supabase', 'migrations');

  try {
    // Ensure migrations directory exists
    await fs.mkdir(migrationsDirectory, { recursive: true });

    const filenames = await fs.readdir(formsDirectory);
    const yamlFiles = filenames.filter(
      (filename) => filename.endsWith('.yaml') || filename.endsWith('.yml')
    );

    if (yamlFiles.length === 0) {
      console.log('No form files found in /forms directory');
      return;
    }

    console.log('Creating database migrations from form definitions...\n');

    // Generate timestamp in format YYYYMMDDHHmmss (Supabase migration format)
    const timestamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '').split('.')[0];
    const migrationFile = path.join(migrationsDirectory, `${timestamp}_create_form_tables.sql`);

    let allSQL = '-- Auto-generated migration from form definitions\n';
    allSQL += `-- Generated at: ${new Date().toISOString()}\n\n`;

    for (const filename of yamlFiles) {
      const filePath = path.join(formsDirectory, filename);
      const fileContents = await fs.readFile(filePath, 'utf8');
      const yamlData = YAML.parse(fileContents);

      try {
        const config = validateFormConfig(yamlData);
        const sql = generateTableSQL(config);
        allSQL += `${sql}\n`;
        console.log(`✓ Added migration for: ${config.id} (${filename})`);
      } catch (error: any) {
        console.error(`✗ Error parsing ${filename}:`, error.message);
      }
    }

    await fs.writeFile(migrationFile, allSQL);
    console.log(`\n✓ Migration created: ${path.basename(migrationFile)}`);
    console.log('\nTo apply the migration:');
    console.log('  npm run supabase:reset\n');
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      console.error('Error: /forms directory not found');
      console.error('Create a /forms directory and add your YAML form definitions');
    } else {
      console.error('Error:', error.message);
    }
  }
}

function generateTableSQL(config: FormConfig): string {
  const tableName = config.table;
  const columns: string[] = [];

  // Always include standard columns
  columns.push('  id UUID PRIMARY KEY DEFAULT gen_random_uuid()');
  columns.push('  created_at TIMESTAMPTZ DEFAULT now()');

  // Add columns for each field
  config.fields.forEach((field) => {
    const columnDef = getColumnDefinition(field);
    if (columnDef) {
      columns.push(`  ${columnDef}`);
    }
  });

  // Add metadata column
  columns.push('  metadata JSONB');

  const createTable = `
-- Table for ${config.id} form
CREATE TABLE IF NOT EXISTS ${tableName} (
${columns.join(',\n')}
);

-- Enable Row Level Security
ALTER TABLE ${tableName} ENABLE ROW LEVEL SECURITY;

-- Drop existing policy if it exists
DROP POLICY IF EXISTS "Allow public inserts" ON ${tableName};

-- Allow anonymous inserts only (no reads, updates, or deletes)
CREATE POLICY "Allow public inserts" ON ${tableName}
  FOR INSERT TO anon WITH CHECK (true);

-- Create index on created_at for better query performance
CREATE INDEX IF NOT EXISTS ${tableName}_created_at_idx ON ${tableName}(created_at DESC);
`;

  return createTable;
}

function getColumnDefinition(field: Field): string | null {
  const notNull = field.required ? ' NOT NULL' : '';

  switch (field.type) {
    case 'text':
    case 'email':
    case 'textarea':
    case 'select':
    case 'radio':
      return `${field.name} TEXT${notNull}`;

    case 'checkbox':
      return `${field.name} TEXT[]${notNull}`;

    case 'date':
      return `${field.name} DATE${notNull}`;

    case 'number':
      return `${field.name} NUMERIC${notNull}`;

    case 'hidden':
      return `${field.name} TEXT`;

    default:
      return null;
  }
}

// Run the script
migrateTables().catch(console.error);
