import { errorMessage, fieldErrors, type HttpError } from '@/api/api-response-status';
import type { FormikHelpers } from 'formik';
import { useState } from 'react';

/** Envio de um formulário: o erro geral fica em message e os erros por campo nos próprios campos. */
export default function useSubmit<V extends object>(action: (values: V) => Promise<HttpError | null>) {
  const [message, setMessage] = useState('');
  const onSubmit = async (values: V, helpers: Pick<FormikHelpers<V>, 'setErrors'> & { setFieldTouched: (field: string, touched?: boolean, validate?: boolean) => unknown }) => {
    setMessage('');
    const error = await action(values);
    if (!error) return;
    const fields = fieldErrors(error);
    const known = Object.keys(fields).filter((k) => k in values);
    if (known.length) {
      for (const k of known) void helpers.setFieldTouched(k, true, false);
      helpers.setErrors(fields as never);
    }
    setMessage(known.length === Object.keys(fields).length && known.length ? 'Verifique os campos assinalados.' : errorMessage(error));
  };
  return { message, onSubmit };
}
