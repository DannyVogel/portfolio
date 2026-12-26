export default defineEventHandler(async (event) => {
  const password = useRuntimeConfig(event).placesPassword
  if (!password) {
    return { authorized: false, error: 'No password configured' }
  }

  const query = getQuery(event)
  const token = await generatePlacesToken(password)

  if (query.token) {
    return { authorized: await placesSecretMatches(password, query.token, token) }
  }

  if (await placesSecretMatches(password, query.p, password)) {
    return { authorized: true, token }
  }

  return { authorized: false }
})
