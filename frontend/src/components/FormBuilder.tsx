import { useForm } from 'react-hook-form';
import type { Path } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';

export interface FormFieldOption {
  label: string;
  value: string;
}

export interface FormFieldDescriptor<T> {
  name: Path<T>;
  label: string;
  type: 'text' | 'email' | 'password' | 'number' | 'select' | 'textarea' | 'checkbox';
  placeholder?: string;
  options?: FormFieldOption[];
  rows?: number;
}

interface FormBuilderProps<T extends Record<string, any>> {
  schema: z.ZodType<T>;
  fields: FormFieldDescriptor<T>[];
  onSubmit: (data: T) => Promise<void> | void;
  defaultValues?: Partial<T>;
  submitText?: string;
  isLoading?: boolean;
}

export function FormBuilder<T extends Record<string, any>>({
  schema,
  fields,
  onSubmit,
  defaultValues,
  submitText = 'Submit',
  isLoading = false,
}: FormBuilderProps<T>) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<T>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues as any,
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {fields.map((field) => {
        const error = errors[field.name];
        const errorMessage = error?.message as string | undefined;

        return (
          <div key={String(field.name)} className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">
              {field.label}
            </label>

            {field.type === 'textarea' ? (
              <textarea
                placeholder={field.placeholder}
                rows={field.rows || 3}
                {...register(field.name)}
                className={`w-full bg-[#18181b] border ${
                  errorMessage ? 'border-red-500' : 'border-[#27272a]'
                } rounded-xl py-2.5 px-4 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-1 ${
                  errorMessage ? 'focus:ring-red-500' : 'focus:ring-violet-500'
                } transition`}
              />
            ) : field.type === 'select' ? (
              <select
                {...register(field.name)}
                className={`w-full bg-[#18181b] border ${
                  errorMessage ? 'border-red-500' : 'border-[#27272a]'
                } rounded-xl py-2.5 px-4 text-sm text-white focus:outline-none focus:ring-1 ${
                  errorMessage ? 'focus:ring-red-500' : 'focus:ring-violet-500'
                } transition`}
              >
                <option value="">Select option...</option>
                {field.options?.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            ) : field.type === 'checkbox' ? (
              <div className="flex items-center space-x-3 pt-1">
                <input
                  type="checkbox"
                  id={String(field.name)}
                  {...register(field.name)}
                  className="w-4.5 h-4.5 text-violet-600 bg-[#18181b] border-[#27272a] rounded focus:ring-violet-500 focus:ring-opacity-25"
                />
                <label htmlFor={String(field.name)} className="text-sm text-zinc-400">
                  {field.placeholder || `Enable ${field.label}`}
                </label>
              </div>
            ) : (
              <input
                type={field.type}
                placeholder={field.placeholder}
                {...register(field.name)}
                className={`w-full bg-[#18181b] border ${
                  errorMessage ? 'border-red-500' : 'border-[#27272a]'
                } rounded-xl py-2.5 px-4 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-1 ${
                  errorMessage ? 'focus:ring-red-500' : 'focus:ring-violet-500'
                } transition`}
              />
            )}

            {errorMessage && (
              <p className="text-xs text-red-500 font-medium pl-1">{errorMessage}</p>
            )}
          </div>
        );
      })}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 active:scale-[0.98] disabled:active:scale-100 disabled:opacity-60 text-white font-semibold py-3 rounded-xl shadow-lg transition cursor-pointer"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Processing...</span>
          </>
        ) : (
          <span>{submitText}</span>
        )}
      </button>
    </form>
  );
}
