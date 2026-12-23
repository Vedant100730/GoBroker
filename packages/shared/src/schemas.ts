import { z } from 'zod';

export const mobileSchema = z
  .string()
  .regex(/^\d{10}$/, 'Enter a valid 10-digit mobile number');
export const emailSchema = z.email('Enter a valid email address');
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters');
export const otpSchema = z.string().regex(/^\d{6}$/, 'Enter the 6-digit OTP');

export const loginSchema = z.discriminatedUnion('method', [
  z.object({ method: z.literal('mobile'), mobile: mobileSchema }),
  z.object({
    method: z.literal('email'),
    email: emailSchema,
    password: passwordSchema,
  }),
]);

export const registrationSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name'),
  email: emailSchema,
  password: passwordSchema,
});
export const propertySearchSchema = z
  .object({
    location: z.string().trim().optional(),
    purpose: z.enum(['buy', 'rent']).optional(),
    type: z.enum(['apartment', 'house-villa', 'plot']).optional(),
    minPrice: z.number().nonnegative().optional(),
    maxPrice: z.number().nonnegative().optional(),
    bedrooms: z.number().int().positive().optional(),
    furnishing: z
      .enum(['unfurnished', 'semi-furnished', 'fully-furnished'])
      .optional(),
    minAreaSqFt: z.number().nonnegative().optional(),
    maxAreaSqFt: z.number().nonnegative().optional(),
    amenities: z.array(z.string()).optional(),
  })
  .refine(
    (value) =>
      value.minPrice === undefined ||
      value.maxPrice === undefined ||
      value.minPrice <= value.maxPrice,
    {
      path: ['maxPrice'],
      message: 'Maximum price must be at least the minimum price',
    },
  )
  .refine(
    (value) =>
      value.minAreaSqFt === undefined ||
      value.maxAreaSqFt === undefined ||
      value.minAreaSqFt <= value.maxAreaSqFt,
    {
      path: ['maxAreaSqFt'],
      message: 'Maximum area must be at least the minimum area',
    },
  );

export type LoginInput = z.infer<typeof loginSchema>;
export type RegistrationInput = z.infer<typeof registrationSchema>;
export type PropertySearchInput = z.infer<typeof propertySearchSchema>;

export const ownerListingSubmitSchema = z.object({
  purpose: z.enum(['buy', 'rent']),
  type: z.enum(['apartment', 'house-villa', 'plot']),
  title: z.string().trim().min(4, 'Enter a listing title'),
  city: z.string().trim().min(2, 'Enter a city'),
  locality: z.string().trim().min(2, 'Enter a locality'),
  priceInr: z.number().positive('Enter a price greater than zero'),
  areaSqFt: z.number().positive('Enter an area greater than zero'),
  bedrooms: z.number().int().positive().optional(),
  furnishing: z
    .enum(['unfurnished', 'semi-furnished', 'fully-furnished'])
    .optional(),
  addressPrivate: z.string().optional(),
  depositInr: z.number().nonnegative().optional(),
  maintenanceInr: z.number().nonnegative().optional(),
  negotiable: z.boolean(),
  amenities: z.array(z.string()),
  description: z.string().optional(),
  photoNames: z.array(z.string()),
  contactPreference: z.enum(['message', 'email']),
  consent: z.literal(true, { error: 'Confirm contact consent to submit.' }),
});

export type OwnerListingSubmitInput = z.infer<typeof ownerListingSubmitSchema>;
