import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Tailwind,
  Text
} from '@react-email/components';
import { env } from '~/env';

interface PasswordResetEmailProps {
  username?: string;
  resetLink?: string;
  companyName?: string;
}

const baseUrl = env.NEXT_PUBLIC_BETTER_AUTH_URL;

export const PasswordResetEmail = ({
  username = 'User',
  resetLink = `${baseUrl}/reset-password?token=abc123`,
  companyName = 'CertainAI',
}: PasswordResetEmailProps) => {
  const previewText = `Reset your password for ${companyName}`;

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Tailwind>
        <Body className="mx-auto my-auto bg-white px-2 font-sans">
          <Container className="mx-auto my-[40px] max-w-[465px] rounded border border-[#eaeaea] border-solid p-[20px]">
            {/* Header with logo */}
            <Section className="mt-[32px]">
              <Img
                src={`${baseUrl}/logo.png`}
                width="40"
                height="37"
                alt={companyName}
                className="mx-auto my-0"
              />
            </Section>

            {/* Main heading */}
            <Heading className="mx-0 my-[30px] p-0 text-center font-normal text-[24px] text-black">
              Reset your password
            </Heading>

            {/* Greeting */}
            <Text className="text-[14px] text-black leading-[24px]">
              Hello {username},
            </Text>

            {/* Reset message */}
            <Text className="text-[14px] text-black leading-[24px]">
              We received a request to reset your password for your{' '}
              <strong>{companyName}</strong> account. Click the button below to
              create a new password.
            </Text>

            {/* CTA Button */}
            <Section className="mt-[32px] mb-[32px] text-center">
              <Button
                className="rounded bg-[#000000] px-5 py-3 text-center font-semibold text-[12px] text-white no-underline"
                href={resetLink}
              >
                Reset Password
              </Button>
            </Section>

            {/* Alternative link */}
            <Text className="text-[14px] text-black leading-[24px]">
              or copy and paste this URL into your browser:{' '}
              <Link href={resetLink} className="text-blue-600 no-underline">
                {resetLink}
              </Link>
            </Text>

            {/* Security notice */}
            <Text className="text-[14px] text-black leading-[24px]">
              <strong>Important:</strong> This link will expire in 1 hour for
              security reasons.
            </Text>

            <Hr className="mx-0 my-[26px] w-full border border-[#eaeaea] border-solid" />

            {/* Footer disclaimer */}
            <Text className="text-[#666666] text-[12px] leading-[24px]">
              If you didn&apos;t request a password reset, you can safely ignore
              this email. Your password will not be changed unless you click the
              link above and create a new password. If you have any concerns about
              your account&apos;s safety, please reply to this email to get in
              touch with us.
            </Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

PasswordResetEmail.PreviewProps = {
  username: 'John Doe',
  resetLink: `${baseUrl}/reset-password?token=abc123`,
  companyName: 'CertainAI',
} as PasswordResetEmailProps;

export default PasswordResetEmail;

