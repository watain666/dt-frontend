const corePattern = '(0|[1-9]\\d*)\\.(0|[1-9]\\d*)\\.(0|[1-9]\\d*)'
const coreRegex = new RegExp(`^${corePattern}$`)
const releaseRegex = new RegExp(
  `^(${corePattern})\\+upstream\\.(${corePattern})$`,
)

export const formatVersionForDisplay = version =>
  version.replace(/^v?(\d+\.\d+\.\d+)/, 'v$1').replace('+upstream.', '.baseon.')

export const parseCoreVersion = version => {
  const match = typeof version === 'string' && version.match(coreRegex)
  if (
    !match ||
    !match.slice(1).every(part => Number.isSafeInteger(Number(part)))
  ) {
    throw new Error(`Invalid stable SemVer: ${version}`)
  }
  return match.slice(1).map(Number)
}

export const formatReleaseVersion = (forkVersion, upstreamVersion) => {
  parseCoreVersion(forkVersion)
  parseCoreVersion(upstreamVersion)
  return `${forkVersion}+upstream.${upstreamVersion}`
}

export const parseReleaseVersion = version => {
  const match = typeof version === 'string' && version.match(releaseRegex)
  if (!match) throw new Error('Expected X.Y.Z+upstream.X.Y.Z')
  const forkVersion = match[1]
  const upstreamVersion = match[5]
  formatReleaseVersion(forkVersion, upstreamVersion)
  return { forkVersion, upstreamVersion }
}

export const bumpReleaseVersion = (version, type, upstreamVersion) => {
  const current = parseReleaseVersion(version)
  const [major, minor, patch] = parseCoreVersion(current.forkVersion)
  const next = {
    major: `${major + 1}.0.0`,
    minor: `${major}.${minor + 1}.0`,
    patch: `${major}.${minor}.${patch + 1}`,
  }[type]
  if (!next) throw new Error(`Unknown SemVer bump: ${type}`)
  return formatReleaseVersion(next, upstreamVersion ?? current.upstreamVersion)
}
