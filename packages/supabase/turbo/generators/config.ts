// This file defines a Plop generator for creating Supabase type definitions.
// It prompts the user for necessary inputs and executes a shell command to generate the types.

import type { PlopTypes } from '@turbo/gen';

const customAction: PlopTypes.CustomActionFunction = async (answers) => {
  // Convert the answers object to a string
  return JSON.stringify(answers, null, 2); // Pretty print with 2 spaces
};

export default function generator(plop: PlopTypes.NodePlopAPI): void {
  plop.setGenerator('supabase-types', {
    description: 'Auto generate Supabase types',
    prompts: [
      {
        type: 'list',
        name: 'language',
        message:
          'Select the language for the types (TypeScript is recommended for better type safety):',
        choices: ['typescript'],
        default: 'typescript',
      },
      {
        type: 'input',
        name: 'projectRef',
        message:
          'Enter your Supabase project reference (PROJECT_REF). This is a unique identifier for your project: (you can find this in the URL of your supabase project or go to https://supabase.com/dashboard/project/_/settings/api )',
        validate: (input: string) => {
          if (!input) {
            return 'Project reference is required. Please provide a valid project reference.';
          }
          return true;
        },
      },
      {
        type: 'input',
        name: 'schema',
        message:
          "Enter the schema to import (default is 'public'). This specifies which database schema to generate types for:",
        default: 'public',
      },
      {
        type: 'input',
        name: 'outputPath',
        message:
          'Enter the output path for the types file. This is where the generated types will be saved:',
        default: 'src/types/test.ts',
      },
    ],
    actions: [customAction],
  });
}
