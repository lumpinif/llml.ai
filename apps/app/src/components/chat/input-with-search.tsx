'use client';
import { AIInputWithSearch } from '@llml/ui/components/ai-input-with-search';

export default function InputWithSearch() {
  return (
    <div className="min-w-[350px] space-y-8">
      <div>
        <AIInputWithSearch
          onSubmit={(value, withSearch) => {
            console.log('Message:', value);
            console.log('Search enabled:', withSearch);
          }}
          onFileSelect={(file) => {
            console.log('Selected file:', file);
          }}
        />
      </div>
    </div>
  );
}
