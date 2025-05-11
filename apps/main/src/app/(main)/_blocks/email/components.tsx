'use client';

import { Spinner } from '@/components/icons/spinner';
import { Shell } from '@/components/ui/shell';
import { showErrorToast } from '@/lib/errors';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@llml/ui/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@llml/ui/components/ui/form';
import { Input } from '@llml/ui/components/ui/input';
import { Mail } from 'lucide-react';

import { toast } from '@llml/ui/components/toast';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { sendEmail } from './actions';

const FormSchema = z.object({
  email: z.string().email(),
});

export function EmailShell() {
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: '',
    },
  });

  async function onSubmit(formData: z.infer<typeof FormSchema>) {
    try {
      setIsLoading(true);

      const { error } = await sendEmail({
        email: formData.email,
      });

      if (error) throw new Error(error);

      toast({
        status: 'success',
        title: 'Email sent! Please check your inbox.',
      });
      form.reset();
    } catch (error) {
      showErrorToast(error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Shell
      header={{
        icon: <Mail className="size-3.5" />,
        title: 'Email',
      }}
    >
      <div className="h-fit p-4 sm:p-8 ">
        <div
          className="mx-auto flex w-full flex-col justify-center space-y-4 "
          // style={{ scale: 0.9 }}
        >
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="w-full space-y-3"
            >
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input placeholder="Email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full">
                {isLoading && <Spinner />}
                Send
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </Shell>
  );
}
