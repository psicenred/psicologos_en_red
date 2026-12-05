import { z } from 'zod';
import { formatPhoneWithCountryCode } from '@/lib/phone/format';
import { DEFAULT_PHONE_COUNTRY_DIAL } from '@/lib/phone/country-codes';
import {
  isBlockedEmailDomain,
  isLikelyHumanName,
} from '@/lib/security/registro-antispam';

/** Límite de columnas en Postgres (`usuarios.telefono`, etc.). */
export const USUARIO_TELEFONO_MAX = 20;
export const USUARIO_NOMBRE_MAX = 100;
export const USUARIO_EMAIL_MAX = 100;

export const loginSchema = z.object({
  email: z.string().email('Correo inválido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
});

export const registroSchema = z
  .object({
    nombre: z
      .string()
      .min(2, 'Nombre demasiado corto')
      .max(USUARIO_NOMBRE_MAX, `Máximo ${USUARIO_NOMBRE_MAX} caracteres`)
      .refine((v) => isLikelyHumanName(v), {
        message: 'Usa tu nombre real (nombre y apellido)',
      }),
    email: z
      .string()
      .email('Correo inválido')
      .max(USUARIO_EMAIL_MAX, 'Correo demasiado largo')
      .refine((v) => !isBlockedEmailDomain(v), {
        message: 'Este tipo de correo no está permitido',
      }),
    password: z.string().min(8, 'Mínimo 8 caracteres'),
    codigo_pais: z.string().min(2, 'Selecciona un código de país'),
    telefono_numero: z.string().optional(),
    acepto_terminos: z
      .boolean()
      .refine((v) => v === true, { message: 'Debes aceptar los términos' }),
    acepto_publicidad: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    const digits = (data.telefono_numero ?? '').replace(/\D/g, '');
    if (digits.length > 0 && digits.length < 7) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Número de teléfono inválido',
        path: ['telefono_numero'],
      });
    }
    if (digits.length > 0) {
      const formatted = formatPhoneWithCountryCode(
        data.codigo_pais || DEFAULT_PHONE_COUNTRY_DIAL,
        data.telefono_numero ?? '',
      );
      if (formatted.length > USUARIO_TELEFONO_MAX) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Teléfono demasiado largo (máx. ${USUARIO_TELEFONO_MAX} caracteres con código de país)`,
          path: ['telefono_numero'],
        });
      }
    }
  });

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'Mínimo 8 caracteres'),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    message: 'Las contraseñas no coinciden',
    path: ['confirm'],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email('Correo inválido'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegistroInput = z.infer<typeof registroSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
