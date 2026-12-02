import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
import LogoSVG from '@/assets/logo.svg'
import { Email, GitHub } from '@mui/icons-material'
import {
  Box,
  Container,
  Divider,
  Grid,
  IconButton,
  Link,
  Typography,
} from '@mui/joy'
import { version } from '../../../package.json'
import DiscordIcon from '../../components/icons/DiscordIcon'
import RedditIcon from '../../components/icons/RedditIcon'
const Footer = () => {
  useTranslation('app')
  const currentYear = new Date().getFullYear()
  const footerLinks = {
    product: [
      {
        label: translate('features'),
        href: '#features',
      },
      {
        label: translate('demo'),
        href: '#demo',
      },
      {
        label: translate('gettingStarted'),
        href: '#getting-started',
      },
    ],
    resources: [
      {
        label: translate('documentation'),
        href: 'https://docs.donetick.com/',
      },
      {
        label: translate('apiReference'),
        href: 'https://docs.donetick.com/advance-settings/api',
      },
      {
        label: translate('discussions'),
        href: 'https://github.com/donetick/donetick/discussions',
      },
      {
        label: translate('roadmap'),
        href: 'https://github.com/orgs/donetick/projects/3',
      },
    ],
    downloads: [
      {
        label: translate('githubRelease'),
        href: 'https://github.com/donetick/donetick/releases',
      },
      {
        label: translate('dockerHub'),
        href: 'https://hub.docker.com/r/donetick/donetick',
      },
      {
        label: translate('homeAssistant'),
        href: 'https://github.com/donetick/hassio-addons',
      },
      {
        label: translate('sourceCode'),
        href: 'https://github.com/donetick/donetick',
      },
    ],
    legal: [
      {
        label: translate('privacyPolicy'),
        href: '/privacy',
      },
      {
        label: translate('termsOfService'),
        href: '/terms',
      },
      {
        label: translate('license'),
        href: 'https://github.com/donetick/donetick/blob/main/LICENSE',
      },
      {
        label: translate('changelog'),
        href: 'https://github.com/donetick/donetick/releases',
      },
    ],
  }
  const socialLinks = [
    {
      icon: <GitHub />,
      href: 'https://github.com/donetick/donetick',
      label: translate('github'),
    },
    {
      icon: <DiscordIcon />,
      href: 'https://discord.gg/6hSH6F33q7',
      label: 'Discord',
    },
    {
      icon: <RedditIcon />,
      href: 'https://reddit.com/r/donetick',
      label: translate('reddit'),
    },
    {
      icon: <Email />,
      href: 'mailto:support@donetick.com',
      label: translate('email'),
    },
  ]
  return (
    <Box
      component='footer'
      sx={{
        background: 'background.surface',
        borderTop: '1px solid',
        borderColor: 'divider',
        py: {
          xs: 6,
          md: 8,
        },
        mt: 8,
      }}
    >
      <Container maxWidth='xl'>
        {/* Main Footer Content */}
        <Grid container spacing={4} mb={6}>
          {/* Brand Section */}
          <Grid item xs={12} md={4}>
            <Box
              sx={{
                mb: 4,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  mb: 3,
                }}
              >
                <img
                  src={LogoSVG}
                  alt={translate('donetickLogo')}
                  width='48px'
                  height='48px'
                />
                <Typography
                  level='h4'
                  sx={{
                    ml: 2,
                    fontWeight: 700,
                    fontSize: 28,
                    color: 'text.primary',
                  }}
                >
                  {translate('done')}
                  <span
                    style={{
                      color: '#06b6d4',
                    }}
                  >
                    tick
                  </span>
                </Typography>
              </Box>
              <Typography
                level='body-md'
                sx={{
                  color: 'text.secondary',
                  lineHeight: 1.6,
                  mb: 4,
                  maxWidth: 300,
                }}
              >
                {translate(
                  'openSourceTaskManagementMadeSimpleOrganizeYourLife',
                )}
              </Typography>

              {/* Social Links */}
              <Box
                sx={{
                  display: 'flex',
                  gap: 1,
                }}
              >
                {socialLinks.map((social, index) => (
                  <IconButton
                    key={index}
                    component='a'
                    href={social.href}
                    target='_blank'
                    rel='noopener noreferrer'
                    variant='soft'
                    sx={{
                      color: 'text.secondary',
                      background: 'background.level1',
                      '&:hover': {
                        color: 'primary.500',
                        background: 'primary.50',
                        transform: 'translateY(-2px)',
                      },
                      transition: 'all 0.3s ease',
                    }}
                    aria-label={social.label}
                  >
                    {social.icon}
                  </IconButton>
                ))}
              </Box>
            </Box>
          </Grid>

          {/* Footer Links */}
          <Grid item xs={12} md={8}>
            <Grid container spacing={4}>
              <Grid item xs={6} sm={3}>
                <Typography
                  level='title-md'
                  sx={{
                    color: 'text.primary',
                    fontWeight: 600,
                    mb: 3,
                  }}
                >
                  {translate('product')}
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                  }}
                >
                  {footerLinks.product.map((link, index) => (
                    <Link
                      key={index}
                      href={link.href}
                      sx={{
                        color: 'text.secondary',
                        textDecoration: 'none',
                        fontSize: 14,
                        '&:hover': {
                          color: 'primary.500',
                        },
                        transition: 'color 0.3s ease',
                      }}
                    >
                      {link.label}
                    </Link>
                  ))}
                </Box>
              </Grid>

              <Grid item xs={6} sm={3}>
                <Typography
                  level='title-md'
                  sx={{
                    color: 'text.primary',
                    fontWeight: 600,
                    mb: 3,
                  }}
                >
                  {translate('resources')}
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                  }}
                >
                  {footerLinks.resources.map((link, index) => (
                    <Link
                      key={index}
                      href={link.href}
                      target='_blank'
                      rel='noopener noreferrer'
                      sx={{
                        color: 'text.secondary',
                        textDecoration: 'none',
                        fontSize: 14,
                        '&:hover': {
                          color: 'primary.500',
                        },
                        transition: 'color 0.3s ease',
                      }}
                    >
                      {link.label}
                    </Link>
                  ))}
                </Box>
              </Grid>

              <Grid item xs={6} sm={3}>
                <Typography
                  level='title-md'
                  sx={{
                    color: 'text.primary',
                    fontWeight: 600,
                    mb: 3,
                  }}
                >
                  {translate('downloads')}
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                  }}
                >
                  {footerLinks.downloads.map((link, index) => (
                    <Link
                      key={index}
                      href={link.href}
                      target='_blank'
                      rel='noopener noreferrer'
                      sx={{
                        color: 'text.secondary',
                        textDecoration: 'none',
                        fontSize: 14,
                        '&:hover': {
                          color: 'primary.500',
                        },
                        transition: 'color 0.3s ease',
                      }}
                    >
                      {link.label}
                    </Link>
                  ))}
                </Box>
              </Grid>

              <Grid item xs={6} sm={3}>
                <Typography
                  level='title-md'
                  sx={{
                    color: 'text.primary',
                    fontWeight: 600,
                    mb: 3,
                  }}
                >
                  {translate('legal')}
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                  }}
                >
                  {footerLinks.legal.map((link, index) => (
                    <Link
                      key={index}
                      href={link.href}
                      target={link.href.startsWith('http') ? '_blank' : '_self'}
                      rel={
                        link.href.startsWith('http')
                          ? 'noopener noreferrer'
                          : undefined
                      }
                      sx={{
                        color: 'text.secondary',
                        textDecoration: 'none',
                        fontSize: 14,
                        '&:hover': {
                          color: 'primary.500',
                        },
                        transition: 'color 0.3s ease',
                      }}
                    >
                      {link.label}
                    </Link>
                  ))}
                </Box>
              </Grid>
            </Grid>
          </Grid>
        </Grid>

        <Divider
          sx={{
            borderColor: 'divider',
            mb: 4,
          }}
        />

        {/* Bottom Section */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: {
              xs: 'column',
              md: 'row',
            },
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Typography
            level='body-sm'
            sx={{
              color: 'text.secondary',
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            © {currentYear} {translate('donetickAllRightsReserved')}
          </Typography>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 3,
            }}
          >
            <Typography
              level='body-sm'
              sx={{
                color: 'text.secondary',
              }}
            >
              {translate('version')} {version}
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  )
}
export default Footer
