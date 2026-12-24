import React from 'react';

// guard
import AuthGuard from 'src/guards/auth';

//  components
import OTPMain from 'src/components/_main/auth/otp';

// Meta information
export const metadata = {
  title: 'Verify Your Email | Adhyatmah',
  description:
    'Complete the email verification process at adhyatmahto ensure a secure and personalized shopping experience. Confirm your account and gain access to exclusive features. Shop confidently with a verified email. Verify now!',
  applicationName: 'adhyatmah',
  authors: 'adhyatmah',
  keywords: 'ecommerce, adhyatmah, Commerce, VerifyEmail adhyatmah, VerifyEmail Page adhyatmah'
};
export default async function VerifyOTP() {
  return (
    <AuthGuard>
      <OTPMain />
    </AuthGuard>
  );
}