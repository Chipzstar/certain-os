import {
  Body,
  Button,
  Column,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Row,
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

const baseUrl = env.NEXT_PUBLIC_BETTER_AUTH_URL ?? env.BETTER_AUTH_URL;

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
        <Body className="mx-auto my-auto bg-white px-2 font-sans">
          <Container className="mx-auto my-[40px] max-w-[465px] rounded border border-[#eaeaea] border-solid p-[20px]">
            {/* Header with logo */}
            <Section className="mt-[32px]">
              <Img
                src={`${baseUrl}/logo.png`}
                width="40"
                height="37"
                alt="CertainAI"
                className="mx-auto my-0"
              />
            </Section>

            {/* Main heading */}
            <Heading className="mx-0 my-[30px] p-0 text-center font-normal text-[24px] text-black">
              Join <strong>{teamName}</strong> on <strong>{companyName}</strong>
            </Heading>

            {/* Greeting */}
            <Text className="text-[14px] text-black leading-[24px]">
              Hello {username},
            </Text>

            {/* Invitation message */}
            <Text className="text-[14px] text-black leading-[24px]">
              <strong>{invitedByUsername}</strong> (
              <Link
                href={`mailto:${invitedByEmail}`}
                className="text-blue-600 no-underline"
              >
                {invitedByEmail}
              </Link>
              ) has invited you to the <strong>{teamName}</strong> team on{' '}
              <strong>{companyName}</strong>.
            </Text>

            {/* Visual flow section */}
            <Section>
              <Row>
                <Column align="right">
                  <Img
                    className="rounded-full"
                    src={`${baseUrl}/agentsimages/NPC3.png`}
                    width="64"
                    height="64"
                    alt="User avatar"
                  />
                </Column>
                <Column align="center">
                  <Img
                    src={`${baseUrl}/icon.svg`}
                    width="12"
                    height="9"
                    alt="invited you to"
                  />
                </Column>
                <Column align="left">
                  <Img
                    className="rounded-full"
                    src={`${baseUrl}/logo.png`}
                    width="64"
                    height="64"
                    alt="Team logo"
                  />
                </Column>
              </Row>
            </Section>

            {/* CTA Button */}
            <Section className="mt-[32px] mb-[32px] text-center">
              <Button
                className="rounded bg-[#000000] px-5 py-3 text-center font-semibold text-[12px] text-white no-underline"
                href={inviteLink}
              >
                Join the team
              </Button>
            </Section>

            {/* Alternative link */}
            <Text className="text-[14px] text-black leading-[24px]">
              or copy and paste this URL into your browser:{' '}
              <Link href={inviteLink} className="text-blue-600 no-underline">
                {inviteLink}
              </Link>
            </Text>

            <Hr className="mx-0 my-[26px] w-full border border-[#eaeaea] border-solid" />

            {/* Footer disclaimer */}
            <Text className="text-[#666666] text-[12px] leading-[24px]">
              This invitation was intended for{' '}
              <span className="text-black">{username}</span>. This invite was
              sent from <span className="text-black">{baseUrl}</span>. If you
              were not expecting this invitation, you can ignore this email. If
              you are concerned about your account&apos;s safety, please reply to
              this email to get in touch with us.
            </Text>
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
  inviteLink: `${baseUrl}/invite/abc123`,
  companyName: 'CertainAI',
} as TeamInviteEmailProps;

export default TeamInviteEmail;

