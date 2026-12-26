import type { PlacesResponse } from '~/types/places'

export default defineEventHandler(event => placesApi<PlacesResponse>(event, '/places'))
