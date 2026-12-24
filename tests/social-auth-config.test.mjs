import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import {
  getSocialProviderSupport,
  hasConfiguredGoogleClientId,
} from '../src/utils/SocialAuthConfig.js'

test('recognizes configured Google OAuth client IDs and ignores placeholders', () => {
  assert.equal(
    hasConfiguredGoogleClientId(
      '866051293876-t6vb1o84vd9t67epv7pl2jik4l1bnj07.apps.googleusercontent.com',
    ),
    true,
  )
  assert.equal(
    hasConfiguredGoogleClientId('  12345-abc.apps.googleusercontent.com  '),
    true,
  )
  assert.equal(hasConfiguredGoogleClientId('USE_YOUR_OWN_CLIENT_ID'), false)
  assert.equal(
    hasConfiguredGoogleClientId(
      'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com',
    ),
    false,
  )
  assert.equal(
    hasConfiguredGoogleClientId('.apps.googleusercontent.com'),
    false,
  )
  assert.equal(hasConfiguredGoogleClientId(''), false)
  assert.equal(hasConfiguredGoogleClientId(undefined), false)
})

test('enables Google login on self-hosted builds when a client ID is configured while keeping Apple cloud-only', () => {
  assert.deepEqual(
    getSocialProviderSupport({
      googleClientId:
        '866051293876-t6vb1o84vd9t67epv7pl2jik4l1bnj07.apps.googleusercontent.com',
      isSelfHosted: true,
    }),
    { apple: false, google: true, hasAny: true },
  )

  assert.deepEqual(
    getSocialProviderSupport({
      googleClientId: 'USE_YOUR_OWN_CLIENT_ID',
      isSelfHosted: true,
    }),
    { apple: false, google: false, hasAny: false },
  )

  assert.deepEqual(
    getSocialProviderSupport({
      googleClientId: '',
      isSelfHosted: false,
    }),
    { apple: true, google: true, hasAny: true },
  )
})

test('SocialAuthButtons uses SocialAuthConfig to gate Apple and Google independently', () => {
  const source = readFileSync(
    new URL(
      '../src/views/Authorization/SocialAuthButtons.jsx',
      import.meta.url,
    ),
    'utf8',
  )
  assert.match(source, /getSocialProviderSupport/)
  assert.match(source, /showApple && isNative && isAppleSignInSupported/)
  assert.match(source, /showGoogle && !isNative/)
  assert.match(source, /showGoogle && isNative/)
})
