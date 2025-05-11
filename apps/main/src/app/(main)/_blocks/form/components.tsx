'use client';

import { Shell } from '@/components/ui/shell';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from '@llml/ui/components/toast';
import { Button } from '@llml/ui/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@llml/ui/components/ui/form';
import { Input } from '@llml/ui/components/ui/input';
import { ClipboardType } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const FormSchema = z.object({
  username: z.string().min(2, {
    message: 'Username must be at least 2 characters.',
  }),
});

export function NextForm() {
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      username: '',
    },
  });

  function onSubmit(_data: z.infer<typeof FormSchema>) {
    toast({
      status: 'success',
      title: 'Form submitted successfully',
    });
  }

  return (
    <Shell
      header={{
        icon: <ClipboardType className="size-3.5" />,
        title: 'Form',
      }}
    >
      <div className="h-fit p-4 sm:p-8 ">
        <div
          className="mx-auto flex w-full flex-col justify-center space-y-4"
          style={{ scale: 0.9 }}
        >
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="w-full space-y-4"
            >
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input placeholder="shadcn" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full">
                Submit
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </Shell>
  );
}
