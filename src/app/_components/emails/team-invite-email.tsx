import {
  Body,
  Button,
  Container,
  Head,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Tailwind,
  Text
} from '@react-email/components';
import { env } from '~/env';

interface TeamInviteEmailProps {
  username?: string;
  invitedByUsername?: string;
  invitedByEmail?: string;
  teamName?: string;
  inviteLink?: string;
  companyName?: string;
}

const baseUrl = env.NEXT_PUBLIC_BETTER_AUTH_URL;

export const TeamInviteEmail = ({
  username = 'Olivia',
  invitedByUsername = 'Alicia',
  invitedByEmail = 'alicia@company.com',
  teamName = 'Untitled',
  inviteLink = `${baseUrl}/invite/abc123`,
  companyName = 'Untitled UI',
}: TeamInviteEmailProps) => {
  const previewText = `${invitedByUsername} has invited you to join the team on ${companyName}`;

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Tailwind>
        <Body className="mx-auto my-auto bg-white font-sans">
          <Container className="mx-auto my-[40px] max-w-[465px] p-[20px]">
            {/* Header with logo */}
            <Section className="mt-[32px]">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded bg-purple-600 text-white font-bold">
                  U
                </div>
                <span className="text-lg font-semibold text-gray-800">{companyName}</span>
              </div>
            </Section>

            {/* Main content */}
            <Section className="mt-[40px]">
              <Text className="text-[16px] text-gray-800 leading-[24px]">
                Hi {username},
              </Text>
              
              <Text className="text-[16px] text-gray-800 leading-[24px] mt-[16px]">
                <strong>{invitedByUsername}</strong> has invited you to join the team on{' '}
                <strong>{teamName}</strong>.
              </Text>

              {/* CTA Button */}
              <Section className="mt-[32px] mb-[32px] text-center">
                <Button
                  className="rounded bg-purple-600 px-6 py-3 text-center font-semibold text-[14px] text-white no-underline"
                  href={inviteLink}
                >
                  Accept the invite
                </Button>
              </Section>

              <Text className="text-[16px] text-gray-800 leading-[24px]">
                Thanks,
              </Text>
              <Text className="text-[16px] text-gray-800 leading-[24px] mt-[4px]">
                The team
              </Text>
            </Section>

            <Hr className="mx-0 my-[32px] w-full border border-gray-200" />

            {/* Footer */}
            <Section>
              <Text className="text-[12px] text-gray-600 leading-[20px]">
                This email was sent to {username.toLowerCase()}@{companyName.toLowerCase()}.com. If you&apos;d rather not receive this kind of email, you can{' '}
                <Link href="#" className="text-purple-600 no-underline">
                  unsubscribe
                </Link>{' '}
                or{' '}
                <Link href="#" className="text-purple-600 no-underline">
                  manage your email preferences
                </Link>
                .
              </Text>
              
              <Text className="text-[12px] text-gray-600 leading-[20px] mt-[16px]">
                © 2024 {companyName}, 100 Smith Street, Melbourne VIC 3000
              </Text>

              {/* Social media links */}
              <Section className="mt-[16px] flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded bg-purple-600 text-white text-xs font-bold">
                    U
                  </div>
                  <span className="text-sm font-semibold text-gray-800">{companyName}</span>
                </div>
                
                <div className="flex items-center gap-3">
                  <Link href="#" className="text-gray-400 ">
                    <span className="text-xs">X</span>
                  </Link>
                  <Link href="#" className="text-gray-400">
                    <span className="text-xs">f</span>
                  </Link>
                  <Link href="#" className="text-gray-400">
                    <span className="text-xs">📷</span>
                  </Link>
                </div>
              </Section>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

TeamInviteEmail.PreviewProps = {
  username: 'Olivia',
  invitedByUsername: 'Alicia',
  invitedByEmail: 'alicia@company.com',
  teamName: 'Untitled',
  inviteLink: 'https://app.certainai.com/invite/abc123',
  companyName: 'Untitled UI',
} as TeamInviteEmailProps;

export default TeamInviteEmail;

